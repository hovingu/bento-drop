package com.bentodrop.tv.model

import android.graphics.Color
import com.bentodrop.tv.R

/**
 * Die 9 wählbaren Charaktere im Ligne-Claire-Stil.
 */
enum class CharacterId(
    val displayName: String,
    val drawableRes: Int,
    val accentColor: Int
) {
    JANNIK(
        displayName = "Bento-Packesel",
        drawableRes = R.drawable.char_jannik,
        accentColor = Color.parseColor("#B85A4A") // Terrakotta
    ),
    LANVY(
        displayName = "Snack-Schmugglerin",
        drawableRes = R.drawable.char_lanvy,
        accentColor = Color.parseColor("#C9A45C") // Ocker / Warmbeige
    ),
    MI(
        displayName = "Onigiri-Flitzerin",
        drawableRes = R.drawable.char_mi,
        accentColor = Color.parseColor("#C98A86") // Staubrosa
    ),
    TRAM(
        displayName = "Lauch-Druidin",
        drawableRes = R.drawable.char_tram,
        accentColor = Color.parseColor("#5B7E91") // Staubblau
    ),
    VI(
        displayName = "Kellen-Kapitän",
        drawableRes = R.drawable.char_vi,
        accentColor = Color.parseColor("#6E8C73") // Salbeigrün
    ),
    VIET(
        displayName = "Soßen-Meister",
        drawableRes = R.drawable.char_viet,
        accentColor = Color.parseColor("#7A6680") // Staub-Pflaume
    ),
    CHI(
        displayName = "Tee-Botin",
        drawableRes = R.drawable.char_chi,
        accentColor = Color.parseColor("#4E8A84") // Tee-Jade
    ),
    DON(
        displayName = "Bento-Tischler",
        drawableRes = R.drawable.char_don,
        accentColor = Color.parseColor("#B57644") // Zedernholz
    ),
    HUNG(
        displayName = "Maki-Angler",
        drawableRes = R.drawable.char_hung,
        accentColor = Color.parseColor("#4D7EA8") // Flussblau
    );

    fun next(): CharacterId {
        val all = entries
        return all[(ordinal + 1) % all.size]
    }

    fun prev(): CharacterId {
        val all = entries
        return all[(ordinal - 1 + all.size) % all.size]
    }

    companion object {
        val ALL: List<CharacterId> = entries.toList()
    }
}
