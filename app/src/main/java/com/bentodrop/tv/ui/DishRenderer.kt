package com.bentodrop.tv.ui

import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
import com.bentodrop.tv.model.DishType
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.sin

/**
 * Prozeduraler Canvas-Renderer im Ligne-Claire- / Moebius-Stil:
 * - Gestochen scharfe dunkle Tusche-Konturen (#15171A)
 * - Gedämpfte, erdige Farbpalette (Terrakotta, Staubblau, Ocker, Salbei, Pflaume, Beige)
 * - Flache 2-Ton-Schattierung (Flat Shading) und harte Comic-Schlagschatten
 * - Subtile verwitterte Schraffur- & Papier-Details
 */
object DishRenderer {

    private val INK = Color.parseColor("#15171A")
    private val BEIGE = Color.parseColor("#EDE2CC")
    private val BEIGE_SHADOW = Color.parseColor("#CFC1A5")
    private val PAPER_LIGHT = Color.parseColor("#F5EFE2")
    private val DUSTY_BLUE = Color.parseColor("#5B7E91")
    private val NORI_INK = Color.parseColor("#23272B")
    private val WOOD_BEIGE = Color.parseColor("#D6C29D")
    private val HIGHLIGHT_GOLD = Color.parseColor("#E3C88C")

    private val rect = RectF()
    private val innerRect = RectF()
    private val path = Path()

    private val fillPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.FILL }
    private val strokePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
        strokeCap = Paint.Cap.ROUND
        strokeJoin = Paint.Join.ROUND
    }

    /**
     * Zeichnet eine abgerundete Ligne-Claire-Bento-Kachel mit harter Tuschekontur,
     * flachem Schattenband und dezenter Schraffur.
     */
    fun drawDishTile(
        canvas: Canvas,
        dish: DishType,
        left: Float,
        top: Float,
        size: Float,
        isHighlighted: Boolean = false,
        isDimmed: Boolean = false,
        isTargetMatch: Boolean = false,
        animTime: Float = 0f
    ) {
        val pad = size * 0.05f
        val r = size * 0.17f
        val shadowOff = (size * 0.055f).coerceAtLeast(2f)
        rect.set(left + pad, top + pad, left + size - pad - shadowOff * 0.35f, top + size - pad - shadowOff * 0.35f)

        // Harter, versetzter Comic-Schlagschatten (kein weicher Blur)
        fillPaint.color = INK
        innerRect.set(rect.left + shadowOff, rect.top + shadowOff, rect.right + shadowOff, rect.bottom + shadowOff)
        canvas.drawRoundRect(innerRect, r, r, fillPaint)

        // Basisfläche in gedämpfter Erdfarbe
        fillPaint.color = dish.bgColor
        canvas.drawRoundRect(rect, r, r, fillPaint)

        // Flaches Schattenband unten & rechts (2-Ton Flat Shading)
        canvas.save()
        path.reset()
        path.addRoundRect(rect, r, r, Path.Direction.CW)
        canvas.clipPath(path)

        fillPaint.color = dish.shadowColor
        canvas.drawRect(rect.left, rect.bottom - rect.height() * 0.22f, rect.right, rect.bottom, fillPaint)
        canvas.drawRect(rect.right - rect.width() * 0.14f, rect.top, rect.right, rect.bottom, fillPaint)

        // Feines oberes Lichtband in warmem Beige-Ton
        fillPaint.color = Color.argb(46, 245, 239, 226)
        canvas.drawRect(rect.left, rect.top, rect.right, rect.top + rect.height() * 0.16f, fillPaint)

        // Dezente verwitterte Tusche-Schraffur (Moebius-Textur) in den Ecken
        strokePaint.color = Color.argb(55, 21, 23, 26)
        strokePaint.strokeWidth = (size * 0.018f).coerceAtLeast(1f)
        val hs = size * 0.075f
        canvas.drawLine(rect.left + hs, rect.bottom - hs * 0.4f, rect.left + hs * 1.9f, rect.bottom - hs * 1.3f, strokePaint)
        canvas.drawLine(rect.left + hs * 1.8f, rect.bottom - hs * 0.4f, rect.left + hs * 2.5f, rect.bottom - hs * 1.1f, strokePaint)
        canvas.restore()

        // Gericht-Illustration im Ligne-Claire-Stil
        drawDishIcon(canvas, dish, rect.centerX(), rect.centerY() - size * 0.02f, rect.width() * 0.78f, animTime)

        // Äußere Tusche-Kontur + optionaler Fokus-/Treffer-Rahmen
        if (isTargetMatch) {
            val pulse = 0.5f + 0.5f * sin(animTime * 8f)
            strokePaint.color = if (pulse > 0.35f) HIGHLIGHT_GOLD else BEIGE
            strokePaint.strokeWidth = (size * 0.075f).coerceAtLeast(3f)
            canvas.drawRoundRect(rect, r, r, strokePaint)
            strokePaint.color = INK
            strokePaint.strokeWidth = (size * 0.032f).coerceAtLeast(1.6f)
            canvas.drawRoundRect(rect, r, r, strokePaint)
        } else if (isHighlighted) {
            strokePaint.color = PAPER_LIGHT
            strokePaint.strokeWidth = (size * 0.068f).coerceAtLeast(2.8f)
            canvas.drawRoundRect(rect, r, r, strokePaint)
            strokePaint.color = INK
            strokePaint.strokeWidth = (size * 0.032f).coerceAtLeast(1.6f)
            canvas.drawRoundRect(rect, r, r, strokePaint)
        } else {
            strokePaint.color = INK
            strokePaint.strokeWidth = (size * 0.044f).coerceAtLeast(2f)
            canvas.drawRoundRect(rect, r, r, strokePaint)
        }

        // Gedimmt (bei laufender Kette für nicht passende Gerichte)
        if (isDimmed) {
            fillPaint.color = Color.argb(135, 31, 34, 38)
            canvas.drawRoundRect(rect, r, r, fillPaint)
        }
    }

    fun drawDishIcon(
        canvas: Canvas,
        dish: DishType,
        cx: Float,
        cy: Float,
        s: Float,
        animTime: Float = 0f
    ) {
        when (dish) {
            DishType.RAMEN -> drawRamen(canvas, cx, cy, s, animTime)
            DishType.SUSHI -> drawSushi(canvas, cx, cy, s)
            DishType.GYOZA -> drawGyoza(canvas, cx, cy, s)
            DishType.MATCHA -> drawMatcha(canvas, cx, cy, s)
            DishType.ONIGIRI -> drawOnigiri(canvas, cx, cy, s)
        }
    }

    /** 1. Ramen-Schüssel – Ligne Claire mit Tusche-Dampflinien, beige Keramik, Staubblau-Rand. */
    private fun drawRamen(canvas: Canvas, cx: Float, cy: Float, s: Float, animTime: Float) {
        val u = s / 100f
        val inkW = (3.4f * u).coerceAtLeast(1.4f)

        // Feine gezeichnete Dampflinien (Comic-Bewegungslinien)
        strokePaint.color = PAPER_LIGHT
        strokePaint.strokeWidth = (2.8f * u).coerceAtLeast(1.2f)
        val drift = sin(animTime * 3.8f) * 2.2f * u
        for (offset in intArrayOf(-17, 0, 17)) {
            val sx = cx + offset * u
            path.reset()
            path.moveTo(sx + drift * 0.4f, cy - 22f * u)
            path.quadTo(sx - 5f * u, cy - 30f * u, sx + drift, cy - 38f * u)
            path.quadTo(sx + 5f * u, cy - 44f * u, sx - drift * 0.4f, cy - 49f * u)
            canvas.drawPath(path, strokePaint)
        }

        // Essstäbchen in hellem Holzbeige mit Tusche-Kontur
        strokePaint.color = INK
        strokePaint.strokeWidth = (8.2f * u).coerceAtLeast(2.8f)
        canvas.drawLine(cx + 8f * u, cy - 6f * u, cx + 44f * u, cy - 27f * u, strokePaint)
        canvas.drawLine(cx + 12f * u, cy + 1f * u, cx + 47f * u, cy - 16f * u, strokePaint)
        strokePaint.color = WOOD_BEIGE
        strokePaint.strokeWidth = (3.8f * u).coerceAtLeast(1.5f)
        canvas.drawLine(cx + 8f * u, cy - 6f * u, cx + 44f * u, cy - 27f * u, strokePaint)
        canvas.drawLine(cx + 12f * u, cy + 1f * u, cx + 47f * u, cy - 16f * u, strokePaint)

        // Nudeln (gedämpftes Ocker)
        fillPaint.color = Color.parseColor("#D8B76A")
        innerRect.set(cx - 34f * u, cy - 15f * u, cx + 34f * u, cy + 12f * u)
        canvas.drawOval(innerRect, fillPaint)
        strokePaint.color = INK
        strokePaint.strokeWidth = inkW
        canvas.drawOval(innerRect, strokePaint)

        // Comic-Nudellinien
        strokePaint.strokeWidth = (2.2f * u).coerceAtLeast(1f)
        for (row in -1..1) {
            val ny = cy - 4f * u + row * 6f * u
            path.reset()
            path.moveTo(cx - 26f * u, ny)
            path.quadTo(cx - 12f * u, ny - 5f * u, cx, ny)
            path.quadTo(cx + 12f * u, ny + 5f * u, cx + 26f * u, ny)
            canvas.drawPath(path, strokePaint)
        }

        // Halbes Ei
        fillPaint.color = PAPER_LIGHT
        innerRect.set(cx - 28f * u, cy - 22f * u, cx - 2f * u, cy - 1f * u)
        canvas.drawOval(innerRect, fillPaint)
        strokePaint.color = INK
        strokePaint.strokeWidth = inkW * 0.85f
        canvas.drawOval(innerRect, strokePaint)
        fillPaint.color = Color.parseColor("#D47A5E")
        canvas.drawCircle(cx - 15f * u, cy - 11.5f * u, 5.8f * u, fillPaint)

        // Schüssel-Körper in Beige mit flachem Schatten
        path.reset()
        path.moveTo(cx - 38f * u, cy - 2f * u)
        path.lineTo(cx + 38f * u, cy - 2f * u)
        path.cubicTo(cx + 36f * u, cy + 31f * u, cx + 20f * u, cy + 39f * u, cx, cy + 39f * u)
        path.cubicTo(cx - 20f * u, cy + 39f * u, cx - 36f * u, cy + 31f * u, cx - 38f * u, cy - 2f * u)
        path.close()
        fillPaint.color = BEIGE
        canvas.drawPath(path, fillPaint)

        // Flat-Shading-Halbseite rechts
        canvas.save()
        canvas.clipPath(path)
        fillPaint.color = BEIGE_SHADOW
        canvas.drawRect(cx + 6f * u, cy - 2f * u, cx + 40f * u, cy + 42f * u, fillPaint)
        canvas.restore()

        strokePaint.color = INK
        strokePaint.strokeWidth = inkW
        canvas.drawPath(path, strokePaint)

        // Schüsselrand in Staubblau
        fillPaint.color = DUSTY_BLUE
        innerRect.set(cx - 39f * u, cy - 4f * u, cx + 39f * u, cy + 5f * u)
        canvas.drawRoundRect(innerRect, 2.5f * u, 2.5f * u, fillPaint)
        strokePaint.strokeWidth = inkW * 0.85f
        canvas.drawRoundRect(innerRect, 2.5f * u, 2.5f * u, strokePaint)

        // Feine horizontale Zierlinie + Schraffur
        strokePaint.strokeWidth = (2.2f * u).coerceAtLeast(1f)
        canvas.drawLine(cx - 27f * u, cy + 16f * u, cx + 27f * u, cy + 16f * u, strokePaint)
    }

    /** 2. Lachs-Maki – Ligne Claire mit Nori-Tuscherand, beigem Reis und gedämpftem Lachskern. */
    private fun drawSushi(canvas: Canvas, cx: Float, cy: Float, s: Float) {
        val u = s / 100f
        val inkW = (3.4f * u).coerceAtLeast(1.4f)

        // Nori-Mantel (Seitenansicht)
        fillPaint.color = NORI_INK
        innerRect.set(cx - 42f * u, cy - 26f * u, cx + 42f * u, cy + 40f * u)
        canvas.drawOval(innerRect, fillPaint)
        strokePaint.color = INK
        strokePaint.strokeWidth = inkW
        canvas.drawOval(innerRect, strokePaint)

        // Nori-Schnittfläche oben
        fillPaint.color = Color.parseColor("#2E343A")
        innerRect.set(cx - 42f * u, cy - 40f * u, cx + 42f * u, cy + 26f * u)
        canvas.drawOval(innerRect, fillPaint)
        canvas.drawOval(innerRect, strokePaint)

        // Reisring (warmes Elfenbein-Beige)
        fillPaint.color = PAPER_LIGHT
        innerRect.set(cx - 32f * u, cy - 31f * u, cx + 32f * u, cy + 18f * u)
        canvas.drawOval(innerRect, fillPaint)
        strokePaint.strokeWidth = inkW * 0.85f
        canvas.drawOval(innerRect, strokePaint)

        // Reiskorn-Punkte als feine Tusche-Textur
        fillPaint.color = BEIGE_SHADOW
        for (angle in 0 until 8) {
            val rad = angle * (Math.PI / 4.0)
            val rx = cx + (cos(rad) * 23f * u).toFloat()
            val ry = (cy - 6.5f * u) + (sin(rad) * 15.5f * u).toFloat()
            canvas.drawCircle(rx, ry, 3.2f * u, fillPaint)
        }

        // Lachs- & Gurkenkern
        fillPaint.color = Color.parseColor("#738C74")
        innerRect.set(cx - 18f * u, cy - 19f * u, cx + 18f * u, cy + 7f * u)
        canvas.drawOval(innerRect, fillPaint)

        fillPaint.color = Color.parseColor("#D47A5E")
        innerRect.set(cx - 15f * u, cy - 17f * u, cx + 13f * u, cy + 4f * u)
        canvas.drawRoundRect(innerRect, 7f * u, 7f * u, fillPaint)
        strokePaint.color = INK
        strokePaint.strokeWidth = inkW * 0.78f
        canvas.drawRoundRect(innerRect, 7f * u, 7f * u, strokePaint)

        // Klare Fettmarmorierungs-Linien
        strokePaint.color = PAPER_LIGHT
        strokePaint.strokeWidth = (2.3f * u).coerceAtLeast(1f)
        canvas.drawLine(cx - 9f * u, cy - 11f * u, cx + 4f * u, cy - 1f * u, strokePaint)
        canvas.drawLine(cx - 2f * u, cy - 13f * u, cx + 9f * u, cy - 5f * u, strokePaint)
    }

    /** 3. Gyoza / Dumpling – Ligne Claire Teigtasche mit markanten Faltenlinien. */
    private fun drawGyoza(canvas: Canvas, cx: Float, cy: Float, s: Float) {
        val u = s / 100f
        val inkW = (3.4f * u).coerceAtLeast(1.4f)

        path.reset()
        path.moveTo(cx - 43f * u, cy + 14f * u)
        path.cubicTo(cx - 41f * u, cy - 27f * u, cx - 18f * u, cy - 37f * u, cx, cy - 35f * u)
        path.cubicTo(cx + 18f * u, cy - 37f * u, cx + 41f * u, cy - 27f * u, cx + 43f * u, cy + 14f * u)
        path.quadTo(cx, cy + 31f * u, cx - 43f * u, cy + 14f * u)
        path.close()

        fillPaint.color = BEIGE
        canvas.drawPath(path, fillPaint)

        // Geröstete Unterseite (Flat Shading)
        canvas.save()
        canvas.clipPath(path)
        fillPaint.color = Color.parseColor("#B07E4A")
        canvas.drawRect(cx - 46f * u, cy + 8f * u, cx + 46f * u, cy + 35f * u, fillPaint)
        fillPaint.color = BEIGE_SHADOW
        canvas.drawRect(cx + 12f * u, cy - 38f * u, cx + 46f * u, cy + 12f * u, fillPaint)
        canvas.restore()

        // Harte Tusche-Kontur
        strokePaint.color = INK
        strokePaint.strokeWidth = inkW
        canvas.drawPath(path, strokePaint)

        // Typische Faltenlinien
        strokePaint.strokeWidth = (2.8f * u).coerceAtLeast(1.2f)
        for (i in -2..2) {
            val fx = cx + i * 12f * u
            val fyTop = cy - 29f * u + (abs(i) * 4.5f * u)
            path.reset()
            path.moveTo(fx, fyTop)
            path.quadTo(fx - 2f * u, fyTop + 12f * u, fx + i * 1.5f * u, fyTop + 21f * u)
            canvas.drawPath(path, strokePaint)
        }
    }

    /** 4. Matcha Bubble Tea – Ligne Claire Becher mit Salbeigrün, dunklen Perlen & Strohhalm. */
    private fun drawMatcha(canvas: Canvas, cx: Float, cy: Float, s: Float) {
        val u = s / 100f
        val inkW = (3.4f * u).coerceAtLeast(1.4f)

        // Dicker Strohhalm mit Tuschekontur
        strokePaint.color = INK
        strokePaint.strokeWidth = (11f * u).coerceAtLeast(3.5f)
        canvas.drawLine(cx + 4f * u, cy + 2f * u, cx + 18f * u, cy - 44f * u, strokePaint)
        strokePaint.color = HIGHLIGHT_GOLD
        strokePaint.strokeWidth = (5.5f * u).coerceAtLeast(2f)
        canvas.drawLine(cx + 4f * u, cy + 2f * u, cx + 18f * u, cy - 44f * u, strokePaint)

        // Becher
        path.reset()
        path.moveTo(cx - 28f * u, cy - 16f * u)
        path.lineTo(cx + 28f * u, cy - 16f * u)
        path.lineTo(cx + 20f * u, cy + 39f * u)
        path.lineTo(cx - 20f * u, cy + 39f * u)
        path.close()
        fillPaint.color = PAPER_LIGHT
        canvas.drawPath(path, fillPaint)

        // Matcha-Füllung (2-Ton Flat Shading)
        canvas.save()
        canvas.clipPath(path)
        fillPaint.color = Color.parseColor("#9EB88E")
        canvas.drawRect(cx - 32f * u, cy - 4f * u, cx + 32f * u, cy + 42f * u, fillPaint)
        fillPaint.color = Color.parseColor("#819C73")
        canvas.drawRect(cx + 8f * u, cy - 4f * u, cx + 32f * u, cy + 42f * u, fillPaint)

        // Milchschaum-Band
        fillPaint.color = PAPER_LIGHT
        canvas.drawRect(cx - 32f * u, cy - 12f * u, cx + 32f * u, cy - 4f * u, fillPaint)
        canvas.restore()

        // Tapioka-Perlen
        fillPaint.color = NORI_INK
        canvas.drawCircle(cx - 10.5f * u, cy + 29f * u, 5.0f * u, fillPaint)
        canvas.drawCircle(cx, cy + 30.5f * u, 5.2f * u, fillPaint)
        canvas.drawCircle(cx + 10.5f * u, cy + 28.5f * u, 4.8f * u, fillPaint)
        canvas.drawCircle(cx - 4.8f * u, cy + 20f * u, 4.6f * u, fillPaint)
        canvas.drawCircle(cx + 5.8f * u, cy + 19.5f * u, 4.6f * u, fillPaint)

        // Deckelrand
        fillPaint.color = BEIGE
        innerRect.set(cx - 32f * u, cy - 21f * u, cx + 32f * u, cy - 12f * u)
        canvas.drawRoundRect(innerRect, 4f * u, 4f * u, fillPaint)
        strokePaint.color = INK
        strokePaint.strokeWidth = inkW * 0.9f
        canvas.drawRoundRect(innerRect, 4f * u, 4f * u, strokePaint)

        // Becher-Kontur
        strokePaint.strokeWidth = inkW
        canvas.drawPath(path, strokePaint)
    }

    /** 5. Onigiri – Ligne Claire Reisdreieck mit scharfem Nori-Streifen & flacher Schattenkante. */
    private fun drawOnigiri(canvas: Canvas, cx: Float, cy: Float, s: Float) {
        val u = s / 100f
        val inkW = (3.4f * u).coerceAtLeast(1.4f)

        path.reset()
        path.moveTo(cx, cy - 39f * u)
        path.cubicTo(cx + 18f * u, cy - 39f * u, cx + 43f * u, cy + 8f * u, cx + 41f * u, cy + 25f * u)
        path.cubicTo(cx + 39f * u, cy + 38f * u, cx + 22f * u, cy + 39f * u, cx, cy + 39f * u)
        path.cubicTo(cx - 22f * u, cy + 39f * u, cx - 39f * u, cy + 38f * u, cx - 41f * u, cy + 25f * u)
        path.cubicTo(cx - 43f * u, cy + 8f * u, cx - 18f * u, cy - 39f * u, cx, cy - 39f * u)
        path.close()

        fillPaint.color = PAPER_LIGHT
        canvas.drawPath(path, fillPaint)

        // Flaches Schattenband rechts + Nori-Streifen
        canvas.save()
        canvas.clipPath(path)
        fillPaint.color = BEIGE_SHADOW
        canvas.drawRect(cx + 10f * u, cy - 42f * u, cx + 45f * u, cy + 42f * u, fillPaint)

        fillPaint.color = NORI_INK
        innerRect.set(cx - 18f * u, cy + 7f * u, cx + 18f * u, cy + 40f * u)
        canvas.drawRoundRect(innerRect, 2f * u, 2f * u, fillPaint)
        canvas.restore()

        // Reiskorn-Texturpunkte
        fillPaint.color = Color.parseColor("#C7BCA5")
        canvas.drawCircle(cx - 11f * u, cy - 8f * u, 2.5f * u, fillPaint)
        canvas.drawCircle(cx - 2f * u, cy - 20f * u, 2.2f * u, fillPaint)
        canvas.drawCircle(cx - 20f * u, cy + 6f * u, 2.4f * u, fillPaint)

        // Harte Tusche-Kontur
        strokePaint.color = INK
        strokePaint.strokeWidth = inkW
        canvas.drawPath(path, strokePaint)
    }

    /**
     * Essstäbchen-Greifer und Serviertablett im Ligne-Claire-Stil.
     */
    fun drawChopstickShooter(
        canvas: Canvas,
        colCenterX: Float,
        shooterY: Float,
        tileSize: Float,
        accentColor: Int,
        heldDishes: List<DishType>,
        isStunned: Boolean,
        animTime: Float
    ) {
        val w = tileSize * 0.88f
        val h = tileSize * 0.56f
        val wobble = if (isStunned) sin(animTime * 48f) * tileSize * 0.08f else 0f
        val cx = colCenterX + wobble

        // Essstäbchen mit dunkler Tuschekontur
        val gripSpread = if (heldDishes.isEmpty()) 0.28f else 0.19f
        strokePaint.color = INK
        strokePaint.strokeWidth = (tileSize * 0.145f).coerceAtLeast(5f)
        canvas.drawLine(cx - w * 0.26f, shooterY + h * 0.42f, cx - w * gripSpread, shooterY - h * 0.72f, strokePaint)
        canvas.drawLine(cx + w * 0.26f, shooterY + h * 0.42f, cx + w * gripSpread, shooterY - h * 0.72f, strokePaint)

        strokePaint.color = if (isStunned) Color.parseColor("#B85A4A") else WOOD_BEIGE
        strokePaint.strokeWidth = (tileSize * 0.075f).coerceAtLeast(2.4f)
        canvas.drawLine(cx - w * 0.26f, shooterY + h * 0.42f, cx - w * gripSpread, shooterY - h * 0.72f, strokePaint)
        canvas.drawLine(cx + w * 0.26f, shooterY + h * 0.42f, cx + w * gripSpread, shooterY - h * 0.72f, strokePaint)

        // Farbband an den Griffenden
        strokePaint.color = if (isStunned) Color.parseColor("#B85A4A") else accentColor
        strokePaint.strokeWidth = (tileSize * 0.085f).coerceAtLeast(2.8f)
        canvas.drawLine(cx - w * 0.26f, shooterY + h * 0.42f, cx - w * 0.23f, shooterY + h * 0.06f, strokePaint)
        canvas.drawLine(cx + w * 0.26f, shooterY + h * 0.42f, cx + w * 0.23f, shooterY + h * 0.06f, strokePaint)

        // Serviertablett mit hartem Comic-Schatten
        val trayW = tileSize * 1.62f
        val trayH = tileSize * 0.60f
        val shadowOff = (tileSize * 0.06f).coerceAtLeast(2.5f)
        rect.set(cx - trayW / 2f, shooterY + h * 0.12f, cx + trayW / 2f, shooterY + h * 0.12f + trayH)

        innerRect.set(rect.left + shadowOff, rect.top + shadowOff, rect.right + shadowOff, rect.bottom + shadowOff)
        fillPaint.color = INK
        canvas.drawRoundRect(innerRect, tileSize * 0.14f, tileSize * 0.14f, fillPaint)

        fillPaint.color = Color.parseColor("#2A2F35")
        canvas.drawRoundRect(rect, tileSize * 0.14f, tileSize * 0.14f, fillPaint)
        strokePaint.color = if (isStunned) Color.parseColor("#B85A4A") else accentColor
        strokePaint.strokeWidth = (tileSize * 0.052f).coerceAtLeast(2f)
        canvas.drawRoundRect(rect, tileSize * 0.14f, tileSize * 0.14f, strokePaint)
        strokePaint.color = INK
        strokePaint.strokeWidth = 2f
        canvas.drawRoundRect(rect, tileSize * 0.14f, tileSize * 0.14f, strokePaint)

        // 3 kleine Slots für die laufende Kette (1/3, 2/3, 3/3)
        val slotSize = trayH * 0.74f
        val slotGap = trayW * 0.05f
        val totalSlotsW = slotSize * 3 + slotGap * 2
        val startX = cx - totalSlotsW / 2f
        val slotY = rect.centerY() - slotSize / 2f

        for (i in 0 until 3) {
            val sx = startX + i * (slotSize + slotGap)
            if (i < heldDishes.size) {
                drawDishTile(
                    canvas = canvas,
                    dish = heldDishes[i],
                    left = sx,
                    top = slotY,
                    size = slotSize,
                    isHighlighted = true,
                    animTime = animTime
                )
            } else {
                innerRect.set(sx + 2f, slotY + 2f, sx + slotSize - 2f, slotY + slotSize - 2f)
                fillPaint.color = Color.parseColor("#1D2024")
                canvas.drawRoundRect(innerRect, slotSize * 0.15f, slotSize * 0.15f, fillPaint)
                strokePaint.color = BEIGE_SHADOW
                strokePaint.strokeWidth = 1.6f
                canvas.drawRoundRect(innerRect, slotSize * 0.15f, slotSize * 0.15f, strokePaint)
            }
        }
    }
}
