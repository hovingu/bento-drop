package com.bentodrop.tv.core

import android.os.SystemClock
import android.view.InputDevice
import android.view.KeyEvent
import android.view.MotionEvent
import kotlin.math.abs

/**
 * Zentrales Eingabe-Handling für bis zu 4 Bluetooth-Controller (Xbox, PS, 8BitDo,
 * Fire TV Gamepad etc.) über eindeutige [InputDevice]-IDs.
 *
 * Unterstützt:
 * - D-Pad (KeyEvent)
 * - Hat-Switch (AXIS_HAT_X / AXIS_HAT_Y)
 * - Linker Analogstick (AXIS_X / AXIS_Y mit Deadzone 0.5 und sauberem Debounce/Auto-Repeat)
 */
class ControllerManager(
    private val listener: InputListener
) {
    companion object {
        const val ANALOG_DEADZONE = 0.5f
        private const val REPEAT_INITIAL_DELAY_MS = 230L
        private const val REPEAT_INTERVAL_MS = 125L
    }

    enum class Action {
        LEFT,
        RIGHT,
        UP,
        DOWN,
        CONFIRM_OR_SHOOT, // A / DPAD_CENTER / ENTER
        START,            // Start
        BACK,             // Back / Escape
        BUTTON_X,         // X (Bot-Toggle in Lobby)
        BUTTON_Y,         // Y / Select (Board-Reset im Spiel, Modus-Wechsel in Lobby)
        BUTTON_B,         // B (Zurück / Verlassen)
        BUMPER_LEFT,      // L1 / LB (Charakter zurück)
        BUMPER_RIGHT      // R1 / RB (Charakter vor)
    }

    interface InputListener {
        fun onControllerAction(deviceId: Int, deviceName: String, action: Action)
    }

    private data class AxisRepeatState(
        var dirX: Int = 0,
        var dirY: Int = 0,
        var nextRepeatXMs: Long = 0L,
        var nextRepeatYMs: Long = 0L,
        var keyHeldDirX: Int = 0,
        var nextKeyRepeatXMs: Long = 0L
    )

    private val deviceStates = HashMap<Int, AxisRepeatState>()

    fun handleKeyEvent(event: KeyEvent): Boolean {
        val deviceId = event.deviceId
        val action = mapKeyCode(event.keyCode) ?: return false

        // Bei Lautstärke-/Systemtasten nichts abfangen (mapKeyCode gibt null zurück)
        val deviceName = resolveDeviceName(event.device)
        val state = deviceStates.getOrPut(deviceId) { AxisRepeatState() }

        when (event.action) {
            KeyEvent.ACTION_DOWN -> {
                if (action == Action.LEFT || action == Action.RIGHT) {
                    val dir = if (action == Action.LEFT) -1 else 1
                    // Erstes Drücken sofort ausführen, Hardware-Key-Repeats sauber drosseln
                    if (event.repeatCount == 0 || state.keyHeldDirX != dir) {
                        state.keyHeldDirX = dir
                        state.nextKeyRepeatXMs = SystemClock.uptimeMillis() + REPEAT_INITIAL_DELAY_MS
                        listener.onControllerAction(deviceId, deviceName, action)
                    } else {
                        val now = SystemClock.uptimeMillis()
                        if (now >= state.nextKeyRepeatXMs) {
                            state.nextKeyRepeatXMs = now + REPEAT_INTERVAL_MS
                            listener.onControllerAction(deviceId, deviceName, action)
                        }
                    }
                    return true
                }

                // Alle anderen Buttons nur bei erstem Druck (kein Spam durch Halten)
                if (event.repeatCount == 0) {
                    listener.onControllerAction(deviceId, deviceName, action)
                }
                return true
            }

            KeyEvent.ACTION_UP -> {
                if (action == Action.LEFT && state.keyHeldDirX == -1) {
                    state.keyHeldDirX = 0
                } else if (action == Action.RIGHT && state.keyHeldDirX == 1) {
                    state.keyHeldDirX = 0
                }
                return true
            }
        }

        return false
    }

    fun handleGenericMotionEvent(event: MotionEvent): Boolean {
        val isJoystick = (event.source and InputDevice.SOURCE_JOYSTICK) == InputDevice.SOURCE_JOYSTICK ||
            (event.source and InputDevice.SOURCE_GAMEPAD) == InputDevice.SOURCE_GAMEPAD ||
            (event.source and InputDevice.SOURCE_DPAD) == InputDevice.SOURCE_DPAD

        if (!isJoystick || event.action != MotionEvent.ACTION_MOVE) {
            return false
        }

        val deviceId = event.deviceId
        val deviceName = resolveDeviceName(event.device)
        val state = deviceStates.getOrPut(deviceId) { AxisRepeatState() }
        val now = SystemClock.uptimeMillis()

        // Horizontal: Hat-Switch hat Priorität vor Analogstick
        val hatX = event.getAxisValue(MotionEvent.AXIS_HAT_X)
        val stickX = event.getAxisValue(MotionEvent.AXIS_X)
        val newDirX = when {
            hatX <= -ANALOG_DEADZONE -> -1
            hatX >= ANALOG_DEADZONE -> 1
            stickX <= -ANALOG_DEADZONE -> -1
            stickX >= ANALOG_DEADZONE -> 1
            else -> 0
        }

        if (newDirX != state.dirX) {
            state.dirX = newDirX
            if (newDirX != 0) {
                state.nextRepeatXMs = now + REPEAT_INITIAL_DELAY_MS
                listener.onControllerAction(
                    deviceId,
                    deviceName,
                    if (newDirX < 0) Action.LEFT else Action.RIGHT
                )
            }
        } else if (newDirX != 0 && now >= state.nextRepeatXMs) {
            state.nextRepeatXMs = now + REPEAT_INTERVAL_MS
            listener.onControllerAction(
                deviceId,
                deviceName,
                if (newDirX < 0) Action.LEFT else Action.RIGHT
            )
        }

        // Vertikal (für Menüs/Lobby)
        val hatY = event.getAxisValue(MotionEvent.AXIS_HAT_Y)
        val stickY = event.getAxisValue(MotionEvent.AXIS_Y)
        val newDirY = when {
            hatY <= -ANALOG_DEADZONE -> -1
            hatY >= ANALOG_DEADZONE -> 1
            stickY <= -ANALOG_DEADZONE -> -1
            stickY >= ANALOG_DEADZONE -> 1
            else -> 0
        }

        if (newDirY != state.dirY) {
            state.dirY = newDirY
            if (newDirY != 0) {
                state.nextRepeatYMs = now + REPEAT_INITIAL_DELAY_MS
                listener.onControllerAction(
                    deviceId,
                    deviceName,
                    if (newDirY < 0) Action.UP else Action.DOWN
                )
            }
        } else if (newDirY != 0 && now >= state.nextRepeatYMs) {
            state.nextRepeatYMs = now + REPEAT_INTERVAL_MS
            listener.onControllerAction(
                deviceId,
                deviceName,
                if (newDirY < 0) Action.UP else Action.DOWN
            )
        }

        // Auch ohne weiteres MotionEvent bei konstant gehaltenem Stick sauber weiter feuern
        return abs(hatX) >= 0.1f || abs(stickX) >= 0.1f || abs(hatY) >= 0.1f || abs(stickY) >= 0.1f
    }

    /**
     * Wird pro Frame vom GameLoop aufgerufen, damit ein dauerhaft gedrückter
     * Analogstick / Hat-Switch auch ohne neue ACTION_MOVE-Events sauber auto-repeatet.
     */
    fun pollRepeats(deviceNameLookup: (Int) -> String) {
        val now = SystemClock.uptimeMillis()
        for ((deviceId, state) in deviceStates) {
            if (state.dirX != 0 && now >= state.nextRepeatXMs) {
                state.nextRepeatXMs = now + REPEAT_INTERVAL_MS
                listener.onControllerAction(
                    deviceId,
                    deviceNameLookup(deviceId),
                    if (state.dirX < 0) Action.LEFT else Action.RIGHT
                )
            }
            if (state.dirY != 0 && now >= state.nextRepeatYMs) {
                state.nextRepeatYMs = now + REPEAT_INTERVAL_MS
                listener.onControllerAction(
                    deviceId,
                    deviceNameLookup(deviceId),
                    if (state.dirY < 0) Action.UP else Action.DOWN
                )
            }
        }
    }

    private fun mapKeyCode(keyCode: Int): Action? = when (keyCode) {
        KeyEvent.KEYCODE_DPAD_LEFT, KeyEvent.KEYCODE_A -> Action.LEFT
        KeyEvent.KEYCODE_DPAD_RIGHT, KeyEvent.KEYCODE_D -> Action.RIGHT
        KeyEvent.KEYCODE_DPAD_UP, KeyEvent.KEYCODE_W -> Action.UP
        KeyEvent.KEYCODE_DPAD_DOWN, KeyEvent.KEYCODE_S -> Action.DOWN

        KeyEvent.KEYCODE_BUTTON_A,
        KeyEvent.KEYCODE_DPAD_CENTER,
        KeyEvent.KEYCODE_ENTER,
        KeyEvent.KEYCODE_NUMPAD_ENTER,
        KeyEvent.KEYCODE_SPACE -> Action.CONFIRM_OR_SHOOT

        KeyEvent.KEYCODE_BUTTON_B -> Action.BUTTON_B
        KeyEvent.KEYCODE_BUTTON_X -> Action.BUTTON_X
        KeyEvent.KEYCODE_BUTTON_Y,
        KeyEvent.KEYCODE_BUTTON_SELECT,
        KeyEvent.KEYCODE_R -> Action.BUTTON_Y

        KeyEvent.KEYCODE_BUTTON_L1 -> Action.BUMPER_LEFT
        KeyEvent.KEYCODE_BUTTON_R1 -> Action.BUMPER_RIGHT

        KeyEvent.KEYCODE_BUTTON_START,
        KeyEvent.KEYCODE_MENU -> Action.START

        KeyEvent.KEYCODE_BACK,
        KeyEvent.KEYCODE_ESCAPE -> Action.BACK

        else -> null
    }

    private fun resolveDeviceName(device: InputDevice?): String {
        val raw = device?.name ?: return "PAD"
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
}
