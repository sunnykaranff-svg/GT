export type SessionState = 'disconnected' | 'connecting' | 'idle' | 'listening' | 'thinking' | 'speaking' | 'interrupted' | 'error';

export type AuraTheme = 'cyberpunk-pink' | 'neon-purple' | 'electric-cyan' | 'emerald-green' | 'sunset-amber' | 'crimson-fire';

export type VoiceName = 'Kore' | 'Aoede' | 'Zephyr' | 'Puck' | 'Fenrir' | 'Charon';

export interface ThemeConfig {
  id: AuraTheme;
  name: string;
  primary: string; // hex
  secondary: string;
  glow: string;
  bgGradient: string;
}

export interface ToolCallData {
  id: string;
  name: string;
  args: Record<string, any>;
  timestamp: number;
  status: 'executing' | 'completed' | 'failed';
  result?: any;
}

export interface TranscriptItem {
  id: string;
  sender: 'user' | 'gt30';
  text: string;
  timestamp: number;
  isFinal?: boolean;
}

export interface TimerData {
  id: string;
  label: string;
  totalSeconds: number;
  remainingSeconds: number;
  isRunning: boolean;
}

export interface UserSettings {
  voice: VoiceName;
  theme: AuraTheme;
  enableSubtitles: boolean;
  enableSoundEffects: boolean;
  micNoiseSuppression: boolean;
  systemPromptPreset: 'sassy_girlfriend' | 'witty_roaster' | 'charming_bestie';
}

export type ExpressionType = 'flirty_wink' | 'sassy_pulse' | 'sparkle_burst' | 'heart_beat' | 'teasing_wave' | 'normal';
