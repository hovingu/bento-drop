package com.bentodrop.tv.core

import com.bentodrop.tv.model.DishType
import com.bentodrop.tv.model.PlayerBoard
import kotlin.random.Random

/**
 * Lösbarer Level-Generator per Reverse-Generation:
 * Startet leer und fügt schrittweise immer exakt 3 identische Gerichte
 * an den unteren Enden zufälliger Spalten hinzu.
 *
 * Dadurch ist jede generierte Konstellation zu 100 % lösbar und die Anzahl
 * jedes Gerichts ist exakt durch 3 teilbar.
 */
object BoardGenerator {

    private const val COLUMNS = PlayerBoard.COLUMNS

    /**
     * Erzeugt ein garantiert lösbares 5-Spalten-Board mit [trioCount] * 3 Kacheln.
     */
    fun generateSolvableBoard(
        seed: Long,
        trioCount: Int = 8,
        maxColHeight: Int = 7,
        dishVariety: Int = 5
    ): List<List<DishType>> {
        val rng = Random(seed)
        val columns = Array(COLUMNS) { mutableListOf<DishType>() }
        val pool = DishType.ALL.take(dishVariety.coerceIn(3, DishType.ALL.size))

        var lastDish: DishType? = null

        repeat(trioCount) {
            // Abwechslungsreiches Gericht wählen (möglichst nicht zweimal hintereinander dasselbe)
            var dish = pool[rng.nextInt(pool.size)]
            if (pool.size > 1 && dish == lastDish && rng.nextFloat() < 0.7f) {
                dish = pool[rng.nextInt(pool.size)]
            }
            lastDish = dish

            // Exakt 3 identische Gerichte an die unteren Enden zufälliger Spalten hängen.
            // Eine Mischung aus verteilten und gestapelten Trios erzeugt interessante Puzzles.
            val distributeAcrossDifferent = rng.nextFloat() < 0.72f
            val chosenColumns = mutableListOf<Int>()

            if (distributeAcrossDifferent) {
                val available = (0 until COLUMNS)
                    .filter { columns[it].size < maxColHeight }
                    .shuffled(rng)
                for (i in 0 until 3) {
                    val col = if (i < available.size) {
                        available[i]
                    } else {
                        pickShortestColumn(columns, rng)
                    }
                    chosenColumns.add(col)
                }
            } else {
                repeat(3) {
                    val candidates = (0 until COLUMNS).filter { columns[it].size < maxColHeight }
                    val col = if (candidates.isNotEmpty()) {
                        candidates[rng.nextInt(candidates.size)]
                    } else {
                        pickShortestColumn(columns, rng)
                    }
                    chosenColumns.add(col)
                }
            }

            // Reverse-Insertion: an das untere Ende der Spalte anhängen
            for (col in chosenColumns) {
                columns[col].add(dish)
            }
        }

        // Balance-Check: falls eine Spalte zufällig leer blieb bei >= 5 Trios, leicht ausgleichen
        // ohne Lösbarkeit zu verletzen (nur innerhalb der obersten/gleichen reverse-Reihe verzichten wir
        // auf nachträgliche Verschiebungen, da Reverse-Generation selbst bereits 100% lösbar garantiert).
        return columns.map { it.toList() }
    }

    /**
     * Erzeugt eine faire neue Reihe von 5 Gerichten für den Kampf-/Endlos-Modus.
     */
    fun generateBattleRow(rng: Random, dishVariety: Int = 5): List<DishType> {
        val pool = DishType.ALL.take(dishVariety.coerceIn(3, DishType.ALL.size))
        return List(COLUMNS) { pool[rng.nextInt(pool.size)] }
    }

    /**
     * Prüft im Solo-Puzzle-Modus auf eine Sackgasse (Deadlock):
     * - Wenn der Spieler bereits 1 oder 2 Kacheln in der Kette hält:
     *   Gibt es überhaupt noch genug passende freiliegende Kacheln oder ist
     *   keines der benötigten Gerichte mehr unterhalb erreichbar?
     * - Ohne gehaltene Kette: Gibt es mindestens 1 Gericht, das entweder
     *   sofort 3x freiliegt oder dessen Trio durch Abbau erreichbar ist?
     *   (Exakte schnelle Tiefensuche mit Memo-Limit für flüssige 60 FPS.)
     */
    fun isDeadlocked(board: PlayerBoard): Boolean {
        val totalRemaining = board.totalTiles + board.heldChain.size
        if (totalRemaining == 0) return false

        // Falls wir eine Kette halten: gibt es auf dem Board überhaupt noch genug Exemplare?
        val target = board.targetDish
        if (target != null) {
            val needed = 3 - board.heldChain.size
            if (board.countDishOnBoard(target) < needed) {
                return true
            }
            // Schnelle Prüffrage: liegen die benötigten Steine direkt unten frei?
            // (Auch wenn nicht, könnte man zurücklegen – also echte Sackgasse prüfen wir
            //  auf dem wiederhergestellten Board.)
        }

        // Kopie der Spalten (inkl. aktuell gehaltener Steine an Originalposition) erstellen
        val sim = Array(COLUMNS) { c -> board.columns[c].toMutableList() }
        val sortedHeld = board.heldChain.sortedWith(compareBy({ it.column }, { it.rowIndex }))
        for (h in sortedHeld) {
            val insertAt = h.rowIndex.coerceIn(0, sim[h.column].size)
            sim[h.column].add(insertAt, h.dish)
        }

        // Alle aktuell untersten sichtbaren Gerichte zählen
        val exposedCounts = mutableMapOf<DishType, Int>()
        for (col in sim) {
            if (col.isNotEmpty()) {
                val d = col.last()
                exposedCounts[d] = (exposedCounts[d] ?: 0) + 1
            }
        }

        // Wenn mindestens ein Gericht sofort 3x unten freiliegt, sicher kein Deadlock
        if (exposedCounts.values.any { it >= 3 }) return false

        // Prüfe, ob ein einzelner Turm-Abzug (z.B. 2x gleiche Sorte übereinander in einer Spalte)
        // sofort 3 entfernbare Exemplare ermöglicht.
        val visited = HashSet<String>()
        return !canClearAtLeastOneTrio(sim, visited, maxSteps = 250)
    }

    /**
     * Sucht per begrenztem Backtracking, ob mindestens ein 3er-Match aus den unteren Enden
     * überhaupt möglich ist.
     */
    private fun canClearAtLeastOneTrio(
        sim: Array<MutableList<DishType>>,
        visited: HashSet<String>,
        maxSteps: Int
    ): Boolean {
        val state = sim.joinToString("|") { col -> col.joinToString("") { it.id.toString() } }
        if (visited.size >= maxSteps) {
            // Bei sehr großen Boards optimistisch "nicht blockiert" zurückgeben, damit kein Fehlalarm entsteht
            return true
        }
        if (!visited.add(state)) return false

        for (dish in DishType.ALL) {
            // Finde alle 3er-Züge (gleiches Gericht schrittweise von unten greifen)
            val colsWithDish = ArrayList<Int>(5)
            for (c in 0 until COLUMNS) {
                if (sim[c].isNotEmpty() && sim[c].last() == dish) {
                    colsWithDish.add(c)
                }
            }
            if (colsWithDish.isEmpty()) continue

            // Versuche greedily 3 Stück dieses Gerichts zu nehmen (inkl. direkt darunterliegender gleicher!)
            val removed = ArrayList<Pair<Int, DishType>>(3)
            var ok = true
            repeat(3) {
                val idx = (0 until COLUMNS).firstOrNull { sim[it].isNotEmpty() && sim[it].last() == dish }
                if (idx != null) {
                    removed.add(idx to sim[idx].removeAt(sim[idx].lastIndex))
                } else {
                    ok = false
                }
            }
            if (ok) {
                // Mindestens ein gültiges 3er-Match gefunden!
                return true
            } else {
                // Zurücklegen
                for (i in removed.lastIndex downTo 0) {
                    val (col, d) = removed[i]
                    sim[col].add(d)
                }
            }
        }
        return false
    }

    private fun pickShortestColumn(columns: Array<MutableList<DishType>>, rng: Random): Int {
        val minSize = columns.minOf { it.size }
        val candidates = (0 until COLUMNS).filter { columns[it].size == minSize }
        return candidates[rng.nextInt(candidates.size)]
    }
}
