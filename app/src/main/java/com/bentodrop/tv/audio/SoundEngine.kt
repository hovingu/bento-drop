package com.bentodrop.tv.audio

import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioTrack
import java.util.concurrent.Executors
import kotlin.math.PI
import kotlin.math.exp
import kotlin.math.sin

/**
 * Prozedurale Sound-Engine über [AudioTrack] – komplett ohne externe Audiodateien.
 * Erzeugt asiatisch/pentatonisch angehauchte Töne für 1/3, 2/3, 3/3-Akkorde,
 * einen tiefen Gong/Brummton bei Fehlern sowie eine Siegesfanfare.
 */
class SoundEngine {

    companion object {
        private const val SAMPLE_RATE = 22050
    }

    @Volatile
    var muted: Boolean = false

    private val executor = Executors.newCachedThreadPool()

    // Vorgefertigte PCM-Samples für verzögerungsfreie Wiedergabe
    private val sfxMove: ShortArray = synthesizeWoodClick()
    private val sfxUi: ShortArray = synthesizeTone(freq = 587.33, durationSec = 0.06, decay = 28.0, volume = 0.25)
    private val sfxJoin: ShortArray = synthesizeSequence(
        notes = doubleArrayOf(587.33, 880.0), // D5 -> A5
        noteDur = 0.08,
        volume = 0.35
    )
    private val sfxChain1: ShortArray = synthesizePluck(freq = 587.33, durationSec = 0.16, volume = 0.38) // D5
    private val sfxChain2: ShortArray = synthesizePluck(freq = 739.99, durationSec = 0.19, volume = 0.42) // F#5
    private val sfxTrioClear: ShortArray = synthesizePentatonicChord(
        freqs = doubleArrayOf(587.33, 739.99, 880.0, 1174.66), // D5, F#5, A5, D6
        durationSec = 0.40,
        volume = 0.42
    )
    private val sfxErrorGong: ShortArray = synthesizeGong(baseFreq = 110.0, durationSec = 0.55, volume = 0.55)
    private val sfxPenalty: ShortArray = synthesizeTaiko(freq = 92.5, durationSec = 0.26, volume = 0.48)
    private val sfxCountdownTick: ShortArray = synthesizeTaiko(freq = 220.0, durationSec = 0.14, volume = 0.34)
    private val sfxCountdownGo: ShortArray = synthesizePentatonicChord(
        freqs = doubleArrayOf(440.0, 587.33, 880.0),
        durationSec = 0.32,
        volume = 0.42
    )
    private val sfxEliminated: ShortArray = synthesizeSequence(
        notes = doubleArrayOf(329.63, 246.94, 164.81),
        noteDur = 0.16,
        volume = 0.45
    )
    private val sfxVictory: ShortArray = synthesizeSequence(
        notes = doubleArrayOf(587.33, 659.25, 739.99, 880.0, 1174.66),
        noteDur = 0.13,
        volume = 0.42
    )

    fun playMove() = playPcm(sfxMove)
    fun playUiClick() = playPcm(sfxUi)
    fun playJoin() = playPcm(sfxJoin)
    fun playChainStep(step: Int) {
        if (step <= 1) playPcm(sfxChain1) else playPcm(sfxChain2)
    }

    fun playTrioClear(combo: Int = 1) {
        if (combo <= 1) {
            playPcm(sfxTrioClear)
        } else {
            val pitchBoost = (1.0 + (combo.coerceAtMost(6) - 1) * 0.08)
            executor.execute {
                val pcm = synthesizePentatonicChord(
                    freqs = doubleArrayOf(
                        587.33 * pitchBoost,
                        739.99 * pitchBoost,
                        880.0 * pitchBoost,
                        1174.66 * pitchBoost
                    ),
                    durationSec = 0.42,
                    volume = 0.44
                )
                writeAndPlay(pcm)
            }
        }
    }

    fun playError() = playPcm(sfxErrorGong)
    fun playPenalty() = playPcm(sfxPenalty)
    fun playCountdown(isGo: Boolean) = playPcm(if (isGo) sfxCountdownGo else sfxCountdownTick)
    fun playEliminated() = playPcm(sfxEliminated)
    fun playVictory() = playPcm(sfxVictory)

    fun release() {
        executor.shutdownNow()
    }

    private fun playPcm(samples: ShortArray) {
        if (muted) return
        executor.execute { writeAndPlay(samples) }
    }

    private fun writeAndPlay(samples: ShortArray) {
        if (muted || samples.isEmpty()) return
        try {
            val byteSize = samples.size * 2
            val track = AudioTrack.Builder()
                .setAudioAttributes(
                    AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_GAME)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                        .build()
                )
                .setAudioFormat(
                    AudioFormat.Builder()
                        .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                        .setSampleRate(SAMPLE_RATE)
                        .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                        .build()
                )
                .setTransferMode(AudioTrack.MODE_STATIC)
                .setBufferSizeInBytes(byteSize)
                .build()

            track.write(samples, 0, samples.size)
            track.play()

            val sleepMs = (samples.size * 1000L) / SAMPLE_RATE + 40L
            Thread.sleep(sleepMs)
            track.stop()
            track.release()
        } catch (_: Throwable) {
            // AudioTrack-Fehler auf Emulatoren/Headless-Geräten sauber ignorieren
        }
    }

    private fun synthesizeTone(
        freq: Double,
        durationSec: Double,
        decay: Double,
        volume: Double
    ): ShortArray {
        val count = (SAMPLE_RATE * durationSec).toInt()
        val out = ShortArray(count)
        for (i in 0 until count) {
            val t = i.toDouble() / SAMPLE_RATE
            val env = exp(-t * decay)
            val s = sin(2.0 * PI * freq * t) * env * volume
            out[i] = (s * Short.MAX_VALUE).toInt().coerceIn(Short.MIN_VALUE.toInt(), Short.MAX_VALUE.toInt()).toShort()
        }
        return out
    }

    private fun synthesizeWoodClick(): ShortArray {
        val durationSec = 0.045
        val count = (SAMPLE_RATE * durationSec).toInt()
        val out = ShortArray(count)
        for (i in 0 until count) {
            val t = i.toDouble() / SAMPLE_RATE
            val env = exp(-t * 85.0)
            val s = (sin(2.0 * PI * 760.0 * t) * 0.65 + sin(2.0 * PI * 1240.0 * t) * 0.35) * env * 0.24
            out[i] = (s * Short.MAX_VALUE).toInt().coerceIn(Short.MIN_VALUE.toInt(), Short.MAX_VALUE.toInt()).toShort()
        }
        return out
    }

    /** Koto-/Zupf-artiger pentatonischer Ton mit warmen Obertönen. */
    private fun synthesizePluck(freq: Double, durationSec: Double, volume: Double): ShortArray {
        val count = (SAMPLE_RATE * durationSec).toInt()
        val out = ShortArray(count)
        for (i in 0 until count) {
            val t = i.toDouble() / SAMPLE_RATE
            val attack = (t / 0.006).coerceIn(0.0, 1.0)
            val env = attack * exp(-t * 11.5)
            val wave = sin(2.0 * PI * freq * t) * 0.68 +
                sin(2.0 * PI * freq * 2.0 * t) * 0.22 +
                sin(2.0 * PI * freq * 3.0 * t) * 0.10
            val s = wave * env * volume
            out[i] = (s * Short.MAX_VALUE).toInt().coerceIn(Short.MIN_VALUE.toInt(), Short.MAX_VALUE.toInt()).toShort()
        }
        return out
    }

    private fun synthesizePentatonicChord(
        freqs: DoubleArray,
        durationSec: Double,
        volume: Double
    ): ShortArray {
        val count = (SAMPLE_RATE * durationSec).toInt()
        val out = ShortArray(count)
        for (i in 0 until count) {
            val t = i.toDouble() / SAMPLE_RATE
            var sum = 0.0
            for (n in freqs.indices) {
                val delay = n * 0.032
                if (t < delay) continue
                val nt = t - delay
                val attack = (nt / 0.008).coerceIn(0.0, 1.0)
                val env = attack * exp(-nt * 6.8)
                sum += sin(2.0 * PI * freqs[n] * nt) * env
            }
            val s = (sum / freqs.size) * volume * 1.45
            out[i] = (s * Short.MAX_VALUE).toInt().coerceIn(Short.MIN_VALUE.toInt(), Short.MAX_VALUE.toInt()).toShort()
        }
        return out
    }

    private fun synthesizeSequence(notes: DoubleArray, noteDur: Double, volume: Double): ShortArray {
        val perNote = (SAMPLE_RATE * noteDur).toInt()
        val tail = (SAMPLE_RATE * 0.22).toInt()
        val out = ShortArray(perNote * notes.size + tail)
        for (n in notes.indices) {
            val start = n * perNote
            val f = notes[n]
            val segLen = if (n == notes.lastIndex) perNote + tail else perNote + (SAMPLE_RATE * 0.05).toInt()
            for (i in 0 until segLen) {
                val idx = start + i
                if (idx >= out.size) break
                val t = i.toDouble() / SAMPLE_RATE
                val attack = (t / 0.008).coerceIn(0.0, 1.0)
                val decay = if (n == notes.lastIndex) 5.5 else 10.0
                val env = attack * exp(-t * decay)
                val wave = sin(2.0 * PI * f * t) * 0.72 + sin(2.0 * PI * f * 2.0 * t) * 0.28
                val mixed = out[idx] + (wave * env * volume * Short.MAX_VALUE).toInt()
                out[idx] = mixed.coerceIn(Short.MIN_VALUE.toInt(), Short.MAX_VALUE.toInt()).toShort()
            }
        }
        return out
    }

    /** Tiefer Gong-/Brummton bei Fehler / Stun. */
    private fun synthesizeGong(baseFreq: Double, durationSec: Double, volume: Double): ShortArray {
        val count = (SAMPLE_RATE * durationSec).toInt()
        val out = ShortArray(count)
        for (i in 0 until count) {
            val t = i.toDouble() / SAMPLE_RATE
            val attack = (t / 0.012).coerceIn(0.0, 1.0)
            val env = attack * exp(-t * 4.0)
            val wobble = 1.0 + 0.012 * sin(2.0 * PI * 9.0 * t)
            val wave = sin(2.0 * PI * baseFreq * wobble * t) * 0.55 +
                sin(2.0 * PI * baseFreq * 1.49 * t) * 0.25 +
                sin(2.0 * PI * baseFreq * 2.06 * t) * 0.20
            val s = wave * env * volume
            out[i] = (s * Short.MAX_VALUE).toInt().coerceIn(Short.MIN_VALUE.toInt(), Short.MAX_VALUE.toInt()).toShort()
        }
        return out
    }

    private fun synthesizeTaiko(freq: Double, durationSec: Double, volume: Double): ShortArray {
        val count = (SAMPLE_RATE * durationSec).toInt()
        val out = ShortArray(count)
        for (i in 0 until count) {
            val t = i.toDouble() / SAMPLE_RATE
            val pitchDrop = freq * (1.0 + 0.85 * exp(-t * 28.0))
            val env = exp(-t * 14.0)
            val s = sin(2.0 * PI * pitchDrop * t) * env * volume
            out[i] = (s * Short.MAX_VALUE).toInt().coerceIn(Short.MIN_VALUE.toInt(), Short.MAX_VALUE.toInt()).toShort()
        }
        return out
    }
}
