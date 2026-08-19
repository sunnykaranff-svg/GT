import React from 'react';
import { motion } from 'motion/react';
import { SessionState, AuraTheme } from '../types';
import { AURA_THEMES } from '../lib/themes';
import { Mic, MicOff, Power, Square, Captions, Terminal, Sparkles } from 'lucide-react';

interface ControlPanelProps {
  state: SessionState;
  theme: AuraTheme;
  isMuted: boolean;
  showSubtitles: boolean;
  onTogglePower: () => void;
  onToggleMute: () => void;
  onInterrupt: () => void;
  onToggleSubtitles: () => void;
  onOpenCommands: () => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  state,
  theme,
  isMuted,
  showSubtitles,
  onTogglePower,
  onToggleMute,
  onInterrupt,
  onToggleSubtitles,
  onOpenCommands,
}) => {
  const themeConfig = AURA_THEMES[theme] || AURA_THEMES['cyberpunk-pink'];
  const isConnected = state !== 'disconnected' && state !== 'error';

  return (
    <div className="w-full max-w-lg mx-auto px-3 sm:px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-1 sticky bottom-0 z-20">
      <div 
        style={{ borderColor: isConnected ? themeConfig.primary + '50' : 'rgba(255,255,255,0.1)' }}
        className="bg-black/90 border rounded-2xl p-2.5 sm:p-3.5 backdrop-blur-3xl shadow-[0_15px_40px_rgba(0,0,0,0.9)] flex items-center justify-between relative overflow-hidden group"
      >
        {/* Subtle Ambient Bottom Accent Glow */}
        <div 
          style={{ backgroundColor: themeConfig.primary }}
          className="absolute bottom-0 inset-x-0 h-[2px] opacity-80 blur-[1px] group-hover:opacity-100 transition-opacity"
        />

        {/* Left: Mute Microphone Button */}
        <motion.button
          whileHover={{ scale: isConnected ? 1.05 : 1 }}
          whileTap={{ scale: 0.92 }}
          onClick={onToggleMute}
          disabled={!isConnected}
          className={`flex flex-col items-center justify-center p-2.5 sm:p-3 rounded-xl border transition-all ${
            isMuted
              ? 'bg-red-950/70 border-red-700 text-red-300 shadow-[0_0_15px_rgba(239,68,68,0.3)]'
              : 'bg-zinc-900/90 border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-700 hover:bg-zinc-800/90'
          } ${!isConnected ? 'opacity-40 cursor-not-allowed' : 'active:scale-95'}`}
          title={isMuted ? 'Unmute Mic' : 'Mute Mic'}
        >
          {isMuted ? <MicOff className="w-4 h-4 sm:w-5 sm:h-5 text-red-400" /> : <Mic className="w-4 h-4 sm:w-5 sm:h-5" />}
          <span className="text-[9px] sm:text-[10px] font-mono mt-1 font-black tracking-wider">{isMuted ? 'MUTED' : 'MIC ON'}</span>
        </motion.button>

        {/* Center: Main Power / Mic Activation Core Button */}
        <div className="relative flex items-center justify-center">
          {isConnected && (
            <>
              {/* Outer Pulse Shockwave Rings */}
              <motion.div
                animate={{ scale: [1, 1.45, 1.8], opacity: [0.7, 0.3, 0] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
                style={{ borderColor: themeConfig.primary }}
                className="absolute w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 pointer-events-none"
              />
              <motion.div
                animate={{ scale: [1, 1.25, 1], opacity: [0.5, 0.9, 0.5] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                style={{ backgroundColor: themeConfig.primary }}
                className="absolute w-14 h-14 sm:w-16 sm:h-16 rounded-full blur-xl pointer-events-none"
              />
            </>
          )}

          {/* Rotating Conic Gradient Plasma Ring */}
          <div
            style={{
              background: isConnected
                ? `conic-gradient(from 0deg, ${themeConfig.primary}, ${themeConfig.secondary}, #ffffff, ${themeConfig.primary})`
                : 'transparent',
            }}
            className={`absolute inset-[-4px] rounded-full ${isConnected ? 'animate-plasma-spin opacity-80' : 'opacity-0'} pointer-events-none`}
          />

          <motion.button
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.90 }}
            onClick={onTogglePower}
            style={{
              backgroundColor: isConnected ? themeConfig.primary : '#18181b',
              boxShadow: isConnected
                ? `0 0 35px ${themeConfig.glow}, inset 0 0 15px rgba(255,255,255,0.6)`
                : '0 0 20px rgba(0,0,0,0.8)',
            }}
            className="relative z-10 w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center text-zinc-950 font-bold transition-all shadow-2xl border border-white/40 group active:scale-95"
            title={isConnected ? 'Disconnect GT' : 'Start High-Speed Voice Link'}
          >
            {isConnected ? (
              <Power className="w-6 h-6 sm:w-7 sm:h-7 text-black drop-shadow animate-pulse" />
            ) : (
              <Mic className="w-6 h-6 sm:w-7 sm:h-7 text-white group-hover:scale-110 transition-transform" />
            )}
          </motion.button>
        </div>

        {/* Right: GT Commands & Subtitles Buttons */}
        <div className="flex items-center space-x-1.5 sm:space-x-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.92 }}
            onClick={onOpenCommands}
            className="flex flex-col items-center justify-center p-2.5 sm:p-3 rounded-xl bg-pink-950/50 border border-pink-700/70 text-pink-300 hover:text-white hover:bg-pink-900/70 transition shadow-[0_0_15px_rgba(255,0,127,0.25)]"
            title="GT Voice Commands & Triggers"
          >
            <Terminal className="w-4 h-4 sm:w-5 sm:h-5 text-pink-400" />
            <span className="text-[9px] sm:text-[10px] font-mono mt-1 font-black tracking-wider">TRIGGERS</span>
          </motion.button>

          {state === 'speaking' ? (
            <motion.button
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.92 }}
              onClick={onInterrupt}
              className="flex flex-col items-center justify-center p-2.5 sm:p-3 rounded-xl bg-amber-950/90 border border-amber-500 text-amber-300 hover:bg-amber-900 transition shadow-[0_0_20px_rgba(245,158,11,0.4)]"
              title="Interrupt GT"
            >
              <Square className="w-4 h-4 sm:w-5 sm:h-5 fill-amber-300" />
              <span className="text-[9px] sm:text-[10px] font-mono mt-1 font-black tracking-wider">SHH!</span>
            </motion.button>
          ) : (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.92 }}
              onClick={onToggleSubtitles}
              className={`flex flex-col items-center justify-center p-2.5 sm:p-3 rounded-xl border transition-all ${
                showSubtitles
                  ? 'bg-zinc-800 border-zinc-500 text-white shadow-md'
                  : 'bg-zinc-900/90 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
              }`}
              title="Toggle Live Subtitles"
            >
              <Captions className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="text-[9px] sm:text-[10px] font-mono mt-1 font-black tracking-wider">HUD SUB</span>
            </motion.button>
          )}
        </div>
      </div>
    </div>
  );
};
