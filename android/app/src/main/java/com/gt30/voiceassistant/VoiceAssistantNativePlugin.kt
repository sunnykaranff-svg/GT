package com.gt30.voiceassistant

import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin

@CapacitorPlugin(name = "VoiceAssistantNative")
class VoiceAssistantNativePlugin : Plugin() {

    @PluginMethod
    fun startBackgroundVoiceService(call: PluginCall) {
        val context = context
        val intent = Intent(context, VoiceForegroundService::class.java).apply {
            action = VoiceForegroundService.ACTION_START
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            context.startForegroundService(intent)
        } else {
            context.startService(intent)
        }

        val ret = JSObject()
        ret.put("status", "started")
        call.resolve(ret)
    }

    @PluginMethod
    fun stopBackgroundVoiceService(call: PluginCall) {
        val context = context
        val intent = Intent(context, VoiceForegroundService::class.java).apply {
            action = VoiceForegroundService.ACTION_STOP
        }
        context.stopService(intent)

        val ret = JSObject()
        ret.put("status", "stopped")
        call.resolve(ret)
    }

    @PluginMethod
    fun startWorkManagerGeminiSession(call: PluginCall) {
        val context = context
        GeminiAudioWorker.enqueueWork(context)

        val ret = JSObject()
        ret.put("status", "enqueued")
        call.resolve(ret)
    }

    @PluginMethod
    fun stopWorkManagerGeminiSession(call: PluginCall) {
        val context = context
        GeminiAudioWorker.stopWork(context)

        val ret = JSObject()
        ret.put("status", "cancelled")
        call.resolve(ret)
    }

    @PluginMethod
    fun triggerHapticFeedback(call: PluginCall) {
        val duration = call.getLong("duration", 50L) ?: 50L
        val context = context

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            val vibratorManager = context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as VibratorManager
            val vibrator = vibratorManager.defaultVibrator
            vibrator.vibrate(VibrationEffect.createOneShot(duration, VibrationEffect.DEFAULT_AMPLITUDE))
        } else {
            @Suppress("DEPRECATION")
            val vibrator = context.getSystemService(Context.VIBRATOR_SERVICE) as Vibrator
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                vibrator.vibrate(VibrationEffect.createOneShot(duration, VibrationEffect.DEFAULT_AMPLITUDE))
            } else {
                @Suppress("DEPRECATION")
                vibrator.vibrate(duration)
            }
        }

        val ret = JSObject()
        ret.put("success", true)
        call.resolve(ret)
    }
}
