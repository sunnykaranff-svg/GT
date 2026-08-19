package com.gt30.voiceassistant

import android.app.*
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.IBinder
import android.os.PowerManager
import androidx.core.app.NotificationCompat
import kotlinx.coroutines.*

class VoiceForegroundService : Service() {

    private val serviceScope = CoroutineScope(Dispatchers.IO + SupervisorJob())
    private var wakeLock: PowerManager.WakeLock? = null
    private var isListening = false

    companion object {
        const val CHANNEL_ID = "gt30_voice_service_channel"
        const val NOTIFICATION_ID = 3030
        const val ACTION_START = "ACTION_START_VOICE_SERVICE"
        const val ACTION_STOP = "ACTION_STOP_VOICE_SERVICE"
    }

    override fun onCreate() {
        super.onCreate()
        createNotificationChannel()
        acquireWakeLock()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_START -> startListeningService()
            ACTION_STOP -> stopListeningService()
        }
        return START_STICKY
    }

    private fun startListeningService() {
        if (isListening) return
        isListening = true

        val notification = buildNotification("GT30 Voice Engine Active", "Listening in background...")
        startForeground(NOTIFICATION_ID, notification)

        serviceScope.launch {
            // Background microphone / listening engine maintaining Gemini websocket state
            while (isListening) {
                delay(1000)
            }
        }
    }

    private fun stopListeningService() {
        isListening = false
        releaseWakeLock()
        stopForeground(STOP_FOREGROUND_REMOVE)
        stopSelf()
    }

    private fun buildNotification(title: String, content: String): Notification {
        val pendingIntent: PendingIntent = Intent(this, MainActivity::class.java).let { notificationIntent ->
            PendingIntent.getActivity(
                this, 0, notificationIntent,
                PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
            )
        }

        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle(title)
            .setContentText(content)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentIntent(pendingIntent)
            .setOngoing(true)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setCategory(NotificationCompat.CATEGORY_SERVICE)
            .build()
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "GT30 Continuous Voice Assistant",
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = "Notification for background voice listening service"
            }
            val manager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            manager.createNotificationChannel(channel)
        }
    }

    private fun acquireWakeLock() {
        val powerManager = getSystemService(Context.POWER_SERVICE) as PowerManager
        wakeLock = powerManager.newWakeLock(
            PowerManager.PARTIAL_WAKE_LOCK,
            "GT30VoiceAssistant::ServiceWakeLock"
        ).apply {
            acquire(10 * 60 * 1000L /* 10 minutes timeout */)
        }
    }

    private fun releaseWakeLock() {
        wakeLock?.let {
            if (it.isHeld) {
                it.release()
            }
        }
    }

    override fun onDestroy() {
        super.onDestroy()
        isListening = false
        serviceScope.cancel()
        releaseWakeLock()
    }

    override fun onBind(intent: Intent?): IBinder? = null
}
