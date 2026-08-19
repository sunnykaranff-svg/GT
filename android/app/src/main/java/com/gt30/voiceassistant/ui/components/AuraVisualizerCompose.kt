package com.gt30.voiceassistant.ui.components

import androidx.compose.animation.core.*
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import com.gt30.voiceassistant.ui.theme.CyanAccent
import com.gt30.voiceassistant.ui.theme.EmeraldPrimary

@Composable
fun AuraVisualizerCompose(
    modifier: Modifier = Modifier,
    isSpeaking: Boolean = true
) {
    val infiniteTransition = rememberInfiniteTransition(label = "aura")
    val pulseScale by infiniteTransition.animateFloat(
        initialValue = 0.8f,
        targetValue = 1.3f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 1500, easing = LinearOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "scale"
    )

    Canvas(modifier = modifier.fillMaxSize()) {
        val center = Offset(size.width / 2f, size.height / 2f)
        val radius = (size.minDimension / 3f) * if (isSpeaking) pulseScale else 1.0f

        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(
                    EmeraldPrimary.copy(alpha = 0.6f),
                    CyanAccent.copy(alpha = 0.2f),
                    Color.Transparent
                ),
                center = center,
                radius = radius * 1.5f
            ),
            center = center,
            radius = radius * 1.5f
        )

        drawCircle(
            color = EmeraldPrimary,
            center = center,
            radius = radius * 0.5f
        )
    }
}
