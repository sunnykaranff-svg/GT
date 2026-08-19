import { Capacitor } from '@capacitor/core';

export const isAndroidNative = (): boolean => {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
};

export const triggerAndroidHaptic = async (durationMs: number = 50) => {
  if (isAndroidNative()) {
    try {
      const { VoiceAssistantNative } = window as any;
      if (VoiceAssistantNative && VoiceAssistantNative.triggerHapticFeedback) {
        await VoiceAssistantNative.triggerHapticFeedback({ duration: durationMs });
      } else if (navigator.vibrate) {
        navigator.vibrate(durationMs);
      }
    } catch (e) {
      console.warn('Native haptic error:', e);
    }
  } else if (navigator.vibrate) {
    navigator.vibrate(durationMs);
  }
};

export const startAndroidBackgroundVoiceService = async () => {
  if (isAndroidNative()) {
    try {
      const { VoiceAssistantNative } = window as any;
      if (VoiceAssistantNative && VoiceAssistantNative.startBackgroundVoiceService) {
        await VoiceAssistantNative.startBackgroundVoiceService();
      }
    } catch (e) {
      console.warn('Background voice service launch error:', e);
    }
  }
};

export const stopAndroidBackgroundVoiceService = async () => {
  if (isAndroidNative()) {
    try {
      const { VoiceAssistantNative } = window as any;
      if (VoiceAssistantNative && VoiceAssistantNative.stopBackgroundVoiceService) {
        await VoiceAssistantNative.stopBackgroundVoiceService();
      }
    } catch (e) {
      console.warn('Background voice service stop error:', e);
    }
  }
};

export const startWorkManagerGeminiSession = async () => {
  if (isAndroidNative()) {
    try {
      const { VoiceAssistantNative } = window as any;
      if (VoiceAssistantNative && VoiceAssistantNative.startWorkManagerGeminiSession) {
        await VoiceAssistantNative.startWorkManagerGeminiSession();
      }
    } catch (e) {
      console.warn('WorkManager Gemini session start error:', e);
    }
  }
};

export const stopWorkManagerGeminiSession = async () => {
  if (isAndroidNative()) {
    try {
      const { VoiceAssistantNative } = window as any;
      if (VoiceAssistantNative && VoiceAssistantNative.stopWorkManagerGeminiSession) {
        await VoiceAssistantNative.stopWorkManagerGeminiSession();
      }
    } catch (e) {
      console.warn('WorkManager Gemini session stop error:', e);
    }
  }
};
