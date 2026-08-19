# ProGuard rules for GT30 AI Voice Assistant

-keep class com.capacitorjs.** { *; }
-keep class com.getcapacitor.** { *; }
-keep class com.gt30.voiceassistant.** { *; }

# Keep Firebase models and Firestore classes
-keep class com.google.firebase.** { *; }
-dontwarn com.google.firebase.**

# Keep OkHttp & WebSocket
-keepclassmembers class okhttp3.internal.publicsuffix.PublicSuffixDatabase {
    private static final byte[] WILDCARD_MARKER;
    private static final byte[] RULE_EXCLUSION_MARKER;
}
-dontwarn okhttp3.**

# Keep Jetpack Compose
-keep class androidx.compose.** { *; }
