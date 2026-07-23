import React from 'react';
import { motion } from 'motion/react';
import { SessionState, AuraTheme } from '../types';
import { AURA_THEMES } from '../lib/themes';
import { Mic, MicOff, Power, Square, Captions, Terminal } from 'lucide-react';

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
        style={{ borderColor: isConnected ? themeConfig.primary + '40' : 'rgba(255,255,255,0.08)' }}
        className="bg-black/90 border rounded-2xl p-2.5 sm:p-3.5 backdrop-blur-3xl shadow-[0_10px_30px_rgba(0,0,0,0.8)] flex items-center justify-between relative overflow-hidden"
      >
        {/* Subtle Ambient Bottom Accent Glow */}
        <div 
          style={{ backgroundColor: themeConfig.primary }}
          className="absolute bottom-0 inset-x-0 h-[2px] opacity-70 blur-[1px]"
        />

        {/* Left: Mute Microphone Button */}
        <motion.button
          whileTap={{ scale: 0.92 }}
          onClick={onToggleMute}
          disabled={!isConnected}
          className={`flex flex-col items-center justify-center p-2.5 sm:p-3 rounded-xl border transition ${
            isMuted
              ? 'bg-red-950/60 border-red-800 text-red-400'
              : 'bg-zinc-900/80 border-zinc-800/90 text-zinc-300 hover:text-white hover:bg-zinc-800/80'
          } ${!isConnected ? 'opacity-40 cursor-not-allowed' : ''}`}
          title={isMuted ? 'Unmute Mic' : 'Mute Mic'}
        >
          {isMuted ? <MicOff className="w-4 h-4 sm:w-5 sm:h-5" /> : <Mic className="w-4 h-4 sm:w-5 sm:h-5" />}
          <span className="text-[9px] sm:text-[10px] font-mono mt-1 font-bold">{isMuted ? 'MUTED' : 'MIC ON'}</span>
        </motion.button>

        {/* Center: Main Power / Mic Activation Core Button */}
        <div className="relative flex items-center justify-center">
          {isConnected && (
            <motion.div
              animate={{ scale: [1, 1.3, 1], opacity: [0.4, 0.8, 0.4] }}
              transition={{ duration: 2, repeat: Infinity }}
              style={{ backgroundColor: themeConfig.primary }}
              className="absolute w-14 h-14 sm:w-16 sm:h-16 rounded-full blur-lg pointer-events-none"
            />
          )}

          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={onTogglePower}
            style={{
              backgroundColor: isConnected ? themeConfig.primary : '#18181b',
              boxShadow: isConnected
                ? `0 0 30px ${themeConfig.glow}, inset 0 0 10px rgba(255,255,255,0.4)`
                : '0 0 15px rgba(0,0,0,0.8)',
            }}
            className={`relative z-10 w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center text-zinc-950 font-bold transition-transform shadow-2xl border border-white/30`}
            title={isConnected ? 'Disconnect GT30' : 'Start Voice Session'}
          >
            {isConnected ? (
              <Power className="w-6 h-6 sm:w-7 sm:h-7 text-black drop-shadow" />
            ) : (
              <Mic className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
            )}
          </motion.button>
        </div>

        {/* Right: GT Commands & Subtitles Buttons */}
        <div className="flex items-center space-x-1.5 sm:space-x-2">
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={onOpenCommands}
            className="flex flex-col items-center justify-center p-2.5 sm:p-3 rounded-xl bg-pink-950/40 border border-pink-800/60 text-pink-300 hover:text-white hover:bg-pink-900/60 transition"
            title="GT Voice Commands & Triggers"
          >
            <Terminal className="w-4 h-4 sm:w-5 sm:h-5 text-pink-400" />
            <span className="text-[9px] sm:text-[10px] font-mono mt-1 font-bold">TRIGGERS</span>
          </motion.button>

          {state === 'speaking' ? (
            <motion.button
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              whileTap={{ scale: 0.92 }}
              onClick={onInterrupt}
              className="flex flex-col items-center justify-center p-2.5 sm:p-3 rounded-xl bg-amber-950/80 border border-amber-600 text-amber-300 hover:bg-amber-900/90 transition shadow-lg"
              title="Interrupt GT"
            >
              <Square className="w-4 h-4 sm:w-5 sm:h-5 fill-amber-300" />
              <span className="text-[9px] sm:text-[10px] font-mono mt-1 font-bold">SHH!</span>
            </motion.button>
          ) : (
            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={onToggleSubtitles}
              className={`flex flex-col items-center justify-center p-2.5 sm:p-3 rounded-xl border transition ${
                showSubtitles
                  ? 'bg-zinc-800 border-zinc-600 text-white'
                  : 'bg-zinc-900/80 border-zinc-800/90 text-zinc-400 hover:text-zinc-200'
              }`}
              title="Toggle Live Subtitles"
            >
              <Captions className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="text-[9px] sm:text-[10px] font-mono mt-1 font-bold">HUD SUB</span>
            </motion.button>
          )}
        </div>
      </div>
    </div>
  );
};
