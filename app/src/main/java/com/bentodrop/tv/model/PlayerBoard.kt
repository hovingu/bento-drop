package com.bentodrop.tv.model

/**
 * Temporär entfernte Kachel während einer laufenden 3er-Match-Kette (1/3 oder 2/3).
 * Bei einem Fehler wird sie exakt an ihre ursprüngliche Spalte und Reihe zurückgelegt.
 */
data class HeldTile(
    val column: Int,
    val rowIndex: Int,
    val dish: DishType
)

/**
 * Zustand eines einzelnen 5-Spalten-Tumblestone-Spielfelds.
 */
class PlayerBoard(
    val slot: PlayerSlot,
    columnsCount: Int = COLUMNS
) {
    companion object {
        const val COLUMNS = 5
        const val DANGER_ROWS = 10
        const val STUN_DURATION = 0.8f
        const val SHAKE_DURATION = 0.42f
    }

    /** Pro Spalte hängen die Gerichte von oben (Index 0) nach unten (lastIndex). */
    val columns: Array<MutableList<DishType>> = Array(columnsCount) { mutableListOf() }

    /** Aktuell ausgewählte Spalte des Essstäbchen-Greifers (0..4). */
    var cursorColumn: Int = 2

    /** Laufende 3er-Match-Kette (0, 1 oder 2 temporär entfernte Gerichte). */
    val heldChain: MutableList<HeldTile> = mutableListOf()

    /** Aktuelle Stun-Zeit nach einem Fehler (Sekunden). */
    var stunTimer: Float = 0f

    /** Screen-Shake-Zeit und Intensität für dieses Board. */
    var shakeTimer: Float = 0f
    var shakeOffsetX: Float = 0f
    var shakeOffsetY: Float = 0f

    /** Kurzer Treffer-Puls beim Greifen / Abräumen. */
    var flashTimer: Float = 0f
    var flashColor: Int = 0

    /** Kampf-Modus: angesammelter Straf-Fortschritt (ab Schwelle kommt extra Reihe). */
    var penaltyProgress: Float = 0f
    var incomingPenaltyWarning: Float = 0f

    /** Fortschritt der automatischen Nachrück-Reihe im Kampf-Modus (0..1). */
    var pushRowOffset: Float = 0f

    /** Statistiken */
    var clearedTrios: Int = 0
    var comboCount: Int = 0
    var comboTimer: Float = 0f
    var mistakes: Int = 0
    var score: Int = 0

    /** Spielstatus für aktuelle Runde */
    var eliminated: Boolean = false
    var finished: Boolean = false
    var isDeadlocked: Boolean = false

    /** Zufälliges Handicap für den Gewinner der vorherigen Runde. */
    var handicap: WinnerHandicap? = null
    var handicapStreak: Int = 0

    /** Effekt-Listen im normierten Board-Koordinatensystem (werden im Renderer umgerechnet). */
    val particles: MutableList<Particle> = mutableListOf()
    val floatingTexts: MutableList<FloatingText> = mutableListOf()
    val shotEffects: MutableList<ShotEffect> = mutableListOf()

    val isStunned: Boolean get() = stunTimer > 0f
    val totalTiles: Int get() = columns.sumOf { it.size }
    val maxHeight: Int get() = columns.maxOfOrNull { it.size } ?: 0
    val targetDish: DishType? get() = heldChain.firstOrNull()?.dish

    fun reset(initialColumns: List<List<DishType>>) {
        for (c in columns.indices) {
            columns[c].clear()
            if (c < initialColumns.size) {
                columns[c].addAll(initialColumns[c])
            }
        }
        cursorColumn = columns.size / 2
        heldChain.clear()
        stunTimer = 0f
        shakeTimer = 0f
        shakeOffsetX = 0f
        shakeOffsetY = 0f
        flashTimer = 0f
        penaltyProgress = 0f
        incomingPenaltyWarning = 0f
        pushRowOffset = 0f
        clearedTrios = 0
        comboCount = 0
        comboTimer = 0f
        mistakes = 0
        score = 0
        eliminated = false
        finished = false
        isDeadlocked = false
        handicap = null
        handicapStreak = 0
        particles.clear()
        floatingTexts.clear()
        shotEffects.clear()
    }

    /**
     * Gibt die unterste freiliegende Kachel der Spalte zurück (oder null wenn leer).
     */
    fun bottomDish(col: Int): DishType? {
        if (col !in columns.indices) return null
        val list = columns[col]
        return if (list.isEmpty()) null else list.last()
    }

    /**
     * Stellt alle temporär entfernten Gerichte nach einem Fehler sofort an ihre exakte Position zurück.
     * Rückwärts sortiert nach Zeilenindex, damit Indizes stabil bleiben.
     */
    fun restoreHeldChain() {
        val sorted = heldChain.sortedWith(compareBy({ it.column }, { it.rowIndex }))
        for (tile in sorted) {
            val colList = columns[tile.column]
            val insertAt = tile.rowIndex.coerceIn(0, colList.size)
            colList.add(insertAt, tile.dish)
        }
        heldChain.clear()
    }

    /**
     * Schiebt im Kampf-Modus oben eine neue Reihe Gerichte nach.
     */
    fun pushTopRow(rowDishes: List<DishType>) {
        // Laufende Kette behalten, aber rowIndex um 1 verschieben!
        for (i in heldChain.indices) {
            val h = heldChain[i]
            heldChain[i] = h.copy(rowIndex = h.rowIndex + 1)
        }
        for (c in columns.indices) {
            if (c < rowDishes.size) {
                columns[c].add(0, rowDishes[c])
            }
        }
    }

    /**
     * Zählt wie oft ein Gericht auf dem gesamten Feld aktuell liegt.
     */
    fun countDishOnBoard(dish: DishType): Int {
        var count = 0
        for (col in columns) {
            for (d in col) {
                if (d == dish) count++
            }
        }
        return count
    }

    /**
     * Prüft, ob die Gefahrenlinie (Kampf-Modus) erreicht oder überschritten wurde.
     */
    fun hasReachedDangerLine(): Boolean = maxHeight >= DANGER_ROWS
}
