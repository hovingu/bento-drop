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
        raceLabel = "+2 TRIOS",
        battleLabel = "+2 REIHEN",
        raceShort = "6 Gerichte mehr",
        battleShort = "2 Reihen höher"
    ),
    LATE_START(
        raceLabel = "START +1,8 s",
        battleLabel = "START +1,8 s",
        raceShort = "1,8 s später los",
        battleShort = "1,8 s später los"
    ),
    LONGER_STUN(
        raceLabel = "FEHLER 2,0 s",
        battleLabel = "FEHLER 2,0 s",
        raceShort = "Langer Fehler-Stun",
        battleShort = "Langer Fehler-Stun"
    ),
    PENALTY_HEADSTART(
        raceLabel = "STRAFE 75 %",
        battleLabel = "STRAFE 75 %",
        raceShort = "Straf-Balken fast voll",
        battleShort = "Straf-Balken fast voll"
    ),
    STEAM_FOG(
        raceLabel = "DAMPF-NEBEL",
        battleLabel = "DAMPF-NEBEL",
        raceShort = "Dichter Dampf-Nebel",
        battleShort = "Dichter Dampf-Nebel"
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
