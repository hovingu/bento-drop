package com.bentodrop.tv.model

import android.graphics.Color

/**
 * Die 5 typisch asiatischen Streetfood-Gerichte in gedämpfter, erdiger
 * Ligne-Claire-Farbpalette (Moebius-inspiriert) mit klaren Signalfarben.
 */
enum class DishType(
    val id: Int,
    val displayName: String,
    val bgColor: Int,
    val shadowColor: Int,
    val borderColor: Int,
    val accentColor: Int
) {
    RAMEN(
        id = 0,
        displayName = "Ramen",
        bgColor = Color.parseColor("#B85A4A"),     // Gedämpftes Terrakotta-Rot
        shadowColor = Color.parseColor("#8F4235"),
        borderColor = Color.parseColor("#D89384"),
        accentColor = Color.parseColor("#EDE2CC")  // Warmes Beige
    ),
    SUSHI(
        id = 1,
        displayName = "Maki",
        bgColor = Color.parseColor("#5B7E91"),     // Staubiges Schieferblau
        shadowColor = Color.parseColor("#426070"),
        borderColor = Color.parseColor("#8EB0C2"),
        accentColor = Color.parseColor("#D47A5E")  // Gedämpftes Lachs-Koralle
    ),
    GYOZA(
        id = 2,
        displayName = "Gyoza",
        bgColor = Color.parseColor("#C9A45C"),     // Warmes Ocker / Sandgold
        shadowColor = Color.parseColor("#9C7C3F"),
        borderColor = Color.parseColor("#E3C88C"),
        accentColor = Color.parseColor("#6E4F32")
    ),
    MATCHA(
        id = 3,
        displayName = "Matcha",
        bgColor = Color.parseColor("#6E8C73"),     // Gedämpftes Salbeigrün
        shadowColor = Color.parseColor("#516B55"),
        borderColor = Color.parseColor("#9FB8A2"),
        accentColor = Color.parseColor("#DDE3CE")
    ),
    ONIGIRI(
        id = 4,
        displayName = "Onigiri",
        bgColor = Color.parseColor("#7A6680"),     // Staubiges Pflaumen-Mauve
        shadowColor = Color.parseColor("#5B4A60"),
        borderColor = Color.parseColor("#A693AC"),
        accentColor = Color.parseColor("#F0E8D8")
    );

    companion object {
        val ALL: List<DishType> = entries.toList()
    }
}
