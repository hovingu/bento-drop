package com.bentodrop.tv.model

import kotlin.random.Random

/**
 * Ausbalancierte Zufalls-Handicaps für den Gewinner der vorherigen Runde
 * (nur in Mehrspieler-Modi, niemals im Solo-Puzzle).
 */
enum class WinnerHandicap(
    val raceLabel: String,
    val battleLabel: String,
    val raceShort: String,
    val battleShort: String
) {
    EXTRA_TRIO(
        raceLabel = "+1 TRIO",
        battleLabel = "+1 REIHE",
        raceShort = "3 Gerichte mehr",
        battleShort = "1 Reihe höher"
    ),
    LATE_START(
        raceLabel = "START +0,8 s",
        battleLabel = "START +0,8 s",
        raceShort = "0,8 s später los",
        battleShort = "0,8 s später los"
    ),
    LONGER_STUN(
        raceLabel = "FEHLER 1,25 s",
        battleLabel = "FEHLER 1,25 s",
        raceShort = "Längerer Fehler-Stun",
        battleShort = "Längerer Fehler-Stun"
    ),
    PENALTY_HEADSTART(
        raceLabel = "STRAFE 45 %",
        battleLabel = "STRAFE 45 %",
        raceShort = "Straf-Balken gefüllt",
        battleShort = "Straf-Balken gefüllt"
    ),
    STEAM_FOG(
        raceLabel = "DAMPF-NEBEL",
        battleLabel = "DAMPF-NEBEL",
        raceShort = "Leicht vernebelte Sicht",
        battleShort = "Leicht vernebelte Sicht"
    );

    fun labelFor(mode: GameMode): String = if (mode == GameMode.BATTLE) battleLabel else raceLabel
    fun shortFor(mode: GameMode): String = if (mode == GameMode.BATTLE) battleShort else raceShort

    companion object {
        private val RACE_POOL = listOf(EXTRA_TRIO, LATE_START, LONGER_STUN, STEAM_FOG)
        private val BATTLE_POOL = listOf(EXTRA_TRIO, LATE_START, LONGER_STUN, PENALTY_HEADSTART, STEAM_FOG)

        fun pickRandom(mode: GameMode, rng: Random): WinnerHandicap {
            val pool = if (mode == GameMode.BATTLE) BATTLE_POOL else RACE_POOL
            return pool[rng.nextInt(pool.size)]
        }
    }
}
