import React from 'react';
import { UserSettings, VoiceName, AuraTheme } from '../types';
import { AURA_THEMES } from '../lib/themes';
import { X, Volume2, Mic, Palette, Sparkles, Check, Cpu, Trash2 } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  settings: UserSettings;
  onUpdateSettings: (newSettings: Partial<UserSettings>) => void;
  onClose: () => void;
  onClearSession?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  settings,
  onUpdateSettings,
  onClose,
  onClearSession,
}) => {
  if (!isOpen) return null;

  const currentTheme = AURA_THEMES[settings.theme] || AURA_THEMES['cyberpunk-pink'];

  const voices: { id: VoiceName; label: string; desc: string }[] = [
    { id: 'Kore', label: 'Kore (Default)', desc: 'High energy, clear, sassy female voice' },
    { id: 'Aoede', label: 'Aoede', desc: 'Expressive, playful, confident female' },
    { id: 'Zephyr', label: 'Zephyr', desc: 'Articulate, sleek, charming voice' },
    { id: 'Puck', label: 'Puck', desc: 'Witty, upbeat, energetic voice' },
    { id: 'Fenrir', label: 'Fenrir', desc: 'Deep, bold, resonant voice' },
    { id: 'Charon', label: 'Charon', desc: 'Smooth, relaxed voice' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-2xl">
      <div 
        style={{ borderColor: currentTheme.primary + '50' }}
        className="w-full max-w-md bg-black border rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.95)] overflow-hidden flex flex-col max-h-[90vh] relative"
      >
        <div className="absolute inset-0 scanlines opacity-15 pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800/80 bg-zinc-950/80 z-10">
          <div className="flex items-center space-x-2">
            <Cpu style={{ color: currentTheme.primary }} className="w-5 h-5 animate-pulse" />
            <h2 className="text-sm font-mono font-bold tracking-wider text-zinc-100 uppercase">
              GT System Configuration
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto space-y-6 text-sm text-zinc-300 z-10">
          {/* Voice Selection */}
          <div>
            <label className="flex items-center space-x-2 text-xs font-mono font-bold text-zinc-400 uppercase tracking-wider mb-3">
              <Volume2 className="w-4 h-4 text-pink-400" />
              <span>Voice Synthesizer Model</span>
            </label>

            <div className="grid grid-cols-1 gap-2">
              {voices.map((v) => (
                <button
                  key={v.id}
                  onClick={() => onUpdateSettings({ voice: v.id })}
                  className={`flex items-center justify-between p-3 rounded-xl border text-left transition ${
                    settings.voice === v.id
                      ? 'bg-zinc-900/90 border-pink-500 text-white shadow-lg'
                      : 'bg-zinc-900/30 border-zinc-800/80 text-zinc-400 hover:bg-zinc-900/60'
                  }`}
                >
                  <div>
                    <p className="font-mono font-bold text-xs text-zinc-200">{v.label}</p>
                    <p className="text-[11px] text-zinc-500">{v.desc}</p>
                  </div>
                  {settings.voice === v.id && <Check className="w-4 h-4 text-pink-500" />}
                </button>
              ))}
            </div>
          </div>

          {/* Theme Selector */}
          <div>
            <label className="flex items-center space-x-2 text-xs font-mono font-bold text-zinc-400 uppercase tracking-wider mb-3">
              <Palette className="w-4 h-4 text-cyan-400" />
              <span>Futuristic HUD Theme</span>
            </label>

            <div className="grid grid-cols-2 gap-2.5">
              {Object.values(AURA_THEMES).map((t) => (
                <button
                  key={t.id}
                  onClick={() => onUpdateSettings({ theme: t.id as AuraTheme })}
                  style={{
                    borderColor: settings.theme === t.id ? t.primary : 'rgba(255,255,255,0.08)',
                    boxShadow: settings.theme === t.id ? `0 0 15px ${t.glow}` : 'none',
                  }}
                  className={`flex items-center space-x-2.5 p-3 rounded-xl border text-xs font-bold text-left transition-all ${
                    settings.theme === t.id
                      ? 'bg-zinc-900 text-white'
                      : 'bg-zinc-950/60 text-zinc-400 hover:bg-zinc-900/60 hover:text-zinc-200'
                  }`}
                >
                  <span
                    style={{ backgroundColor: t.primary, boxShadow: `0 0 10px ${t.primary}` }}
                    className="w-4 h-4 rounded-full shadow-sm shrink-0"
                  />
                  <span className="truncate">{t.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Microphone Options */}
          <div>
            <label className="flex items-center space-x-2 text-xs font-mono font-bold text-zinc-400 uppercase tracking-wider mb-3">
              <Mic className="w-4 h-4 text-amber-400" />
              <span>Audio Controls</span>
            </label>

            <div className="space-y-3 bg-zinc-900/40 border border-zinc-800/80 rounded-xl p-3.5">
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <p className="font-mono font-bold text-xs text-zinc-200">Noise Suppression</p>
                  <p className="text-[11px] text-zinc-500">Filter background static noise</p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.micNoiseSuppression}
                  onChange={(e) => onUpdateSettings({ micNoiseSuppression: e.target.checked })}
                  className="w-4 h-4 rounded accent-pink-500 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer border-t border-zinc-800 pt-2.5">
                <div>
                  <p className="font-mono font-bold text-xs text-zinc-200">Live Voice Subtitles</p>
                  <p className="text-[11px] text-zinc-500">Display spoken text in HUD drawer</p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.enableSubtitles}
                  onChange={(e) => onUpdateSettings({ enableSubtitles: e.target.checked })}
                  className="w-4 h-4 rounded accent-pink-500 cursor-pointer"
                />
              </label>
            </div>
          </div>

          {/* Session Management */}
          {onClearSession && (
            <div>
              <label className="flex items-center space-x-2 text-xs font-mono font-bold text-zinc-400 uppercase tracking-wider mb-3">
                <Trash2 className="w-4 h-4 text-red-400" />
                <span>Session Management</span>
              </label>

              <div className="bg-red-950/20 border border-red-900/50 rounded-xl p-3.5 flex items-center justify-between gap-3">
                <div>
                  <p className="font-mono font-bold text-xs text-zinc-200">Clear Session & Reset</p>
                  <p className="text-[11px] text-zinc-400">Disconnects active session and clears transcripts & tool logs</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClearSession();
                    onClose();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-red-900/80 hover:bg-red-800 text-white font-mono text-xs font-bold transition-all shadow-md active:scale-95 flex items-center space-x-1.5 shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear Session</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-zinc-800 bg-zinc-950/80 flex justify-end z-10">
          <button
            onClick={onClose}
            style={{ backgroundColor: currentTheme.primary }}
            className="px-5 py-2 rounded-xl text-black font-mono font-extrabold text-xs shadow-xl transition hover:opacity-90 active:scale-95 uppercase tracking-wider"
          >
            Apply & Save
          </button>
        </div>
      </div>
    </div>
  );
};
