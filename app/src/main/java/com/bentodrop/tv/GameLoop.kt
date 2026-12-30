package com.bentodrop.tv

import android.graphics.Canvas
import android.view.SurfaceHolder
import com.bentodrop.tv.core.ControllerManager
import com.bentodrop.tv.core.GameEngine
import com.bentodrop.tv.ui.GameRenderer

/**
 * Dedizierter 60-FPS-Game-Loop für die [android.view.SurfaceView].
 * Nutzt präzises Frame-Timing mit System.nanoTime() und pollt kontinuierlich
 * gehaltene Analogsticks / Hat-Switches für gleichmäßiges Auto-Repeat.
 */
class GameLoop(
    private val surfaceHolder: SurfaceHolder,
    private val engine: GameEngine,
    private val renderer: GameRenderer,
    private val controllerManager: ControllerManager,
    private val deviceNameLookup: (Int) -> String
) : Thread("BentoDrop-GameLoop") {

    companion object {
        private const val TARGET_FPS = 60
        private const val TARGET_FRAME_NS = 1_000_000_000L / TARGET_FPS
    }

    @Volatile
    private var running = false

    fun startLoop() {
        running = true
        start()
    }

    fun stopLoop() {
        running = false
        var retry = true
        while (retry) {
            try {
                join(500L)
                retry = false
            } catch (_: InterruptedException) {
                // Erneut warten
            }
        }
    }

    override fun run() {
        var lastTimeNs = System.nanoTime()

        while (running) {
            val frameStartNs = System.nanoTime()
            val dt = ((frameStartNs - lastTimeNs) / 1_000_000_000.0).toFloat().coerceIn(0f, 0.05f)
            lastTimeNs = frameStartNs

            // Auto-Repeat für konstant gehaltene Analogsticks/Hat-Switches
            controllerManager.pollRepeats(deviceNameLookup)

            // Spiellogik aktualisieren
            engine.update(dt)

            // Frame zeichnen
            var canvas: Canvas? = null
            try {
                canvas = surfaceHolder.lockCanvas()
                if (canvas != null) {
                    synchronized(surfaceHolder) {
                        renderer.render(canvas, canvas.width, canvas.height, engine)
                    }
                }
            } catch (_: Throwable) {
                // Surface wird ggf. gerade abgebaut
            } finally {
                if (canvas != null) {
                    try {
                        surfaceHolder.unlockCanvasAndPost(canvas)
                    } catch (_: Throwable) {
                    }
                }
            }

            // Auf 60 FPS takten
            val elapsedNs = System.nanoTime() - frameStartNs
            val sleepNs = TARGET_FRAME_NS - elapsedNs
            if (sleepNs > 0L) {
                val sleepMs = sleepNs / 1_000_000L
                val sleepExtraNs = (sleepNs % 1_000_000L).toInt()
                try {
                    sleep(sleepMs, sleepExtraNs)
                } catch (_: InterruptedException) {
                    // Beenden wenn nötig
                }
            }
        }
    }
}
