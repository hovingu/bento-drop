package com.bentodrop.tv.model

import android.graphics.Color

enum class SlotKind {
    EMPTY,
    HUMAN,
    BOT_EASY,
    BOT_MEDIUM
}

data class PlayerSlot(
    val index: Int,
    val label: String,
    val accentColor: Int,
    var character: CharacterId = CharacterId.ALL[index % CharacterId.ALL.size],
    var kind: SlotKind = SlotKind.EMPTY,
    var deviceId: Int? = null,
    var controllerName: String = "",
    var roundWins: Int = 0,
    var handicapLevel: Int = 0
) {
    val isActive: Boolean get() = kind != SlotKind.EMPTY
    val isHuman: Boolean get() = kind == SlotKind.HUMAN
    val isBot: Boolean get() = kind == SlotKind.BOT_EASY || kind == SlotKind.BOT_MEDIUM

    fun roleText(): String = when (kind) {
        SlotKind.EMPTY -> "FREI"
        SlotKind.HUMAN -> if (controllerName.isNotBlank()) controllerName.take(12) else "SPIELER"
        SlotKind.BOT_EASY -> "KI · EINFACH"
        SlotKind.BOT_MEDIUM -> "KI · MITTEL"
    }

    companion object {
        // Gedämpfte, erdige Ligne-Claire-Spielerfarben
        val PLAYER_COLORS = intArrayOf(
            Color.parseColor("#C96F53"), // P1 Terrakotta
            Color.parseColor("#6A92A8"), // P2 Staubblau
            Color.parseColor("#7DA081"), // P3 Salbeigrün
            Color.parseColor("#9B80A4")  // P4 Staub-Violett
        )

        fun createDefaults(): Array<PlayerSlot> = Array(4) { i ->
            PlayerSlot(
                index = i,
                label = "P${i + 1}",
                accentColor = PLAYER_COLORS[i],
                character = CharacterId.ALL[i % CharacterId.ALL.size]
            )
        }
    }
}
