package com.bentodrop.tv

import android.app.Activity
import android.os.Build
import android.os.Bundle
import android.view.InputDevice
import android.view.KeyEvent
import android.view.MotionEvent
import android.view.View
import android.view.WindowInsets
import android.view.WindowInsetsController
import android.view.WindowManager
import com.bentodrop.tv.audio.SoundEngine
import com.bentodrop.tv.core.ControllerManager
import com.bentodrop.tv.core.GameEngine

/**
 * Haupt-Activity für Amazon Fire TV / Android TV im erzwungenen 16:9-Querformat.
 *
 * Alle Eingaben von Bluetooth-Controllern (Xbox, PS, 8BitDo, Fire TV Gamepad etc.)
 * werden zentral über [dispatchKeyEvent] und [dispatchGenericMotionEvent] abgefangen,
 * damit Fire OS keine D-Pad-Signale für System-Fokus verschluckt.
 */
class MainActivity : Activity(), ControllerManager.InputListener {

    private lateinit var soundEngine: SoundEngine
    private lateinit var gameEngine: GameEngine
    private lateinit var controllerManager: ControllerManager
    private lateinit var gameView: GameView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // Bildschirm dauerhaft aktiv halten während des Spiels
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

        soundEngine = SoundEngine()
        gameEngine = GameEngine(
            sound = soundEngine,
            onExitRequested = { runOnUiThread { finish() } }
        )
        controllerManager = ControllerManager(this)
        gameView = GameView(
            context = this,
            engine = gameEngine,
            controllerManager = controllerManager,
            deviceNameLookup = { deviceId -> lookupDeviceName(deviceId) }
        )

        setContentView(gameView)
        applyImmersiveFullscreen()
    }

    override fun onResume() {
        super.onResume()
        applyImmersiveFullscreen()
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) {
            applyImmersiveFullscreen()
        }
    }

    override fun onDestroy() {
        gameView.stopGameLoop()
        soundEngine.release()
        super.onDestroy()
    }

    /**
     * Zentrales Abfangen ALLER Tasten- und Gamepad-Signale vor dem Android-Fokus-System.
     * Dadurch verschluckt Fire OS weder D-Pad noch Back-Taste während des Spiels.
     */
    override fun dispatchKeyEvent(event: KeyEvent): Boolean {
        if (controllerManager.handleKeyEvent(event)) {
            return true
        }
        return super.dispatchKeyEvent(event)
    }

    /**
     * Zentrales Abfangen von Analogsticks (AXIS_X/Y) und Hat-Switches (AXIS_HAT_X/Y).
     */
    override fun dispatchGenericMotionEvent(event: MotionEvent): Boolean {
        if (controllerManager.handleGenericMotionEvent(event)) {
            return true
        }
        return super.dispatchGenericMotionEvent(event)
    }

    override fun onControllerAction(
        deviceId: Int,
        deviceName: String,
        action: ControllerManager.Action
    ) {
        gameEngine.onControllerAction(deviceId, deviceName, action)
    }

    private fun lookupDeviceName(deviceId: Int): String {
        val raw = InputDevice.getDevice(deviceId)?.name ?: return "PAD"
        return when {
            raw.contains("Xbox", ignoreCase = true) -> "XBOX"
            raw.contains("Wireless Controller", ignoreCase = true) ||
                raw.contains("DualSense", ignoreCase = true) ||
                raw.contains("Sony", ignoreCase = true) -> "PS PAD"
            raw.contains("8BitDo", ignoreCase = true) -> "8BITDO"
            raw.contains("Amazon", ignoreCase = true) ||
                raw.contains("Fire", ignoreCase = true) -> "FIRE PAD"
            raw.contains("Keyboard", ignoreCase = true) -> "TASTATUR"
            else -> raw.uppercase().take(12)
        }
    }

    @Suppress("DEPRECATION")
    private fun applyImmersiveFullscreen() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            window.insetsController?.let { controller ->
                controller.hide(WindowInsets.Type.statusBars() or WindowInsets.Type.navigationBars())
                controller.systemBarsBehavior =
                    WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            }
        } else {
            window.decorView.systemUiVisibility = (
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    or View.SYSTEM_UI_FLAG_FULLSCREEN
                    or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    or View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                    or View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                    or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                )
        }
    }
}
