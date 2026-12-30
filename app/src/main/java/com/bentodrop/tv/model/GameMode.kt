package com.bentodrop.tv.model

/**
 * Die 3 Spielmodi von BentoDrop TV.
 */
enum class GameMode(
    val title: String,
    val subtitle: String,
    val minPlayers: Int,
    val maxPlayers: Int
) {
    RACE(
        title = "RENNEN",
        subtitle = "Gleiches Board · Wer räumt zuerst ab?",
        minPlayers = 1,
        maxPlayers = 4
    ),
    BATTLE(
        title = "KAMPF",
        subtitle = "Endlos-Battle · Schicke Straf-Reihen!",
        minPlayers = 2,
        maxPlayers = 4
    ),
    SOLO_PUZZLE(
        title = "SOLO-PUZZLE",
        subtitle = "Ohne Zeitdruck · Steigende Level",
        minPlayers = 1,
        maxPlayers = 1
    );

    fun next(): GameMode {
        val all = entries
        return all[(ordinal + 1) % all.size]
    }

    fun prev(): GameMode {
        val all = entries
        return all[(ordinal - 1 + all.size) % all.size]
    }
}
