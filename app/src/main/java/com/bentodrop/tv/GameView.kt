package com.bentodrop.tv

import android.content.Context
import android.view.SurfaceHolder
import android.view.SurfaceView
import com.bentodrop.tv.core.ControllerManager
import com.bentodrop.tv.core.GameEngine
import com.bentodrop.tv.ui.GameRenderer

/**
 * Vollbild-SurfaceView für den 60-FPS-Canvas-Render-Loop.
 */
class GameView(
    context: Context,
    private val engine: GameEngine,
    private val controllerManager: ControllerManager,
    private val deviceNameLookup: (Int) -> String
) : SurfaceView(context), SurfaceHolder.Callback {

    private val renderer = GameRenderer(context.resources)
    private var gameLoop: GameLoop? = null

    init {
        holder.addCallback(this)
        isFocusable = true
        isFocusableInTouchMode = true
        keepScreenOn = true
    }

    override fun surfaceCreated(holder: SurfaceHolder) {
        startGameLoop()
    }

    override fun surfaceChanged(holder: SurfaceHolder, format: Int, width: Int, height: Int) {
        // Der GameRenderer skaliert dynamisch auf jede 16:9-Auflösung (720p, 1080p, 4K)
    }

    override fun surfaceDestroyed(holder: SurfaceHolder) {
        stopGameLoop()
    }

    fun startGameLoop() {
        if (gameLoop != null) return
        val loop = GameLoop(holder, engine, renderer, controllerManager, deviceNameLookup)
        gameLoop = loop
        loop.startLoop()
    }

    fun stopGameLoop() {
        gameLoop?.stopLoop()
        gameLoop = null
    }
}
