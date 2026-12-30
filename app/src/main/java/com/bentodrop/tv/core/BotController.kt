package com.bentodrop.tv.core

import com.bentodrop.tv.model.DishType
import com.bentodrop.tv.model.PlayerBoard
import com.bentodrop.tv.model.SlotKind
import kotlin.random.Random

/**
 * KI-Steuerung für freie Lobby-Slots (Einfach / Mittel).
 * Bewegt den Essstäbchen-Greifer sichtbar von Spalte zu Spalte und schießt wie ein echter Spieler.
 */
class BotController(
    private val rng: Random = Random(System.nanoTime())
) {
    private val actionCooldowns = FloatArray(4) { 0.4f }
    private val plannedColumns = arrayOfNulls<Int>(4)
    private val plannedDish = arrayOfNulls<DishType>(4)

    fun reset() {
        for (i in 0 until 4) {
            actionCooldowns[i] = 0.5f + rng.nextFloat() * 0.4f
            plannedColumns[i] = null
            plannedDish[i] = null
        }
    }

    fun update(
        dt: Float,
        board: PlayerBoard,
        onMove: (Int) -> Unit,
        onShoot: () -> Unit
    ) {
        val idx = board.slot.index
        if (!board.slot.isBot || board.isStunned || board.eliminated || board.finished) return
        if (board.totalTiles == 0) return

        actionCooldowns[idx] -= dt
        if (actionCooldowns[idx] > 0f) return

        val isMedium = board.slot.kind == SlotKind.BOT_MEDIUM
        val moveDelay = if (isMedium) 0.14f + rng.nextFloat() * 0.10f else 0.24f + rng.nextFloat() * 0.16f
        val shootDelay = if (isMedium) 0.22f + rng.nextFloat() * 0.14f else 0.42f + rng.nextFloat() * 0.26f

        val targetCol = chooseTargetColumn(board, isMedium)
        plannedColumns[idx] = targetCol

        when {
            board.cursorColumn < targetCol -> {
                onMove(1)
                actionCooldowns[idx] = moveDelay
            }
            board.cursorColumn > targetCol -> {
                onMove(-1)
                actionCooldowns[idx] = moveDelay
            }
            else -> {
                onShoot()
                actionCooldowns[idx] = shootDelay
            }
        }
    }

    private fun chooseTargetColumn(board: PlayerBoard, isMedium: Boolean): Int {
        // 1. Wenn wir bereits eine Kette halten (1/3 oder 2/3), suche exakt das passende Gericht!
        val currentTarget = board.targetDish
        if (currentTarget != null) {
            val matchingCols = (0 until PlayerBoard.COLUMNS).filter {
                board.bottomDish(it) == currentTarget
            }
            if (matchingCols.isNotEmpty()) {
                // Kleiner menschlicher Fehleranteil beim einfachen Bot
                val mistakeChance = if (isMedium) 0.04f else 0.14f
                if (rng.nextFloat() >= mistakeChance) {
                    return matchingCols.minByOrNull { kotlin.math.abs(it - board.cursorColumn) }
                        ?: matchingCols.first()
                }
            }
            // Fallback: nächstbeste nicht-leere Spalte
            val nonEmpty = (0 until PlayerBoard.COLUMNS).filter { board.columns[it].isNotEmpty() }
            return nonEmpty.randomOrNull(rng) ?: board.cursorColumn
        }

        // 2. Kein aktives Ziel: Finde alle Gerichte, die sofort als 3er-Match lösbar sind (inkl. gestapelt)
        val exposedCounts = mutableMapOf<DishType, MutableList<Int>>()
        for (c in 0 until PlayerBoard.COLUMNS) {
            val dish = board.bottomDish(c) ?: continue
            exposedCounts.getOrPut(dish) { mutableListOf() }.add(c)
        }

        // Prüfe sofort greifbare Trios (auch 2 in einer Spalte übereinander)
        for ((dish, cols) in exposedCounts) {
            if (availableImmediateCount(board, dish) >= 3) {
                return cols.minByOrNull { kotlin.math.abs(it - board.cursorColumn) } ?: cols.first()
            }
        }

        // 3. Falls mittelstarker Bot: bevorzugt höchste Spalte mit einem Paar abbauen
        if (isMedium) {
            val pairEntry = exposedCounts.entries
                .filter { it.value.size >= 2 }
                .maxByOrNull { entry -> entry.value.maxOf { board.columns[it].size } }
            if (pairEntry != null) {
                return pairEntry.value.first()
            }
        }

        // 4. Ansonsten höchste nicht-leere Spalte wählen
        return (0 until PlayerBoard.COLUMNS)
            .filter { board.columns[it].isNotEmpty() }
            .maxByOrNull { board.columns[it].size }
            ?: board.cursorColumn
    }

    private fun availableImmediateCount(board: PlayerBoard, dish: DishType): Int {
        var count = 0
        for (c in 0 until PlayerBoard.COLUMNS) {
            val col = board.columns[c]
            for (i in col.lastIndex downTo 0) {
                if (col[i] == dish) {
                    count++
                } else {
                    break
                }
            }
        }
        return count
    }
}
