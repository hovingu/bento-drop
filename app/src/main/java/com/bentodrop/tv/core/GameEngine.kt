package com.bentodrop.tv.core

import android.graphics.Color
import com.bentodrop.tv.audio.SoundEngine
import com.bentodrop.tv.model.FloatingText
import com.bentodrop.tv.model.GameMode
import com.bentodrop.tv.model.GamePhase
import com.bentodrop.tv.model.HeldTile
import com.bentodrop.tv.model.Particle
import com.bentodrop.tv.model.PlayerBoard
import com.bentodrop.tv.model.PlayerSlot
import com.bentodrop.tv.model.ShotEffect
import com.bentodrop.tv.model.SlotKind
import com.bentodrop.tv.model.WinnerHandicap
import kotlin.math.cos
import kotlin.math.sin
import kotlin.random.Random

/**
 * Zentrale Spiellogik für BentoDrop TV:
 * - State Machine (TITLE, LOBBY, COUNTDOWN, PLAYING, PAUSED, ROUND_OVER, MATCH_OVER)
 * - Exakte Tumblestone 3er-Match-Kette mit temporärer Entfernung & Fehler-Stun (0,8 s)
 * - 3 Spielmodi: Rennen (gleicher Seed), Kampf (Endlos-Battle + Strafreihen), Solo-Puzzle
 */
class GameEngine(
    private val sound: SoundEngine,
    private val onExitRequested: () -> Unit
) {
    private val lock = Any()
    private val rng = Random(System.nanoTime())
    private val botController = BotController(rng)

    val slots: Array<PlayerSlot> = PlayerSlot.createDefaults()
    val activeBoards: MutableList<PlayerBoard> = mutableListOf()

    @Volatile
    var phase: GamePhase = GamePhase.TITLE
        private set

    var selectedMode: GameMode = GameMode.RACE
        private set

    var roundsToWin: Int = 5
        private set

    val winsNeeded: Int get() = roundsToWin

    var roundNumber: Int = 1
        private set

    var soloLevel: Int = 1
        private set

    var lastRoundWinner: PlayerSlot? = null
        private set

    var pendingHandicap: WinnerHandicap? = null
        private set

    var pendingHandicapSlot: PlayerSlot? = null
        private set

    var pendingHandicapStreak: Int = 0
        private set

    var animTime: Float = 0f
        private set

    companion object {
        const val ROUND_OVER_DURATION = 1.8f
        const val ROUND_OVER_INPUT_LOCK = 0.8f
        const val COUNTDOWN_DURATION = 3.3f
    }

    var countdownNumber: Int = 3
        private set
    private var countdownTimer: Float = 0f
    private var lastCountdownTick: Int = 4

    var roundOverElapsed: Float = 0f
        private set

    private var battlePushTimer: Float = 0f
    private var battlePushInterval: Float = 6.0f
    private var currentBoardSeed: Long = 0L
    private var currentTrioCount: Int = 8
    private var currentDishVariety: Int = 5
    private var currentMaxColHeight: Int = 7
    private val botDeadlockTimers = FloatArray(4) { 0f }

    val pauseMenuItems = listOf("Fortsetzen", "Runde neu starten", "Zurück zur Lobby", "Spiel beenden")
    var pauseMenuIndex: Int = 0
        private set

    private var previousPhaseBeforePause: GamePhase = GamePhase.PLAYING

    fun canStartMatch(): Boolean = activeSlotCount() >= selectedMode.minPlayers

    fun activeSlotCount(): Int {
        val count = slots.count { it.isActive }
        return if (selectedMode == GameMode.SOLO_PUZZLE) count.coerceAtMost(1) else count
    }

    /**
     * Thread-sicherer Aufruf aus [ControllerManager].
     */
    fun onControllerAction(deviceId: Int, deviceName: String, action: ControllerManager.Action) {
        synchronized(lock) {
            when (phase) {
                GamePhase.TITLE -> handleTitleInput(deviceId, deviceName, action)
                GamePhase.LOBBY -> handleLobbyInput(deviceId, deviceName, action)
                GamePhase.COUNTDOWN -> handlePausedTriggerOnly(action)
                GamePhase.PLAYING -> handleGameplayInput(deviceId, action)
                GamePhase.PAUSED -> handlePauseInput(action)
                GamePhase.ROUND_OVER -> handleRoundOverInput(action)
                GamePhase.MATCH_OVER -> handleMatchOverInput(action)
            }
        }
    }

    private fun handleTitleInput(deviceId: Int, deviceName: String, action: ControllerManager.Action) {
        when (action) {
            ControllerManager.Action.CONFIRM_OR_SHOOT,
            ControllerManager.Action.START -> {
                sound.playUiClick()
                // Den startenden Controller automatisch in Slot P1 setzen
                assignHumanSlot(deviceId, deviceName)
                phase = GamePhase.LOBBY
            }
            ControllerManager.Action.BACK -> {
                onExitRequested()
            }
            else -> Unit
        }
    }

    private fun handleLobbyInput(deviceId: Int, deviceName: String, action: ControllerManager.Action) {
        val existingSlot = slots.firstOrNull { it.isHuman && it.deviceId == deviceId }

        when (action) {
            ControllerManager.Action.CONFIRM_OR_SHOOT -> {
                if (existingSlot == null) {
                    val assigned = assignHumanSlot(deviceId, deviceName)
                    if (assigned != null) {
                        sound.playJoin()
                    }
                } else {
                    // Bereits beigetreten -> A startet das Spiel, wenn genug Slots bereit sind
                    if (canStartMatch()) {
                        startNewMatch()
                    }
                }
            }

            ControllerManager.Action.BUTTON_B -> {
                if (existingSlot != null) {
                    existingSlot.kind = SlotKind.EMPTY
                    existingSlot.deviceId = null
                    existingSlot.controllerName = ""
                    sound.playUiClick()
                } else {
                    phase = GamePhase.TITLE
                    sound.playUiClick()
                }
            }

            ControllerManager.Action.BACK -> {
                phase = GamePhase.TITLE
                sound.playUiClick()
            }

            ControllerManager.Action.LEFT,
            ControllerManager.Action.BUMPER_LEFT -> {
                if (existingSlot != null) {
                    existingSlot.character = existingSlot.character.prev()
                } else {
                    selectedMode = selectedMode.prev()
                }
                sound.playMove()
            }

            ControllerManager.Action.RIGHT,
            ControllerManager.Action.BUMPER_RIGHT -> {
                if (existingSlot != null) {
                    existingSlot.character = existingSlot.character.next()
                } else {
                    selectedMode = selectedMode.next()
                }
                sound.playMove()
            }

            ControllerManager.Action.BUTTON_Y -> {
                selectedMode = selectedMode.next()
                sound.playMove()
            }

            ControllerManager.Action.UP,
            ControllerManager.Action.DOWN -> {
                if (selectedMode == GameMode.SOLO_PUZZLE) {
                    soloLevel = if (action == ControllerManager.Action.UP) {
                        (soloLevel + 1).coerceAtMost(20)
                    } else {
                        (soloLevel - 1).coerceAtLeast(1)
                    }
                } else {
                    roundsToWin = when (action) {
                        ControllerManager.Action.UP -> if (roundsToWin >= 9) 5 else roundsToWin + 2
                        else -> if (roundsToWin <= 5) 9 else roundsToWin - 2
                    }
                }
                sound.playUiClick()
            }

            ControllerManager.Action.BUTTON_X -> {
                // Nächsten freien/Bot-Slot zyklisch umschalten: FREI -> KI EINFACH -> KI MITTEL -> FREI
                cycleBotSlot()
                sound.playUiClick()
            }

            ControllerManager.Action.START -> {
                if (existingSlot == null) {
                    assignHumanSlot(deviceId, deviceName)
                }
                if (canStartMatch()) {
                    startNewMatch()
                } else {
                    sound.playError()
                }
            }

            else -> Unit
        }
    }

    private fun assignHumanSlot(deviceId: Int, deviceName: String): PlayerSlot? {
        slots.firstOrNull { it.isHuman && it.deviceId == deviceId }?.let { return it }
        val free = slots.firstOrNull { it.kind == SlotKind.EMPTY }
            ?: slots.firstOrNull { it.isBot }
            ?: return null
        free.kind = SlotKind.HUMAN
        free.deviceId = deviceId
        free.controllerName = deviceName
        return free
    }

    private fun cycleBotSlot() {
        val candidate = slots.firstOrNull { it.kind == SlotKind.EMPTY }
            ?: slots.firstOrNull { it.kind == SlotKind.BOT_EASY }
            ?: slots.firstOrNull { it.kind == SlotKind.BOT_MEDIUM }
            ?: return

        val prevKind = candidate.kind
        candidate.kind = when (prevKind) {
            SlotKind.EMPTY -> SlotKind.BOT_EASY
            SlotKind.BOT_EASY -> SlotKind.BOT_MEDIUM
            SlotKind.BOT_MEDIUM -> SlotKind.EMPTY
            SlotKind.HUMAN -> SlotKind.HUMAN
        }
        if (prevKind == SlotKind.EMPTY && candidate.isBot) {
            val used = slots.filter { it !== candidate && it.isActive }.map { it.character }.toSet()
            val unused = com.bentodrop.tv.model.CharacterId.ALL.firstOrNull { it !in used }
            if (unused != null) candidate.character = unused
        }
        candidate.deviceId = null
        candidate.controllerName = ""
    }

    private fun startNewMatch() {
        for (slot in slots) {
            slot.roundWins = 0
            slot.handicapLevel = 0
        }
        roundNumber = 1
        lastRoundWinner = null
        pendingHandicap = null
        pendingHandicapSlot = null
        pendingHandicapStreak = 0
        if (selectedMode == GameMode.SOLO_PUZZLE && soloLevel < 1) {
            soloLevel = 1
        }
        setupRound()
    }

    private fun setupRound() {
        activeBoards.clear()
        val chosenSlots = if (selectedMode == GameMode.SOLO_PUZZLE) {
            listOfNotNull(slots.firstOrNull { it.isActive } ?: slots.first())
        } else {
            slots.filter { it.isActive }
        }

        // Gemeinsamer Random-Seed für faire Rennen!
        currentBoardSeed = rng.nextLong()
        currentTrioCount = when (selectedMode) {
            GameMode.RACE -> 8
            GameMode.BATTLE -> 5
            GameMode.SOLO_PUZZLE -> (6 + soloLevel).coerceAtMost(14)
        }
        currentDishVariety = when {
            selectedMode == GameMode.SOLO_PUZZLE && soloLevel <= 2 -> 4
            else -> 5
        }
        currentMaxColHeight = when (selectedMode) {
            GameMode.BATTLE -> 5
            else -> 7
        }

        val generatedColumns = BoardGenerator.generateSolvableBoard(
            seed = currentBoardSeed,
            trioCount = currentTrioCount,
            maxColHeight = currentMaxColHeight,
            dishVariety = currentDishVariety
        )

        for (slot in chosenSlots) {
            val h = if (selectedMode != GameMode.SOLO_PUZZLE && pendingHandicapSlot === slot) pendingHandicap else null
            val streak = if (h != null) pendingHandicapStreak.coerceAtLeast(1) else 0
            val boardCols = if (h == WinnerHandicap.EXTRA_TRIO && selectedMode == GameMode.RACE) {
                val extra = WinnerHandicap.extraTrios(streak)
                BoardGenerator.generateSolvableBoard(
                    seed = currentBoardSeed,
                    trioCount = currentTrioCount + extra,
                    maxColHeight = currentMaxColHeight + extra,
                    dishVariety = currentDishVariety
                )
            } else {
                generatedColumns
            }
            val board = PlayerBoard(slot)
            board.reset(boardCols)
            board.handicap = h
            board.handicapStreak = streak
            if (h == WinnerHandicap.EXTRA_TRIO && selectedMode == GameMode.BATTLE) {
                repeat(WinnerHandicap.extraRows(streak)) {
                    board.pushTopRow(BoardGenerator.generateBattleRow(rng, dishVariety = 5))
                }
            }
            if (h == WinnerHandicap.LATE_START) {
                board.stunTimer = WinnerHandicap.lateStartSeconds(streak)
            }
            if (h == WinnerHandicap.PENALTY_HEADSTART && selectedMode == GameMode.BATTLE) {
                board.penaltyProgress = WinnerHandicap.penaltyProgress(streak)
            }
            activeBoards.add(board)
        }

        for (i in botDeadlockTimers.indices) botDeadlockTimers[i] = 0f
        botController.reset()
        battlePushInterval = 6.2f
        battlePushTimer = battlePushInterval

        countdownTimer = COUNTDOWN_DURATION
        countdownNumber = 3
        lastCountdownTick = 4
        phase = GamePhase.COUNTDOWN
    }

    /**
     * Setzt nur das Spielfeld des angegebenen Spielers auf dasselbe Ausgangs-Puzzle zurück.
     * Andere Spieler laufen im Rennen-Modus ungestört weiter.
     */
    private fun resetPlayerBoard(board: PlayerBoard) {
        if (board.eliminated || board.finished) return
        val keptHandicap = board.handicap
        val keptStreak = board.handicapStreak
        val extraTrio = selectedMode == GameMode.RACE && keptHandicap == WinnerHandicap.EXTRA_TRIO
        val extra = if (extraTrio) WinnerHandicap.extraTrios(keptStreak) else 0
        val regenerated = BoardGenerator.generateSolvableBoard(
            seed = currentBoardSeed,
            trioCount = currentTrioCount + extra,
            maxColHeight = currentMaxColHeight + extra,
            dishVariety = currentDishVariety
        )
        board.reset(regenerated)
        board.handicap = keptHandicap
        board.handicapStreak = keptStreak
        board.floatingTexts.add(
            FloatingText(0.5f, 0.45f, -0.14f, "NEUSTART!", Color.parseColor("#FFF59D"), 0.8f, 0.8f, 1.05f)
        )
        botDeadlockTimers[board.slot.index] = 0f
        sound.playUiClick()
    }

    private fun handlePausedTriggerOnly(action: ControllerManager.Action) {
        if (action == ControllerManager.Action.START || action == ControllerManager.Action.BACK) {
            previousPhaseBeforePause = phase
            pauseMenuIndex = 0
            phase = GamePhase.PAUSED
            sound.playUiClick()
        }
    }

    private fun handleGameplayInput(deviceId: Int, action: ControllerManager.Action) {
        if (action == ControllerManager.Action.START || action == ControllerManager.Action.BACK) {
            previousPhaseBeforePause = phase
            pauseMenuIndex = 0
            phase = GamePhase.PAUSED
            sound.playUiClick()
            return
        }

        val board = activeBoards.firstOrNull { it.slot.isHuman && it.slot.deviceId == deviceId }
            ?: return

        val canResetOwnBoard = selectedMode == GameMode.SOLO_PUZZLE || selectedMode == GameMode.RACE
        if (canResetOwnBoard && action == ControllerManager.Action.BUTTON_Y) {
            resetPlayerBoard(board)
            return
        }
        if (canResetOwnBoard && board.isDeadlocked && action == ControllerManager.Action.CONFIRM_OR_SHOOT) {
            resetPlayerBoard(board)
            return
        }

        when (action) {
            ControllerManager.Action.LEFT -> moveCursor(board, -1)
            ControllerManager.Action.RIGHT -> moveCursor(board, 1)
            ControllerManager.Action.CONFIRM_OR_SHOOT -> shootCurrentColumn(board)
            else -> Unit
        }
    }

    private fun handlePauseInput(action: ControllerManager.Action) {
        when (action) {
            ControllerManager.Action.UP -> {
                pauseMenuIndex = (pauseMenuIndex - 1 + pauseMenuItems.size) % pauseMenuItems.size
                sound.playMove()
            }
            ControllerManager.Action.DOWN -> {
                pauseMenuIndex = (pauseMenuIndex + 1) % pauseMenuItems.size
                sound.playMove()
            }
            ControllerManager.Action.BACK,
            ControllerManager.Action.BUTTON_B -> {
                phase = previousPhaseBeforePause
                sound.playUiClick()
            }
            ControllerManager.Action.CONFIRM_OR_SHOOT,
            ControllerManager.Action.START -> {
                sound.playUiClick()
                when (pauseMenuIndex) {
                    0 -> phase = previousPhaseBeforePause
                    1 -> setupRound()
                    2 -> phase = GamePhase.LOBBY
                    3 -> onExitRequested()
                }
            }
            else -> Unit
        }
    }

    private fun handleRoundOverInput(action: ControllerManager.Action) {
        if (roundOverElapsed < ROUND_OVER_INPUT_LOCK) return
        if (action == ControllerManager.Action.CONFIRM_OR_SHOOT || action == ControllerManager.Action.START) {
            sound.playUiClick()
            if (selectedMode == GameMode.SOLO_PUZZLE) {
                soloLevel++
            } else {
                roundNumber++
            }
            setupRound()
        } else if (action == ControllerManager.Action.BACK || action == ControllerManager.Action.BUTTON_B) {
            sound.playUiClick()
            phase = GamePhase.LOBBY
        }
    }

    private fun handleMatchOverInput(action: ControllerManager.Action) {
        if (roundOverElapsed < ROUND_OVER_INPUT_LOCK) return
        if (action == ControllerManager.Action.CONFIRM_OR_SHOOT || action == ControllerManager.Action.START) {
            sound.playUiClick()
            startNewMatch()
        } else if (action == ControllerManager.Action.BACK || action == ControllerManager.Action.BUTTON_B) {
            sound.playUiClick()
            phase = GamePhase.LOBBY
        }
    }

    private fun moveCursor(board: PlayerBoard, delta: Int) {
        if (board.eliminated || board.finished) return
        val nextCol = (board.cursorColumn + delta).coerceIn(0, PlayerBoard.COLUMNS - 1)
        if (nextCol != board.cursorColumn) {
            board.cursorColumn = nextCol
            if (board.slot.isHuman) {
                sound.playMove()
            }
        }
    }

    /**
     * Exakte Tumblestone-Schusslogik:
     * - Schuss 1: Zielgericht festlegen (1/3), temporär entfernen.
     * - Schuss 2: muss exakt dasselbe Gericht treffen (2/3), temporär entfernen.
     * - Schuss 3: muss exakt dasselbe Gericht treffen (3/3), dauerhaft abräumen + Partikelexplosion.
     * - Fehler: sofortiges Wiederherstellen der 1–2 Kacheln, Screen-Shake, 0,8 s Stun.
     */
    private fun shootCurrentColumn(board: PlayerBoard) {
        if (board.isStunned || board.eliminated || board.finished) return

        val col = board.cursorColumn
        val colList = board.columns[col]
        if (colList.isEmpty()) return

        val rowIndex = colList.lastIndex
        val hitDish = colList[rowIndex]
        val currentTarget = board.targetDish

        val normX = (col + 0.5f) / PlayerBoard.COLUMNS
        val normY = ((rowIndex + 0.5f) / PlayerBoard.DANGER_ROWS).coerceIn(0.08f, 0.92f)

        if (currentTarget == null || hitDish == currentTarget) {
            // Treffer! Temporär entfernen und in Kette aufnehmen
            colList.removeAt(rowIndex)
            board.heldChain.add(HeldTile(col, rowIndex, hitDish))
            board.shotEffects.add(ShotEffect(col, hitDish, fromYRatio = 0.96f, toYRatio = normY))

            val step = board.heldChain.size
            if (step < 3) {
                if (board.slot.isHuman) {
                    sound.playChainStep(step)
                }
                spawnMiniSpark(board, normX, normY, hitDish.borderColor)
            } else {
                // 3/3 geschafft! Trio dauerhaft abräumen
                board.heldChain.clear()
                board.clearedTrios++
                board.comboCount = if (board.comboTimer > 0f) board.comboCount + 1 else 1
                board.comboTimer = 3.2f
                val points = 300 * board.comboCount
                board.score += points
                board.flashTimer = 0.25f
                board.flashColor = Color.parseColor("#FFD54F")

                spawnTrioExplosion(board, normX, normY, hitDish.bgColor, hitDish.accentColor)
                val label = if (board.comboCount > 1) "+$points  x${board.comboCount}" else "+$points"
                board.floatingTexts.add(
                    FloatingText(normX, normY - 0.04f, -0.22f, label, Color.parseColor("#FFF59D"), 0.85f, 0.85f, 1.0f)
                )
                sound.playTrioClear(board.comboCount)

                // Kampf-Modus: Straf-Fortschritt an alle aktiven Gegner senden
                if (selectedMode == GameMode.BATTLE) {
                    sendBattlePenalty(sender = board, amount = 0.34f + (board.comboCount - 1) * 0.14f)
                }

                // Gewinnprüfung (Rennen / Solo)
                if (selectedMode != GameMode.BATTLE && board.totalTiles == 0) {
                    board.finished = true
                    triggerRoundWin(board.slot)
                } else if (selectedMode != GameMode.BATTLE) {
                    board.isDeadlocked = BoardGenerator.isDeadlocked(board)
                }
            }
        } else {
            // FEHLER: 1–2 temporär entfernte Kacheln sofort zurücklegen, Shake & 0,8 s Stun
            board.restoreHeldChain()
            board.mistakes++
            board.comboCount = 0
            board.comboTimer = 0f
            board.stunTimer = if (board.handicap == WinnerHandicap.LONGER_STUN) {
                WinnerHandicap.stunSeconds(board.handicapStreak)
            } else {
                PlayerBoard.STUN_DURATION
            }
            board.shakeTimer = PlayerBoard.SHAKE_DURATION
            board.flashTimer = 0.35f
            board.flashColor = Color.parseColor("#D32F2F")

            board.floatingTexts.add(
                FloatingText(0.5f, 0.48f, -0.10f, "FALSCH!", Color.parseColor("#FF8A80"), 0.75f, 0.75f, 1.2f)
            )
            sound.playError()

            if (selectedMode != GameMode.BATTLE) {
                board.isDeadlocked = BoardGenerator.isDeadlocked(board)
            }
        }
    }

    private fun sendBattlePenalty(sender: PlayerBoard, amount: Float) {
        for (target in activeBoards) {
            if (target === sender || target.eliminated) continue
            target.penaltyProgress += amount
            if (target.penaltyProgress >= 1f) {
                target.penaltyProgress -= 1f
                pushBattleRowOnto(target, isPenalty = true)
            }
        }
    }

    private fun pushBattleRowOnto(board: PlayerBoard, isPenalty: Boolean) {
        if (board.eliminated) return
        val newRow = BoardGenerator.generateBattleRow(rng, dishVariety = 5)
        board.pushTopRow(newRow)
        if (isPenalty) {
            board.shakeTimer = 0.30f
            board.flashTimer = 0.25f
            board.flashColor = Color.parseColor("#FF7043")
            board.floatingTexts.add(
                FloatingText(0.5f, 0.16f, 0.08f, "+REIHE!", Color.parseColor("#FFAB91"), 0.75f, 0.75f, 1.05f)
            )
            sound.playPenalty()
        }

        if (board.hasReachedDangerLine()) {
            board.eliminated = true
            board.heldChain.clear()
            board.shakeTimer = 0.50f
            sound.playEliminated()
            checkBattleLastManStanding()
        }
    }

    private fun checkBattleLastManStanding() {
        val alive = activeBoards.filter { !it.eliminated }
        if (activeBoards.size >= 2 && alive.size <= 1) {
            val winner = alive.firstOrNull()?.slot ?: activeBoards.first().slot
            triggerRoundWin(winner)
        } else if (activeBoards.size == 1 && alive.isEmpty()) {
            triggerRoundWin(activeBoards.first().slot)
        }
    }

    private fun triggerRoundWin(winner: PlayerSlot) {
        lastRoundWinner = winner
        roundOverElapsed = 0f
        if (selectedMode == GameMode.SOLO_PUZZLE) {
            pendingHandicap = null
            pendingHandicapSlot = null
            pendingHandicapStreak = 0
            sound.playVictory()
            phase = GamePhase.ROUND_OVER
            return
        }

        winner.roundWins++
        sound.playVictory()
        if (winner.roundWins >= winsNeeded) {
            pendingHandicap = null
            pendingHandicapSlot = null
            pendingHandicapStreak = 0
            phase = GamePhase.MATCH_OVER
        } else {
            for (slot in slots) {
                if (!slot.isActive) continue
                if (slot === winner) {
                    slot.handicapLevel = (slot.handicapLevel + 1).coerceAtMost(WinnerHandicap.MAX_TIER)
                } else {
                    slot.handicapLevel = (slot.handicapLevel - 1).coerceAtLeast(0)
                }
            }
            pendingHandicapStreak = winner.handicapLevel
            pendingHandicapSlot = winner
            pendingHandicap = WinnerHandicap.pickRandom(selectedMode, rng)
            phase = GamePhase.ROUND_OVER
        }
    }

    /**
     * Pro-Frame-Update aus [GameLoop] (fester Zeitschritt empfohlen, clamp auf 0,05 s).
     */
    fun update(rawDt: Float) {
        val dt = rawDt.coerceIn(0f, 0.05f)
        synchronized(lock) {
            animTime += dt

            when (phase) {
                GamePhase.COUNTDOWN -> {
                    countdownTimer -= dt
                    val newTick = when {
                        countdownTimer > 2.3f -> 3
                        countdownTimer > 1.3f -> 2
                        countdownTimer > 0.3f -> 1
                        else -> 0
                    }
                    if (newTick < lastCountdownTick) {
                        lastCountdownTick = newTick
                        countdownNumber = newTick
                        sound.playCountdown(isGo = newTick == 0)
                    }
                    if (countdownTimer <= 0f) {
                        phase = GamePhase.PLAYING
                    }
                }

                GamePhase.PLAYING -> {
                    // Kampf-Modus: Timer für nachrückende Reihe
                    if (selectedMode == GameMode.BATTLE) {
                        battlePushTimer -= dt
                        val progress = (1f - battlePushTimer / battlePushInterval).coerceIn(0f, 1f)
                        for (board in activeBoards) {
                            if (!board.eliminated) board.pushRowOffset = progress
                        }
                        if (battlePushTimer <= 0f) {
                            battlePushInterval = (battlePushInterval - 0.18f).coerceAtLeast(3.1f)
                            battlePushTimer = battlePushInterval
                            for (board in activeBoards) {
                                pushBattleRowOnto(board, isPenalty = false)
                            }
                        }
                    }

                    // Boards & Bots aktualisieren
                    for (board in activeBoards) {
                        updateBoardEffects(board, dt)
                        if (board.slot.isBot) {
                            if (selectedMode != GameMode.BATTLE && board.isDeadlocked && !board.finished) {
                                val idx = board.slot.index
                                botDeadlockTimers[idx] += dt
                                if (botDeadlockTimers[idx] >= 1.1f) {
                                    resetPlayerBoard(board)
                                }
                            } else {
                                botDeadlockTimers[board.slot.index] = 0f
                                botController.update(
                                    dt = dt,
                                    board = board,
                                    onMove = { delta -> moveCursor(board, delta) },
                                    onShoot = { shootCurrentColumn(board) }
                                )
                            }
                        }
                    }
                }

                GamePhase.ROUND_OVER,
                GamePhase.MATCH_OVER -> {
                    roundOverElapsed += dt
                    for (board in activeBoards) {
                        updateBoardEffects(board, dt)
                    }
                    if (phase == GamePhase.ROUND_OVER && roundOverElapsed >= ROUND_OVER_DURATION) {
                        if (selectedMode == GameMode.SOLO_PUZZLE) {
                            soloLevel++
                        } else {
                            roundNumber++
                        }
                        setupRound()
                    }
                }

                else -> Unit
            }
        }
    }

    private fun updateBoardEffects(board: PlayerBoard, dt: Float) {
        if (board.stunTimer > 0f) {
            board.stunTimer = (board.stunTimer - dt).coerceAtLeast(0f)
        }
        if (board.flashTimer > 0f) {
            board.flashTimer = (board.flashTimer - dt).coerceAtLeast(0f)
        }
        if (board.comboTimer > 0f) {
            board.comboTimer = (board.comboTimer - dt).coerceAtLeast(0f)
            if (board.comboTimer <= 0f) board.comboCount = 0
        }

        if (board.shakeTimer > 0f) {
            board.shakeTimer = (board.shakeTimer - dt).coerceAtLeast(0f)
            val intensity = board.shakeTimer / PlayerBoard.SHAKE_DURATION
            board.shakeOffsetX = (rng.nextFloat() * 2f - 1f) * intensity
            board.shakeOffsetY = (rng.nextFloat() * 2f - 1f) * intensity * 0.6f
        } else {
            board.shakeOffsetX = 0f
            board.shakeOffsetY = 0f
        }

        // Partikel
        val pIter = board.particles.iterator()
        while (pIter.hasNext()) {
            val p = pIter.next()
            p.life -= dt
            if (!p.alive) {
                pIter.remove()
                continue
            }
            p.x += p.vx * dt
            p.y += p.vy * dt
            if (p.isSteam) {
                p.vy -= 0.14f * dt
            } else {
                p.vy += 0.65f * dt
            }
        }

        // Floating Texts
        val tIter = board.floatingTexts.iterator()
        while (tIter.hasNext()) {
            val ft = tIter.next()
            ft.life -= dt
            if (!ft.alive) {
                tIter.remove()
                continue
            }
            ft.y += ft.vy * dt
        }

        // Shot Effects
        val sIter = board.shotEffects.iterator()
        while (sIter.hasNext()) {
            val s = sIter.next()
            s.progress += dt / s.duration
            if (s.done) sIter.remove()
        }
    }

    private fun spawnMiniSpark(board: PlayerBoard, x: Float, y: Float, color: Int) {
        repeat(6) {
            val angle = rng.nextFloat() * Math.PI.toFloat() * 2f
            val speed = 0.08f + rng.nextFloat() * 0.18f
            board.particles.add(
                Particle(
                    x = x,
                    y = y,
                    vx = cos(angle) * speed,
                    vy = sin(angle) * speed,
                    size = 0.07f + rng.nextFloat() * 0.05f,
                    life = 0.28f,
                    maxLife = 0.28f,
                    color = color,
                    isSteam = false
                )
            )
        }
    }

    private fun spawnTrioExplosion(board: PlayerBoard, x: Float, y: Float, mainColor: Int, accentColor: Int) {
        // Warme Funken
        repeat(16) { i ->
            val angle = (i / 16f) * Math.PI.toFloat() * 2f + rng.nextFloat() * 0.2f
            val speed = 0.18f + rng.nextFloat() * 0.34f
            board.particles.add(
                Particle(
                    x = x,
                    y = y,
                    vx = cos(angle) * speed,
                    vy = sin(angle) * speed - 0.12f,
                    size = 0.09f + rng.nextFloat() * 0.07f,
                    life = 0.48f + rng.nextFloat() * 0.18f,
                    maxLife = 0.66f,
                    color = if (i % 2 == 0) accentColor else mainColor,
                    isSteam = false
                )
            )
        }
        // Aufsteigende Dampfwolken (Streetfood-Charme)
        repeat(8) {
            board.particles.add(
                Particle(
                    x = x + (rng.nextFloat() - 0.5f) * 0.16f,
                    y = y + (rng.nextFloat() - 0.5f) * 0.08f,
                    vx = (rng.nextFloat() - 0.5f) * 0.06f,
                    vy = -0.18f - rng.nextFloat() * 0.12f,
                    size = 0.16f + rng.nextFloat() * 0.10f,
                    life = 0.55f + rng.nextFloat() * 0.25f,
                    maxLife = 0.80f,
                    color = Color.parseColor("#FFF8E1"),
                    isSteam = true
                )
            )
        }
    }
}
