package com.bentodrop.tv.model

class Particle(
    var x: Float,
    var y: Float,
    var vx: Float,
    var vy: Float,
    var size: Float,
    var life: Float,
    var maxLife: Float,
    var color: Int,
    val isSteam: Boolean = false
) {
    val alpha: Float get() = (life / maxLife).coerceIn(0f, 1f)
    val alive: Boolean get() = life > 0f
}

class FloatingText(
    var x: Float,
    var y: Float,
    var vy: Float,
    var text: String,
    var color: Int,
    var life: Float,
    var maxLife: Float,
    var scale: Float = 1f
) {
    val alpha: Float get() = (life / maxLife).coerceIn(0f, 1f)
    val alive: Boolean get() = life > 0f
}

/**
 * Kurze Schuss-Animation vom Essstäbchen-Greifer zum untersten Gericht.
 */
class ShotEffect(
    val column: Int,
    val dish: DishType,
    val fromYRatio: Float,
    val toYRatio: Float,
    var progress: Float = 0f,
    val duration: Float = 0.14f
) {
    val done: Boolean get() = progress >= 1f
}
