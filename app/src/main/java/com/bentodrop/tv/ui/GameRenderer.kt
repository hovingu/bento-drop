package com.bentodrop.tv.ui

import android.content.res.Resources
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.DashPathEffect
import android.graphics.Paint
import android.graphics.Path
import android.graphics.Rect
import android.graphics.RectF
import android.graphics.Typeface
import com.bentodrop.tv.R
import com.bentodrop.tv.core.GameEngine
import com.bentodrop.tv.model.CharacterId
import com.bentodrop.tv.model.DishType
import com.bentodrop.tv.model.GameMode
import com.bentodrop.tv.model.GamePhase
import com.bentodrop.tv.model.PlayerBoard
import com.bentodrop.tv.model.SlotKind
import com.bentodrop.tv.model.WinnerHandicap
import kotlin.math.cos
import kotlin.math.min
import kotlin.math.sin

/**
 * 10-Foot-TV-Renderer im Ligne-Claire- / Moebius-Stil mit den hochgeladenen
 * Charakter-Porträts und der Dorflandschaft (bg_theme.jpg) als Hintergrund.
 */
class GameRenderer(private val resources: Resources) {

    private companion object {
        val CHARCOAL_BG = Color.parseColor("#1F2226")
        val PANEL_BG = Color.parseColor("#2A2F35")
        val PANEL_DARK = Color.parseColor("#23272C")
        val INK = Color.parseColor("#15171A")
        val LINE_SUBTLE = Color.parseColor("#32383F")
        val BEIGE = Color.parseColor("#EDE2CC")
        val BEIGE_MUTED = Color.parseColor("#C9BFA9")
        val DUSTY_BLUE = Color.parseColor("#5B7E91")
        val DUSTY_BLUE_LIGHT = Color.parseColor("#7FA0B2")
        val TERRACOTTA = Color.parseColor("#B85A4A")
        val OCHRE = Color.parseColor("#C9A45C")
        val SAGE = Color.parseColor("#6E8C73")
    }

    private var cachedBgWidth = 0
    private var cachedBgHeight = 0
    private var rawBgBitmap: Bitmap? = null
    private var scaledBgBitmap: Bitmap? = null
    private val characterBitmaps = HashMap<CharacterId, Bitmap>()

    private val rect = RectF()
    private val rect2 = RectF()
    private val srcRect = Rect()
    private val clipPath = Path()

    private val fillPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.FILL }
    private val bitmapPaint = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG)
    private val strokePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
        strokeCap = Paint.Cap.ROUND
        strokeJoin = Paint.Join.ROUND
    }
    private val dangerDashPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
        strokeCap = Paint.Cap.ROUND
        color = TERRACOTTA
        pathEffect = DashPathEffect(floatArrayOf(16f, 10f), 0f)
    }

    private val textPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)
        textAlign = Paint.Align.CENTER
    }
    private val subTextPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.NORMAL)
        textAlign = Paint.Align.CENTER
    }

    init {
        try {
            rawBgBitmap = BitmapFactory.decodeResource(resources, R.drawable.bg_theme)
        } catch (_: Throwable) {
            rawBgBitmap = null
        }
        for (c in CharacterId.ALL) {
            try {
                BitmapFactory.decodeResource(resources, c.drawableRes)?.let {
                    characterBitmaps[c] = it
                }
            } catch (_: Throwable) {
                // Fallback falls Ressourcen fehlen
            }
        }
    }

    fun render(canvas: Canvas, width: Int, height: Int, engine: GameEngine) {
        if (width <= 0 || height <= 0) return

        val isGameplay = engine.phase == GamePhase.COUNTDOWN ||
            engine.phase == GamePhase.PLAYING ||
            engine.phase == GamePhase.PAUSED ||
            engine.phase == GamePhase.ROUND_OVER ||
            engine.phase == GamePhase.MATCH_OVER

        drawBackground(canvas, width, height, dimAmount = if (isGameplay) 150 else 88)

        when (engine.phase) {
            GamePhase.TITLE -> drawTitleScreen(canvas, width.toFloat(), height.toFloat(), engine)
            GamePhase.LOBBY -> drawLobbyScreen(canvas, width.toFloat(), height.toFloat(), engine)
            else -> {
                drawGameplay(canvas, width.toFloat(), height.toFloat(), engine)
                when (engine.phase) {
                    GamePhase.COUNTDOWN -> drawCountdownOverlay(canvas, width.toFloat(), height.toFloat(), engine)
                    GamePhase.PAUSED -> drawPauseOverlay(canvas, width.toFloat(), height.toFloat(), engine)
                    GamePhase.ROUND_OVER -> drawRoundOverOverlay(canvas, width.toFloat(), height.toFloat(), engine)
                    GamePhase.MATCH_OVER -> drawMatchOverOverlay(canvas, width.toFloat(), height.toFloat(), engine)
                    else -> Unit
                }
            }
        }
    }

    private fun drawBackground(canvas: Canvas, w: Int, h: Int, dimAmount: Int) {
        val raw = rawBgBitmap
        if (raw != null) {
            if (scaledBgBitmap == null || cachedBgWidth != w || cachedBgHeight != h) {
                cachedBgWidth = w
                cachedBgHeight = h
                scaledBgBitmap?.recycle()
                scaledBgBitmap = scaleCenterCrop(raw, w, h)
            }
            scaledBgBitmap?.let { canvas.drawBitmap(it, 0f, 0f, bitmapPaint) }
        } else {
            canvas.drawColor(CHARCOAL_BG)
        }

        // Dezenter dunkler Anthrazit-Schleier für perfekten 10-Foot-Kontrast
        fillPaint.color = Color.argb(dimAmount, 28, 31, 35)
        canvas.drawRect(0f, 0f, w.toFloat(), h.toFloat(), fillPaint)

        // Feiner Ligne-Claire-Außenrahmen
        strokePaint.color = INK
        strokePaint.strokeWidth = 6f
        canvas.drawRect(3f, 3f, w - 3f, h - 3f, strokePaint)
    }

    private fun scaleCenterCrop(src: Bitmap, targetW: Int, targetH: Int): Bitmap {
        val scale = maxOf(targetW.toFloat() / src.width, targetH.toFloat() / src.height)
        val scaledW = (src.width * scale).toInt().coerceAtLeast(targetW)
        val scaledH = (src.height * scale).toInt().coerceAtLeast(targetH)
        val scaled = Bitmap.createScaledBitmap(src, scaledW, scaledH, true)
        val x = ((scaledW - targetW) / 2).coerceAtLeast(0)
        val y = ((scaledH - targetH) / 2).coerceAtLeast(0)
        val cropped = Bitmap.createBitmap(scaled, x, y, targetW, targetH)
        if (cropped !== scaled) scaled.recycle()
        return cropped
    }

    /** Zeichnet ein Charakter-Porträt sauber eingepasst (Full-Body oder Gesichts-Crop). */
    private fun drawCharacterPortrait(
        canvas: Canvas,
        character: CharacterId,
        dest: RectF,
        cornerRadius: Float,
        faceCrop: Boolean = false,
        dimmed: Boolean = false
    ) {
        val bmp = characterBitmaps[character]
        canvas.save()
        clipPath.reset()
        clipPath.addRoundRect(dest, cornerRadius, cornerRadius, Path.Direction.CW)
        canvas.clipPath(clipPath)

        fillPaint.color = Color.parseColor("#2E3339")
        canvas.drawRect(dest, fillPaint)

        if (bmp != null) {
            if (faceCrop) {
                // Oberer Porträt-Ausschnitt (Gesicht & Schultern)
                val cropW = (bmp.width * 0.62f).toInt()
                val cropH = cropW
                val left = ((bmp.width - cropW) / 2).coerceAtLeast(0)
                val top = (bmp.height * 0.05f).toInt().coerceAtLeast(0)
                srcRect.set(left, top, (left + cropW).coerceAtMost(bmp.width), (top + cropH).coerceAtMost(bmp.height))
                canvas.drawBitmap(bmp, srcRect, dest, bitmapPaint)
            } else {
                // Ganzkörper-Ansicht zentriert mit korrektem Seitenverhältnis
                val srcRatio = bmp.width.toFloat() / bmp.height.toFloat()
                val dstRatio = dest.width() / dest.height()
                val drawRect = RectF(dest)
                if (srcRatio > dstRatio) {
                    val dh = dest.width() / srcRatio
                    drawRect.top = dest.top + (dest.height() - dh) / 2f
                    drawRect.bottom = drawRect.top + dh
                } else {
                    val dw = dest.height() * srcRatio
                    drawRect.left = dest.left + (dest.width() - dw) / 2f
                    drawRect.right = drawRect.left + dw
                }
                canvas.drawBitmap(bmp, null, drawRect, bitmapPaint)
            }
        }

        if (dimmed) {
            fillPaint.color = Color.argb(145, 28, 31, 35)
            canvas.drawRect(dest, fillPaint)
        }
        canvas.restore()

        strokePaint.color = INK
        strokePaint.strokeWidth = 2.4f
        canvas.drawRoundRect(dest, cornerRadius, cornerRadius, strokePaint)
    }

    /** Klassisches Ligne-Claire-Comic-Panel mit hartem Tusche-Schlagschatten. */
    private fun drawComicPanel(
        canvas: Canvas,
        r: RectF,
        corner: Float,
        fillColor: Int,
        outlineColor: Int = BEIGE_MUTED,
        shadowOff: Float = 6f,
        strokeWidth: Float = 3f
    ) {
        rect2.set(r.left + shadowOff, r.top + shadowOff, r.right + shadowOff, r.bottom + shadowOff)
        fillPaint.color = INK
        canvas.drawRoundRect(rect2, corner, corner, fillPaint)

        fillPaint.color = fillColor
        canvas.drawRoundRect(r, corner, corner, fillPaint)

        strokePaint.color = outlineColor
        strokePaint.strokeWidth = strokeWidth
        canvas.drawRoundRect(r, corner, corner, strokePaint)

        strokePaint.color = INK
        strokePaint.strokeWidth = 2f
        canvas.drawRoundRect(r, corner, corner, strokePaint)
    }

    private fun drawTitleScreen(canvas: Canvas, w: Float, h: Float, engine: GameEngine) {
        val pulse = 0.5f + 0.5f * sin(engine.animTime * 4f)

        // Titel-Plakette
        rect.set(w * 0.16f, h * 0.085f, w * 0.84f, h * 0.305f)
        drawComicPanel(canvas, rect, h * 0.025f, Color.argb(238, 42, 47, 53), BEIGE_MUTED, shadowOff = 8f, strokeWidth = 3.5f)
        fillPaint.color = DUSTY_BLUE
        canvas.drawRect(rect.left + 8f, rect.top + 8f, rect.right - 8f, rect.top + h * 0.024f, fillPaint)

        textPaint.color = BEIGE
        textPaint.textSize = h * 0.098f
        canvas.drawText("BENTO DROP TV", w * 0.5f, h * 0.215f, textPaint)

        subTextPaint.color = OCHRE
        subTextPaint.textSize = h * 0.028f
        canvas.drawText("4-SPIELER COUCH-PUZZLE  ·  ONIGIRI-TAL EDITION", w * 0.5f, h * 0.272f, subTextPaint)

        // Alle 9 Charaktere als schicke Sammel-Karten-Reihe
        val chars = CharacterId.ALL
        val cardGap = w * 0.009f
        val marginX = w * 0.030f
        val cardW = (w - marginX * 2f - cardGap * (chars.size - 1)) / chars.size
        val cardH = minOf(h * 0.38f, cardW * 1.62f)
        val cardTop = h * 0.355f + (h * 0.38f - cardH) / 2f

        chars.forEachIndexed { idx, ch ->
            val bob = sin(engine.animTime * 2.2f + idx * 0.7f) * (h * 0.006f)
            val cx = marginX + idx * (cardW + cardGap)
            rect.set(cx, cardTop + bob, cx + cardW, cardTop + bob + cardH)
            drawComicPanel(canvas, rect, 12f, Color.argb(235, 38, 42, 47), ch.accentColor, shadowOff = 5f, strokeWidth = 3f)

            val imgRect = RectF(cx + 6f, cardTop + bob + 6f, cx + cardW - 6f, cardTop + bob + cardH - h * 0.060f)
            drawCharacterPortrait(canvas, ch, imgRect, 8f, faceCrop = false)

            textPaint.color = BEIGE
            textPaint.textSize = (cardW * 0.090f).coerceIn(11f, 17f)
            canvas.drawText(ch.displayName, rect.centerX(), rect.bottom - h * 0.020f, textPaint)
        }

        // Start-Button
        val btnW = w * 0.42f
        val btnH = h * 0.105f
        rect.set((w - btnW) / 2f, h * 0.79f, (w + btnW) / 2f, h * 0.79f + btnH)
        drawComicPanel(
            canvas, rect, btnH * 0.22f, TERRACOTTA,
            outlineColor = if (pulse > 0.35f) BEIGE else OCHRE,
            shadowOff = 7f,
            strokeWidth = 4f
        )
        textPaint.color = BEIGE
        textPaint.textSize = h * 0.040f
        canvas.drawText("A / START  ·  IN DIE LOBBY", w * 0.5f, rect.centerY() + h * 0.014f, textPaint)

        subTextPaint.color = BEIGE
        subTextPaint.textSize = h * 0.023f
        canvas.drawText("Xbox · PlayStation · 8BitDo · Fire TV Gamepad & Fernbedienung", w * 0.5f, h * 0.945f, subTextPaint)
    }

    private fun drawLobbyScreen(canvas: Canvas, w: Float, h: Float, engine: GameEngine) {
        textPaint.color = BEIGE
        textPaint.textSize = h * 0.056f
        canvas.drawText("CHARAKTERWAHL & LOBBY", w * 0.5f, h * 0.082f, textPaint)

        // Spielmodus-Plakette
        val modeBoxW = w * 0.66f
        val modeBoxH = h * 0.115f
        rect.set((w - modeBoxW) / 2f, h * 0.108f, (w + modeBoxW) / 2f, h * 0.108f + modeBoxH)
        drawComicPanel(canvas, rect, h * 0.018f, Color.argb(238, 42, 47, 53), OCHRE, shadowOff = 6f, strokeWidth = 3f)

        textPaint.color = OCHRE
        textPaint.textSize = h * 0.039f
        val goalLabel = if (engine.selectedMode == GameMode.RACE || engine.selectedMode == GameMode.BATTLE) {
            "   ·   ZIEL: ${engine.winsNeeded} SIEGE"
        } else {
            "   ·   LEVEL ${engine.soloLevel}"
        }
        canvas.drawText("${engine.selectedMode.title}$goalLabel", w * 0.5f, rect.top + modeBoxH * 0.48f, textPaint)

        subTextPaint.color = BEIGE
        subTextPaint.textSize = h * 0.023f
        val subHint = if (engine.selectedMode == GameMode.SOLO_PUZZLE) {
            "Y = Modus wechseln   ·   ▲/▼ = Level"
        } else {
            "Y = Modus wechseln   ·   ▲/▼ = 5 / 7 / 9 Siege"
        }
        canvas.drawText(subHint, w * 0.5f, rect.top + modeBoxH * 0.84f, subTextPaint)

        // 4 Spieler-Slots mit wählbaren Ganzkörper-Porträts
        val marginX = w * 0.042f
        val slotGap = w * 0.022f
        val slotW = (w - marginX * 2f - slotGap * 3f) / 4f
        val slotTop = h * 0.258f
        val slotH = h * 0.485f

        for (i in 0 until 4) {
            val slot = engine.slots[i]
            val sx = marginX + i * (slotW + slotGap)
            rect.set(sx, slotTop, sx + slotW, slotTop + slotH)

            val isActive = slot.isActive
            drawComicPanel(
                canvas, rect, h * 0.02f,
                fillColor = if (isActive) Color.argb(240, 42, 47, 53) else Color.argb(200, 32, 36, 40),
                outlineColor = if (isActive) slot.accentColor else LINE_SUBTLE,
                shadowOff = 6f,
                strokeWidth = if (isActive) 4.5f else 2.5f
            )

            // Header-Pille P1..P4 + Rolle
            val pill = RectF(sx + 10f, slotTop + 10f, sx + slotW - 10f, slotTop + slotH * 0.125f)
            fillPaint.color = if (isActive) slot.accentColor else Color.parseColor("#383E45")
            canvas.drawRoundRect(pill, 10f, 10f, fillPaint)
            strokePaint.color = INK
            strokePaint.strokeWidth = 2.2f
            canvas.drawRoundRect(pill, 10f, 10f, strokePaint)

            textPaint.color = BEIGE
            textPaint.textSize = (pill.height() * 0.56f).coerceAtLeast(15f)
            canvas.drawText("${slot.label}  ·  ${slot.roleText()}", pill.centerX(), pill.centerY() + textPaint.textSize * 0.34f, textPaint)

            // Charakter-Porträt
            val portraitRect = RectF(
                sx + slotW * 0.10f,
                slotTop + slotH * 0.155f,
                sx + slotW * 0.90f,
                slotTop + slotH * 0.74f
            )
            drawCharacterPortrait(canvas, slot.character, portraitRect, 10f, faceCrop = false, dimmed = !isActive)

            // Pfeile für Charakterwahl bei aktiven menschlichen Spielern
            if (slot.isHuman) {
                textPaint.color = OCHRE
                textPaint.textSize = h * 0.036f
                canvas.drawText("◀", sx + slotW * 0.06f, portraitRect.centerY() + 10f, textPaint)
                canvas.drawText("▶", sx + slotW * 0.94f, portraitRect.centerY() + 10f, textPaint)
            }

            // Charakter-Name (Titel)
            textPaint.color = if (isActive) BEIGE else Color.parseColor("#8D959E")
            textPaint.textSize = (slotW * 0.085f).coerceIn(15f, 24f)
            canvas.drawText(slot.character.displayName, rect.centerX(), slotTop + slotH * 0.855f, textPaint)

            subTextPaint.color = BEIGE_MUTED
            subTextPaint.textSize = h * 0.020f
            val hint = when (slot.kind) {
                SlotKind.EMPTY -> "Drücke A zum Beitreten"
                SlotKind.HUMAN -> "◀/▶ Figur  ·  B Verlassen"
                SlotKind.BOT_EASY, SlotKind.BOT_MEDIUM -> "X = Bot wechseln"
            }
            canvas.drawText(hint, rect.centerX(), slotTop + slotH * 0.94f, subTextPaint)
        }

        // Start-Button
        val canStart = engine.canStartMatch()
        val pulse = 0.5f + 0.5f * sin(engine.animTime * 4.5f)
        val btnW = w * 0.52f
        val btnH = h * 0.090f
        rect.set((w - btnW) / 2f, h * 0.785f, (w + btnW) / 2f, h * 0.785f + btnH)
        drawComicPanel(
            canvas, rect, btnH * 0.22f,
            fillColor = if (canStart) SAGE else PANEL_DARK,
            outlineColor = if (canStart && pulse > 0.35f) BEIGE else BEIGE_MUTED,
            shadowOff = 6f,
            strokeWidth = 3.5f
        )

        textPaint.color = BEIGE
        textPaint.textSize = h * 0.034f
        val startMsg = if (canStart) {
            "START  ·  SPIEL BEGINNEN (${engine.activeSlotCount()} SPIELER)"
        } else {
            "MIND. ${engine.selectedMode.minPlayers} SPIELER ODER BOT NÖTIG"
        }
        canvas.drawText(startMsg, w * 0.5f, rect.centerY() + h * 0.012f, textPaint)

        subTextPaint.color = BEIGE
        subTextPaint.textSize = h * 0.022f
        canvas.drawText(
            "A: Beitreten   ·   ◀/▶ oder L1/R1: Charakter   ·   X: KI-Bot   ·   Y: Modus   ·   ▲/▼: Siege (min. 5)",
            w * 0.5f,
            h * 0.938f,
            subTextPaint
        )
    }

    private fun drawGameplay(canvas: Canvas, w: Float, h: Float, engine: GameEngine) {
        val boards = engine.activeBoards
        if (boards.isEmpty()) return

        val topBarH = h * 0.086f
        fillPaint.color = Color.argb(238, 35, 39, 44)
        canvas.drawRect(0f, 0f, w, topBarH, fillPaint)
        strokePaint.color = BEIGE_MUTED
        strokePaint.strokeWidth = 2.5f
        canvas.drawLine(0f, topBarH - 2f, w, topBarH - 2f, strokePaint)
        strokePaint.color = INK
        strokePaint.strokeWidth = 2.5f
        canvas.drawLine(0f, topBarH + 1f, w, topBarH + 1f, strokePaint)

        textPaint.color = OCHRE
        textPaint.textSize = h * 0.033f
        val headerLeft = when (engine.selectedMode) {
            GameMode.RACE -> "RENNEN  ·  RUNDE ${engine.roundNumber}  ·  ZIEL: ${engine.winsNeeded} SIEGE"
            GameMode.BATTLE -> "KAMPF  ·  RUNDE ${engine.roundNumber}  ·  ZIEL: ${engine.winsNeeded} SIEGE"
            GameMode.SOLO_PUZZLE -> "SOLO-PUZZLE  ·  LEVEL ${engine.soloLevel}"
        }
        canvas.drawText(headerLeft, w * 0.5f, topBarH * 0.63f, textPaint)

        subTextPaint.color = BEIGE_MUTED
        subTextPaint.textSize = h * 0.022f
        val hintText = if (engine.selectedMode != GameMode.BATTLE) {
            "Y/SELECT: Board-Reset  ·  START: Pause"
        } else {
            "START: Pause"
        }
        subTextPaint.textAlign = Paint.Align.RIGHT
        canvas.drawText(hintText, w - w * 0.03f, topBarH * 0.62f, subTextPaint)
        subTextPaint.textAlign = Paint.Align.CENTER

        val n = boards.size
        val outerPadX = when (n) {
            1 -> w * 0.25f
            2 -> w * 0.09f
            3 -> w * 0.04f
            else -> w * 0.022f
        }
        val boardGap = when (n) {
            1 -> 0f
            2 -> w * 0.055f
            3 -> w * 0.032f
            else -> w * 0.020f
        }

        val availW = w - outerPadX * 2f - boardGap * (n - 1)
        val regionW = availW / n
        val regionTop = topBarH + h * 0.022f
        val regionH = h - regionTop - h * 0.026f

        boards.forEachIndexed { idx, board ->
            val rx = outerPadX + idx * (regionW + boardGap)
            drawSingleBoard(canvas, rx, regionTop, regionW, regionH, board, engine)
        }
    }

    private fun drawSingleBoard(
        canvas: Canvas,
        rx: Float,
        ry: Float,
        rw: Float,
        rh: Float,
        board: PlayerBoard,
        engine: GameEngine
    ) {
        val shakeX = board.shakeOffsetX * (rw * 0.035f)
        val shakeY = board.shakeOffsetY * (rh * 0.020f)

        canvas.save()
        canvas.translate(shakeX, shakeY)

        rect.set(rx, ry, rx + rw, ry + rh)
        drawComicPanel(
            canvas, rect, 14f, Color.argb(236, 42, 47, 53),
            outlineColor = when {
                board.eliminated || board.isStunned -> TERRACOTTA
                board.finished -> OCHRE
                else -> board.slot.accentColor
            },
            shadowOff = 6f,
            strokeWidth = if (board.isStunned || board.finished) 4.5f else 3f
        )

        // Spieler-Header mit Porträt-Avatar & Charaktername
        val headerH = rh * 0.115f
        val hdrRect = RectF(rx + 6f, ry + 6f, rx + rw - 6f, ry + headerH)
        fillPaint.color = PANEL_DARK
        canvas.drawRoundRect(hdrRect, 10f, 10f, fillPaint)
        strokePaint.color = INK
        strokePaint.strokeWidth = 2f
        canvas.drawRoundRect(hdrRect, 10f, 10f, strokePaint)

        // Mini-Avatar links
        val avSize = (headerH - 18f).coerceAtLeast(30f)
        val avRect = RectF(rx + 12f, ry + 10f, rx + 12f + avSize, ry + 10f + avSize)
        drawCharacterPortrait(canvas, board.slot.character, avRect, 8f, faceCrop = true, dimmed = board.eliminated)

        // Name + Wins
        textPaint.textAlign = Paint.Align.LEFT
        textPaint.color = BEIGE
        textPaint.textSize = (headerH * 0.28f).coerceIn(12f, 20f)
        canvas.drawText(board.slot.character.displayName, avRect.right + 10f, ry + headerH * 0.42f, textPaint)

        if (engine.selectedMode != GameMode.SOLO_PUZZLE) {
            val pipStartX = avRect.right + 10f
            val pipY = ry + headerH * 0.73f
            val availPipW = (rw - (avRect.right - rx + 10f) - (rw * 0.24f).coerceAtLeast(62f)).coerceAtLeast(48f)
            val total = engine.winsNeeded.coerceAtLeast(1)
            val pipStep = min((headerH * 0.22f).coerceAtLeast(11f), availPipW / (total + 1.8f))
            val pipR = (pipStep * 0.39f).coerceIn(4.5f, (headerH * 0.105f).coerceAtLeast(5f))
            for (i in 0 until total) {
                val px = pipStartX + pipR + i * pipStep
                val won = i < board.slot.roundWins
                fillPaint.color = if (won) OCHRE else Color.parseColor("#1D2024")
                canvas.drawCircle(px, pipY, pipR, fillPaint)
                strokePaint.color = if (won) INK else BEIGE_MUTED
                strokePaint.strokeWidth = 1.6f
                canvas.drawCircle(px, pipY, pipR, strokePaint)
                if (won) {
                    fillPaint.color = Color.parseColor("#FFF59D")
                    canvas.drawCircle(px - pipR * 0.26f, pipY - pipR * 0.26f, pipR * 0.28f, fillPaint)
                }
            }
            textPaint.textAlign = Paint.Align.LEFT
            textPaint.color = OCHRE
            textPaint.textSize = (headerH * 0.23f).coerceIn(11f, 16f)
            canvas.drawText("${board.slot.roundWins}/$total", pipStartX + total * pipStep + 6f, pipY + textPaint.textSize * 0.34f, textPaint)
        } else {
            subTextPaint.textAlign = Paint.Align.LEFT
            subTextPaint.color = BEIGE_MUTED
            subTextPaint.textSize = (headerH * 0.24f).coerceIn(11f, 17f)
            canvas.drawText("${board.slot.label} · LEVEL ${engine.soloLevel}", avRect.right + 10f, ry + headerH * 0.78f, subTextPaint)
            subTextPaint.textAlign = Paint.Align.CENTER
        }

        // Rest / Punkte rechts
        textPaint.color = BEIGE
        textPaint.textSize = (headerH * 0.30f).coerceIn(12f, 20f)
        val infoRight = if (engine.selectedMode == GameMode.BATTLE) {
            "${board.score} PKT"
        } else {
            "${board.totalTiles + board.heldChain.size} REST"
        }
        textPaint.textAlign = Paint.Align.RIGHT
        canvas.drawText(infoRight, rx + rw - 14f, ry + headerH * 0.50f, textPaint)
        textPaint.textAlign = Paint.Align.CENTER

        // Spielfeld-Geometrie
        val innerPadX = rw * 0.05f
        val playTop = ry + headerH + rh * 0.02f
        val shooterAreaH = rh * 0.17f
        val playBottom = ry + rh - shooterAreaH
        val playW = rw - innerPadX * 2f
        val playH = playBottom - playTop

        val maxVisibleRows = PlayerBoard.DANGER_ROWS + 0.35f
        val tileSize = min(playW / PlayerBoard.COLUMNS, playH / maxVisibleRows)
        val gridW = tileSize * PlayerBoard.COLUMNS
        val gridLeft = rx + (rw - gridW) / 2f

        for (c in 0 until PlayerBoard.COLUMNS) {
            val colLeft = gridLeft + c * tileSize
            val isCursor = (c == board.cursorColumn) && !board.eliminated
            fillPaint.color = if (isCursor) {
                Color.argb(46, Color.red(DUSTY_BLUE_LIGHT), Color.green(DUSTY_BLUE_LIGHT), Color.blue(DUSTY_BLUE_LIGHT))
            } else if (c % 2 == 0) {
                Color.argb(20, 237, 226, 204)
            } else {
                Color.argb(18, 21, 23, 26)
            }
            canvas.drawRect(colLeft + 1f, playTop, colLeft + tileSize - 1f, playBottom, fillPaint)
        }

        canvas.save()
        canvas.clipRect(gridLeft - 6f, playTop - 4f, gridLeft + gridW + 6f, playBottom + 10f)

        val pushOffsetPx = if (engine.selectedMode == GameMode.BATTLE) board.pushRowOffset * tileSize * 0.25f else 0f
        val currentTarget = board.targetDish

        for (c in 0 until PlayerBoard.COLUMNS) {
            val colList = board.columns[c]
            val colLeft = gridLeft + c * tileSize
            for (r in colList.indices) {
                val dish = colList[r]
                val ty = playTop + r * tileSize + pushOffsetPx
                val isBottom = (r == colList.lastIndex)
                val isCursorCol = (c == board.cursorColumn)
                val matchesTarget = currentTarget != null && dish == currentTarget && isBottom
                val dimmed = currentTarget != null && isBottom && dish != currentTarget

                DishRenderer.drawDishTile(
                    canvas = canvas,
                    dish = dish,
                    left = colLeft,
                    top = ty,
                    size = tileSize,
                    isHighlighted = isBottom && isCursorCol && currentTarget == null,
                    isDimmed = dimmed,
                    isTargetMatch = matchesTarget,
                    animTime = engine.animTime
                )
            }
        }

        if (board.handicap == WinnerHandicap.STEAM_FOG && !board.eliminated && !board.finished) {
            val streak = board.handicapStreak.coerceAtLeast(1)
            fillPaint.color = Color.argb(WinnerHandicap.fogOverlayAlpha(streak), 237, 226, 204)
            for (c in 0 until PlayerBoard.COLUMNS) {
                val colList = board.columns[c]
                if (colList.size <= 1) continue
                val colLeft = gridLeft + c * tileSize
                val fogH = (colList.size - 1) * tileSize
                canvas.drawRect(colLeft + 2f, playTop + pushOffsetPx, colLeft + tileSize - 2f, playTop + pushOffsetPx + fogH, fillPaint)
            }
            fillPaint.color = Color.argb(WinnerHandicap.fogPuffAlpha(streak), 237, 226, 204)
            val puffCount = WinnerHandicap.fogPuffCount(streak)
            val puffScale = 0.48f + (WinnerHandicap.tierFor(streak) - 1) * 0.08f
            for (i in 0 until puffCount) {
                val fx = gridLeft + ((i / puffCount.toFloat()) * 0.88f + 0.06f + sin(engine.animTime * 0.9f + i * 1.4f) * 0.06f) * gridW
                val fy = playTop + tileSize * (0.75f + (i % 3) * 1.15f) + cos(engine.animTime * 1.1f + i) * tileSize * 0.22f
                canvas.drawCircle(fx, fy, tileSize * (puffScale + (i % 2) * 0.16f), fillPaint)
            }
        }

        board.handicap?.let { h ->
            if (!board.eliminated && !board.finished) {
                val tagText = h.labelFor(engine.selectedMode, board.handicapStreak.coerceAtLeast(1))
                val tagTextSize = (headerH * 0.19f).coerceIn(10f, 14f)
                textPaint.textSize = tagTextSize
                textPaint.textAlign = Paint.Align.CENTER
                val tagW = (textPaint.measureText(tagText) + 18f).coerceAtMost(rw * 0.56f)
                val tagH = (tagTextSize + 8f).coerceAtLeast(16f)
                val tagX = rx + rw - tagW - 10f
                val tagY = ry + headerH + 4f
                val tagRect = RectF(tagX, tagY, tagX + tagW, tagY + tagH)
                fillPaint.color = TERRACOTTA
                canvas.drawRoundRect(tagRect, tagH / 2f, tagH / 2f, fillPaint)
                strokePaint.color = INK
                strokePaint.strokeWidth = 1.6f
                canvas.drawRoundRect(tagRect, tagH / 2f, tagH / 2f, strokePaint)
                textPaint.color = BEIGE
                canvas.drawText(tagText, tagRect.centerX(), tagRect.centerY() + tagTextSize * 0.34f, textPaint)
            }
        }

        for (shot in board.shotEffects) {
            val sx = gridLeft + shot.column * tileSize + tileSize * 0.12f
            val yRatio = shot.fromYRatio + (shot.toYRatio - shot.fromYRatio) * shot.progress
            val sy = playTop + yRatio * playH
            DishRenderer.drawDishTile(
                canvas = canvas,
                dish = shot.dish,
                left = sx,
                top = sy,
                size = tileSize * 0.76f,
                isHighlighted = true,
                animTime = engine.animTime
            )
        }

        val dangerY = playTop + (PlayerBoard.DANGER_ROWS - 1) * tileSize + tileSize * 0.96f
        if (engine.selectedMode == GameMode.BATTLE) {
            dangerDashPaint.color = TERRACOTTA
            dangerDashPaint.strokeWidth = 3.5f
            canvas.drawLine(gridLeft, dangerY, gridLeft + gridW, dangerY, dangerDashPaint)
        }

        for (p in board.particles) {
            val px = gridLeft + p.x * gridW
            val py = playTop + p.y * playH
            val pr = (p.size * tileSize).coerceAtLeast(2f)
            fillPaint.color = Color.argb(
                (p.alpha * 255).toInt().coerceIn(0, 255),
                Color.red(p.color),
                Color.green(p.color),
                Color.blue(p.color)
            )
            val rad = if (p.isSteam) pr * (1.5f - p.alpha * 0.5f) else pr
            canvas.drawCircle(px, py, rad, fillPaint)
            if (!p.isSteam && p.alpha > 0.35f) {
                strokePaint.color = Color.argb((p.alpha * 190).toInt(), 21, 23, 26)
                strokePaint.strokeWidth = 1.4f
                canvas.drawCircle(px, py, rad, strokePaint)
            }
        }

        for (ft in board.floatingTexts) {
            val fx = gridLeft + ft.x * gridW
            val fy = playTop + ft.y * playH
            textPaint.textSize = (tileSize * 0.42f * ft.scale).coerceAtLeast(15f)
            textPaint.color = Color.argb((ft.alpha * 220).toInt().coerceIn(0, 255), 21, 23, 26)
            canvas.drawText(ft.text, fx + 2f, fy + 2f, textPaint)
            textPaint.color = Color.argb(
                (ft.alpha * 255).toInt().coerceIn(0, 255),
                Color.red(ft.color),
                Color.green(ft.color),
                Color.blue(ft.color)
            )
            canvas.drawText(ft.text, fx, fy, textPaint)
        }

        canvas.restore()

        if (engine.selectedMode == GameMode.BATTLE) {
            val barW = (rw * 0.025f).coerceAtLeast(6f)
            val barLeft = rx + 6f
            val bgBar = RectF(barLeft, playTop, barLeft + barW, playBottom)
            fillPaint.color = PANEL_DARK
            canvas.drawRoundRect(bgBar, barW / 2f, barW / 2f, fillPaint)
            strokePaint.color = INK
            strokePaint.strokeWidth = 1.5f
            canvas.drawRoundRect(bgBar, barW / 2f, barW / 2f, strokePaint)

            val fillRatio = board.penaltyProgress.coerceIn(0f, 1f)
            if (fillRatio > 0f) {
                val fillTop = playBottom - (playBottom - playTop) * fillRatio
                fillPaint.color = if (fillRatio > 0.72f) TERRACOTTA else OCHRE
                val fBar = RectF(barLeft, fillTop, barLeft + barW, playBottom)
                canvas.drawRoundRect(fBar, barW / 2f, barW / 2f, fillPaint)
            }
        }

        val shooterCenterX = gridLeft + board.cursorColumn * tileSize + tileSize / 2f
        val shooterY = playBottom + shooterAreaH * 0.32f
        DishRenderer.drawChopstickShooter(
            canvas = canvas,
            colCenterX = shooterCenterX,
            shooterY = shooterY,
            tileSize = tileSize,
            accentColor = board.slot.accentColor,
            heldDishes = board.heldChain.map { it.dish },
            isStunned = board.isStunned,
            animTime = engine.animTime
        )

        if (board.flashTimer > 0f) {
            val a = (board.flashTimer * 145f).toInt().coerceIn(0, 95)
            fillPaint.color = Color.argb(a, Color.red(board.flashColor), Color.green(board.flashColor), Color.blue(board.flashColor))
            rect.set(rx, ry, rx + rw, ry + rh)
            canvas.drawRoundRect(rect, 14f, 14f, fillPaint)
        }

        if (board.isStunned) {
            rect.set(rx + 8f, playTop + playH * 0.36f, rx + rw - 8f, playTop + playH * 0.56f)
            drawComicPanel(canvas, rect, 10f, TERRACOTTA, BEIGE, shadowOff = 4f, strokeWidth = 2.5f)
            textPaint.color = BEIGE
            textPaint.textSize = (rw * 0.082f).coerceIn(18f, 32f)
            canvas.drawText("BETÄUBT!", rx + rw * 0.5f, rect.centerY() + textPaint.textSize * 0.35f, textPaint)
        }

        if (engine.selectedMode != GameMode.BATTLE && board.isDeadlocked && !board.finished) {
            rect.set(rx + rw * 0.08f, playTop + playH * 0.34f, rx + rw * 0.92f, playTop + playH * 0.62f)
            drawComicPanel(canvas, rect, 12f, TERRACOTTA, OCHRE, shadowOff = 5f, strokeWidth = 3f)
            textPaint.color = BEIGE
            textPaint.textSize = (rw * 0.075f).coerceIn(20f, 36f)
            canvas.drawText("SACKGASSE!", rx + rw * 0.5f, rect.centerY() - 6f, textPaint)
            subTextPaint.color = BEIGE
            subTextPaint.textSize = (rw * 0.042f).coerceIn(14f, 22f)
            canvas.drawText("A / Y für Board-Neustart", rx + rw * 0.5f, rect.centerY() + 28f, subTextPaint)
        }

        if (board.eliminated) {
            fillPaint.color = Color.argb(175, 31, 34, 38)
            rect.set(rx, ry, rx + rw, ry + rh)
            canvas.drawRoundRect(rect, 14f, 14f, fillPaint)
            textPaint.color = TERRACOTTA
            textPaint.textSize = (rw * 0.11f).coerceIn(22f, 44f)
            canvas.drawText("RAUS!", rx + rw * 0.5f, ry + rh * 0.52f, textPaint)
        }

        if (board.finished && !board.eliminated) {
            fillPaint.color = Color.argb(145, 31, 34, 38)
            rect.set(rx, ry, rx + rw, ry + rh)
            canvas.drawRoundRect(rect, 14f, 14f, fillPaint)
            textPaint.color = OCHRE
            textPaint.textSize = (rw * 0.105f).coerceIn(22f, 44f)
            canvas.drawText("GESCHAFFT!", rx + rw * 0.5f, ry + rh * 0.52f, textPaint)
        }

        canvas.restore()
    }

    private fun drawCountdownOverlay(canvas: Canvas, w: Float, h: Float, engine: GameEngine) {
        fillPaint.color = Color.argb(115, 21, 23, 26)
        canvas.drawRect(0f, 0f, w, h, fillPaint)
        val subLbl = if (engine.selectedMode == GameMode.SOLO_PUZZLE) {
            "LEVEL ${engine.soloLevel}"
        } else {
            "RUNDE ${engine.roundNumber}"
        }
        textPaint.textSize = h * 0.048f
        textPaint.color = INK
        canvas.drawText(subLbl, w * 0.5f + 3f, h * 0.34f + 3f, textPaint)
        textPaint.color = BEIGE
        canvas.drawText(subLbl, w * 0.5f, h * 0.34f, textPaint)

        val num = engine.countdownNumber
        val label = if (num <= 0) "LOS!" else num.toString()
        textPaint.textSize = h * 0.22f
        textPaint.color = INK
        canvas.drawText(label, w * 0.5f + 6f, h * 0.58f + 6f, textPaint)
        textPaint.color = if (num <= 0) SAGE else OCHRE
        canvas.drawText(label, w * 0.5f, h * 0.58f, textPaint)

        val handicap = engine.pendingHandicap
        val hSlot = engine.pendingHandicapSlot
        if (engine.selectedMode != GameMode.SOLO_PUZZLE && handicap != null && hSlot != null) {
            val streak = engine.pendingHandicapStreak.coerceAtLeast(1)
            val bw = min(w * 0.78f, h * 1.05f)
            val bh = h * 0.082f
            val bx = (w - bw) / 2f
            val by = h * 0.68f
            val pillRect = RectF(bx, by, bx + bw, by + bh)
            drawComicPanel(canvas, pillRect, 12f, TERRACOTTA, OCHRE, shadowOff = 5f, strokeWidth = 3f)
            textPaint.color = BEIGE
            textPaint.textSize = h * 0.027f
            val streakTag = if (streak >= 2) " (${streak}× SERIE)" else ""
            val hText = "HANDICAP ${hSlot.character.displayName}$streakTag: ${handicap.labelFor(engine.selectedMode, streak)}  ·  ${handicap.shortFor(engine.selectedMode, streak)}"
            canvas.drawText(hText, w * 0.5f, by + bh * 0.64f, textPaint)
        }
    }

    private fun drawPauseOverlay(canvas: Canvas, w: Float, h: Float, engine: GameEngine) {
        fillPaint.color = Color.argb(185, 21, 23, 26)
        canvas.drawRect(0f, 0f, w, h, fillPaint)

        val panelW = w * 0.44f
        val panelH = h * 0.58f
        rect.set((w - panelW) / 2f, (h - panelH) / 2f, (w + panelW) / 2f, (h + panelH) / 2f)
        drawComicPanel(canvas, rect, 18f, PANEL_BG, OCHRE, shadowOff = 8f, strokeWidth = 3.5f)

        textPaint.color = BEIGE
        textPaint.textSize = h * 0.066f
        canvas.drawText("PAUSE", w * 0.5f, rect.top + h * 0.095f, textPaint)

        val items = engine.pauseMenuItems
        val itemH = h * 0.085f
        val itemGap = h * 0.022f
        val startY = rect.top + h * 0.14f

        items.forEachIndexed { idx, label ->
            val selected = idx == engine.pauseMenuIndex
            val iy = startY + idx * (itemH + itemGap)
            val btn = RectF(rect.left + panelW * 0.12f, iy, rect.right - panelW * 0.12f, iy + itemH)
            drawComicPanel(
                canvas, btn, 10f,
                fillColor = if (selected) DUSTY_BLUE else PANEL_DARK,
                outlineColor = if (selected) BEIGE else LINE_SUBTLE,
                shadowOff = if (selected) 4f else 2f,
                strokeWidth = 2.5f
            )
            textPaint.color = BEIGE
            textPaint.textSize = h * 0.035f
            canvas.drawText(label, btn.centerX(), btn.centerY() + h * 0.012f, textPaint)
        }
    }

    private fun drawRoundOverOverlay(canvas: Canvas, w: Float, h: Float, engine: GameEngine) {
        fillPaint.color = Color.argb(170, 21, 23, 26)
        canvas.drawRect(0f, 0f, w, h, fillPaint)

        val panelW = w * 0.60f
        val panelH = h * 0.52f
        rect.set((w - panelW) / 2f, (h - panelH) / 2f, (w + panelW) / 2f, (h + panelH) / 2f)
        drawComicPanel(canvas, rect, 18f, PANEL_BG, OCHRE, shadowOff = 8f, strokeWidth = 4f)

        val winner = engine.lastRoundWinner
        if (winner != null) {
            val portW = panelH * 0.58f
            val portRect = RectF(rect.left + 26f, rect.top + 26f, rect.left + 26f + portW * 0.78f, rect.bottom - 26f)
            drawCharacterPortrait(canvas, winner.character, portRect, 12f, faceCrop = false)

            val tx = (portRect.right + rect.right) / 2f
            textPaint.color = OCHRE
            textPaint.textSize = h * 0.048f
            val heading = if (engine.selectedMode == GameMode.SOLO_PUZZLE) {
                "LEVEL ${engine.soloLevel} GESCHAFFT!"
            } else {
                "${winner.character.displayName}"
            }
            canvas.drawText(heading, tx, rect.top + panelH * 0.34f, textPaint)

            subTextPaint.color = BEIGE
            subTextPaint.textSize = h * 0.030f
            val sub = if (engine.selectedMode == GameMode.SOLO_PUZZLE) {
                winner.character.displayName
            } else {
                "gewinnt Runde ${engine.roundNumber} (${winner.roundWins}/${engine.winsNeeded})"
            }
            canvas.drawText(sub, tx, rect.top + panelH * 0.42f, subTextPaint)

            if (engine.selectedMode != GameMode.SOLO_PUZZLE && engine.pendingHandicap != null) {
                textPaint.color = TERRACOTTA
                textPaint.textSize = h * 0.025f
                val streak = engine.pendingHandicapStreak
                val hint = if (streak >= 2) "Handicap nächste Runde (${streak}× Serie): ???" else "Handicap nächste Runde: ???"
                canvas.drawText(hint, tx, rect.top + panelH * 0.54f, textPaint)
            }

            textPaint.color = SAGE
            textPaint.textSize = h * 0.032f
            val actionHint = if (engine.selectedMode == GameMode.SOLO_PUZZLE) {
                "Countdown zum nächsten Level..."
            } else {
                "Countdown zur nächsten Runde..."
            }
            canvas.drawText(actionHint, tx, rect.top + panelH * 0.68f, textPaint)

            val barW = (rect.right - portRect.right - 48f) * 0.82f
            val barH = (h * 0.016f).coerceAtLeast(8f)
            val barX = tx - barW / 2f
            val barY = rect.top + panelH * 0.74f
            val barRadius = barH / 2f
            val prog = (engine.roundOverElapsed / GameEngine.ROUND_OVER_DURATION).coerceIn(0f, 1f)
            val barBg = RectF(barX, barY, barX + barW, barY + barH)
            fillPaint.color = PANEL_DARK
            canvas.drawRoundRect(barBg, barRadius, barRadius, fillPaint)
            if (prog > 0f) {
                val barFill = RectF(barX, barY, barX + barW * prog, barY + barH)
                fillPaint.color = OCHRE
                canvas.drawRoundRect(barFill, barRadius, barRadius, fillPaint)
            }
            strokePaint.color = INK
            strokePaint.strokeWidth = 2f
            canvas.drawRoundRect(barBg, barRadius, barRadius, strokePaint)

            subTextPaint.color = BEIGE_MUTED
            subTextPaint.textSize = h * 0.023f
            canvas.drawText("A / START: Sofort  ·  B: Lobby", tx, rect.top + panelH * 0.86f, subTextPaint)
        }
    }

    private fun drawMatchOverOverlay(canvas: Canvas, w: Float, h: Float, engine: GameEngine) {
        fillPaint.color = Color.argb(185, 21, 23, 26)
        canvas.drawRect(0f, 0f, w, h, fillPaint)

        val panelW = w * 0.68f
        val panelH = h * 0.62f
        rect.set((w - panelW) / 2f, (h - panelH) / 2f, (w + panelW) / 2f, (h + panelH) / 2f)
        drawComicPanel(canvas, rect, 20f, PANEL_BG, OCHRE, shadowOff = 9f, strokeWidth = 4.5f)

        val winner = engine.lastRoundWinner
        if (winner != null) {
            val portRect = RectF(rect.left + 28f, rect.top + 28f, rect.left + 28f + panelH * 0.66f, rect.bottom - 28f)
            drawCharacterPortrait(canvas, winner.character, portRect, 14f, faceCrop = false)

            val tx = (portRect.right + rect.right) / 2f
            textPaint.color = OCHRE
            textPaint.textSize = h * 0.056f
            canvas.drawText("CHAMPION!", tx, rect.top + panelH * 0.25f, textPaint)

            textPaint.color = BEIGE
            textPaint.textSize = h * 0.044f
            canvas.drawText(winner.character.displayName, tx, rect.top + panelH * 0.39f, textPaint)

            subTextPaint.color = BEIGE_MUTED
            subTextPaint.textSize = h * 0.028f
            canvas.drawText(
                "${engine.roundNumber} Runden  ·  Ziel: ${engine.winsNeeded} Siege",
                tx,
                rect.top + panelH * 0.50f,
                subTextPaint
            )

            textPaint.color = SAGE
            textPaint.textSize = h * 0.034f
            canvas.drawText("A / START  ·  Revanche", tx, rect.top + panelH * 0.72f, textPaint)

            subTextPaint.color = BEIGE_MUTED
            subTextPaint.textSize = h * 0.026f
            canvas.drawText("B / BACK  ·  Zurück in die Lobby", tx, rect.top + panelH * 0.85f, subTextPaint)
        }
    }
}
