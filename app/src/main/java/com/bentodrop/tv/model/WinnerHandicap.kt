package com.bentodrop.tv.model

import kotlin.random.Random

/**
 * Zufalls-Handicaps für den Gewinner der vorherigen Runde
 * (nur in Mehrspieler-Modi, niemals im Solo-Puzzle).
 * Je öfter ein Spieler hintereinander gewinnt, desto härter wird die Stufe (1 bis 4+).
 */
enum class WinnerHandicap {
    EXTRA_TRIO,
    LATE_START,
    LONGER_STUN,
    PENALTY_HEADSTART,
    STEAM_FOG;

    fun labelFor(mode: GameMode, streak: Int = 1): String {
        val tier = tierFor(streak)
        return when (this) {
            EXTRA_TRIO -> if (mode == GameMode.BATTLE) {
                val r = extraRows(tier)
                if (r == 1) "+1 REIHE" else "+$r REIHEN"
            } else {
                val t = extraTrios(tier)
                if (t == 1) "+1 TRIO" else "+$t TRIOS"
            }
            LATE_START -> "START +${fmtDe(lateStartSeconds(tier))} s"
            LONGER_STUN -> "FEHLER ${fmtDe(stunSeconds(tier))} s"
            PENALTY_HEADSTART -> "STRAFE ${(penaltyProgress(tier) * 100f).toInt()} %"
            STEAM_FOG -> if (tier >= 2) "NEBEL ×$tier" else "DAMPF-NEBEL"
        }
    }

    fun shortFor(mode: GameMode, streak: Int = 1): String {
        val tier = tierFor(streak)
        return when (this) {
            EXTRA_TRIO -> if (mode == GameMode.BATTLE) {
                val r = extraRows(tier)
                if (r == 1) "1 Reihe höher" else "$r Reihen höher"
            } else {
                "${extraTrios(tier) * 3} Gerichte mehr"
            }
            LATE_START -> "${fmtDe(lateStartSeconds(tier))} s später los"
            LONGER_STUN -> "Langer Fehler-Stun"
            PENALTY_HEADSTART -> if (tier >= 3) "Straf-Balken fast voll" else "Straf-Balken gefüllt"
            STEAM_FOG -> when (tier) {
                1 -> "Vernebelte Sicht"
                2 -> "Dichter Dampf-Nebel"
                3 -> "Sehr dichter Nebel"
                else -> "Extrem dichter Nebel"
            }
        }
    }

    companion object {
        const val MAX_TIER = 4

        private val RACE_POOL = listOf(EXTRA_TRIO, LATE_START, LONGER_STUN, STEAM_FOG)
        private val BATTLE_POOL = listOf(EXTRA_TRIO, LATE_START, LONGER_STUN, PENALTY_HEADSTART, STEAM_FOG)

        fun tierFor(streak: Int): Int = streak.coerceIn(1, MAX_TIER)

        fun extraTrios(streak: Int): Int = tierFor(streak)

        fun extraRows(streak: Int): Int = tierFor(streak)

        fun lateStartSeconds(streak: Int): Float = 1.0f + (tierFor(streak) - 1) * 0.8f

        fun stunSeconds(streak: Int): Float = 1.4f + (tierFor(streak) - 1) * 0.6f

        fun penaltyProgress(streak: Int): Float = when (tierFor(streak)) {
            1 -> 0.50f
            2 -> 0.70f
            3 -> 0.85f
            else -> 0.95f
        }

        fun fogOverlayAlpha(streak: Int): Int = when (tierFor(streak)) {
            1 -> 148
            2 -> 189
            3 -> 219
            else -> 240
        }

        fun fogPuffAlpha(streak: Int): Int = when (tierFor(streak)) {
            1 -> 107
            2 -> 143
            3 -> 173
            else -> 199
        }

        fun fogPuffCount(streak: Int): Int = 4 + tierFor(streak) * 2

        private fun fmtDe(value: Float): String = String.format("%.1f", value).replace('.', ',')

        fun pickRandom(mode: GameMode, rng: Random): WinnerHandicap {
            val pool = if (mode == GameMode.BATTLE) BATTLE_POOL else RACE_POOL
            return pool[rng.nextInt(pool.size)]
        }
    }
}
