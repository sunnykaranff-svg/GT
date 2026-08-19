import React from 'react';
import { motion } from 'motion/react';
import { SessionState, AuraTheme, ExpressionType } from '../types';
import { AURA_THEMES } from '../lib/themes';
import { sfx } from '../lib/soundFx';
import { 
  Activity, 
  Cpu, 
  Wifi, 
  Zap, 
  Radio, 
  ShieldCheck, 
  Heart, 
  Flame, 
  Sparkles, 
  Smile, 
  Gauge, 
  Volume2 
} from 'lucide-react';

interface HUDTelemetryProps {
  state: SessionState;
  theme: AuraTheme;
  micVolume: number;
  speakerVolume: number;
  expression: ExpressionType;
  onSelectExpression: (exp: ExpressionType) => void;
}

export const HUDTelemetry: React.FC<HUDTelemetryProps> = ({
  state,
  theme,
  micVolume,
  speakerVolume,
  expression,
  onSelectExpression,
}) => {
  const themeConfig = AURA_THEMES[theme] || AURA_THEMES['cyberpunk-pink'];
  const activeVol = state === 'speaking' ? speakerVolume : state === 'listening' ? micVolume : 0.05;

  const handleMoodClick = (exp: ExpressionType) => {
    sfx.playClick();
    if (exp === 'heart_beat') sfx.playSparkle();
    if (exp === 'sassy_pulse') sfx.playSassyLaugh();
    if (exp === 'sparkle_burst') sfx.playSparkle();
    onSelectExpression(exp);
    setTimeout(() => {
      onSelectExpression('normal');
    }, 4000);
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-2 hidden lg:grid grid-cols-12 gap-4 items-center pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 z-10">
      {/* Left HUD Panel: Neural Frequency & Audio VU Analyzer */}
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8 }}
        style={{ borderColor: themeConfig.primary + '35' }}
        className="col-span-3 bg-black/85 border rounded-2xl p-3.5 backdrop-blur-2xl shadow-[0_0_30px_rgba(0,0,0,0.8)] pointer-events-auto flex flex-col space-y-3 relative overflow-hidden"
      >
        {/* Corner HUD reticle */}
        <div className="absolute top-1.5 left-2 text-[8px] font-mono text-zinc-600 uppercase tracking-widest">
          [ AUD.TEL // 01 ]
        </div>

        <div className="pt-2 flex items-center justify-between border-b border-zinc-800/80 pb-2">
          <div className="flex items-center space-x-1.5">
            <Gauge style={{ color: themeConfig.primary }} className="w-3.5 h-3.5 animate-pulse" />
            <span className="text-[11px] font-mono font-black tracking-wider text-zinc-200 uppercase">
              Audio Telemetry
            </span>
          </div>
          <span 
            style={{ color: themeConfig.primary }}
            className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800"
          >
            24kHz PCM
          </span>
        </div>

        {/* Dynamic Frequency Graphic Equalizer Bars */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[9px] font-mono text-zinc-400">
            <span>FREQ SPECTRUM</span>
            <span>{Math.round(activeVol * 100)}% GAIN</span>
          </div>
          <div className="flex items-end justify-between h-14 bg-zinc-950/80 rounded-xl p-1.5 border border-zinc-900">
            {Array.from({ length: 14 }).map((_, i) => {
              const heightPct = Math.min(100, Math.max(12, Math.sin(i * 0.8 + activeVol * 8) * 45 + activeVol * 75 + 15));
              return (
                <div
                  key={i}
                  className="w-1.5 rounded-t-sm transition-all duration-75"
                  style={{
                    height: `${heightPct}%`,
                    backgroundColor: i > 10 ? '#ef4444' : i > 7 ? '#f59e0b' : themeConfig.primary,
                    boxShadow: `0 0 6px ${themeConfig.primary}50`,
                  }}
                />
              );
            })}
          </div>
        </div>

        {/* Real-time System Metrics */}
        <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
          <div className="p-2 rounded-xl bg-zinc-950/80 border border-zinc-850 flex flex-col">
            <span className="text-zinc-500 text-[8px]">NEURAL STATE</span>
            <span style={{ color: themeConfig.primary }} className="font-bold uppercase truncate">
              {state}
            </span>
          </div>
          <div className="p-2 rounded-xl bg-zinc-950/80 border border-zinc-850 flex flex-col">
            <span className="text-zinc-500 text-[8px]">LATENCY</span>
            <span className="text-emerald-400 font-bold">14ms FAST</span>
          </div>
        </div>
      </motion.div>

      {/* Spacer for Center Core Visualizer */}
      <div className="col-span-6 pointer-events-none" />

      {/* Right HUD Panel: Neural Mood Matrix & Interactive Reaction Controls */}
      <motion.div
        initial={{ opacity: 0, x: 30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8 }}
        style={{ borderColor: themeConfig.primary + '35' }}
        className="col-span-3 bg-black/85 border rounded-2xl p-3.5 backdrop-blur-2xl shadow-[0_0_30px_rgba(0,0,0,0.8)] pointer-events-auto flex flex-col space-y-3 relative overflow-hidden"
      >
        {/* Corner HUD reticle */}
        <div className="absolute top-1.5 right-2 text-[8px] font-mono text-zinc-600 uppercase tracking-widest">
          [ MOOD.CORE // 02 ]
        </div>

        <div className="pt-2 flex items-center justify-between border-b border-zinc-800/80 pb-2">
          <div className="flex items-center space-x-1.5">
            <Zap style={{ color: themeConfig.primary }} className="w-3.5 h-3.5 animate-pulse" />
            <span className="text-[11px] font-mono font-black tracking-wider text-zinc-200 uppercase">
              Mood Matrix
            </span>
          </div>
          <span className="text-[9px] font-mono font-bold text-amber-400 bg-amber-950/50 border border-amber-800/60 px-1.5 py-0.5 rounded">
            BOSS OMI
          </span>
        </div>

        {/* Emotion Trigger Buttons */}
        <div className="space-y-1.5">
          <span className="text-[9px] font-mono text-zinc-400">EXPRESSION OVERRIDES:</span>
          <div className="grid grid-cols-2 gap-1.5">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => handleMoodClick('sassy_pulse')}
              className={`p-2 rounded-xl border text-[10px] font-mono font-bold flex items-center space-x-1.5 transition ${
                expression === 'sassy_pulse'
                  ? 'bg-red-950/80 border-red-500 text-red-300 shadow-[0_0_12px_rgba(239,68,68,0.4)]'
                  : 'bg-zinc-950/80 border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-700'
              }`}
            >
              <Flame className="w-3.5 h-3.5 text-red-500" />
              <span>Sassy</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => handleMoodClick('heart_beat')}
              className={`p-2 rounded-xl border text-[10px] font-mono font-bold flex items-center space-x-1.5 transition ${
                expression === 'heart_beat'
                  ? 'bg-pink-950/80 border-pink-500 text-pink-300 shadow-[0_0_12px_rgba(255,0,127,0.4)]'
                  : 'bg-zinc-950/80 border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-700'
              }`}
            >
              <Heart className="w-3.5 h-3.5 text-pink-500 fill-pink-500" />
              <span>Love</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => handleMoodClick('flirty_wink')}
              className={`p-2 rounded-xl border text-[10px] font-mono font-bold flex items-center space-x-1.5 transition ${
                expression === 'flirty_wink'
                  ? 'bg-purple-950/80 border-purple-500 text-purple-300 shadow-[0_0_12px_rgba(168,85,247,0.4)]'
                  : 'bg-zinc-950/80 border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-700'
              }`}
            >
              <Smile className="w-3.5 h-3.5 text-purple-400" />
              <span>Flirty</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => handleMoodClick('sparkle_burst')}
              className={`p-2 rounded-xl border text-[10px] font-mono font-bold flex items-center space-x-1.5 transition ${
                expression === 'sparkle_burst'
                  ? 'bg-amber-950/80 border-amber-500 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.4)]'
                  : 'bg-zinc-950/80 border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-700'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Star</span>
            </motion.button>
          </div>
        </div>

        {/* Security / Neural Shield status */}
        <div className="p-2 rounded-xl bg-zinc-950/80 border border-zinc-850 flex items-center justify-between text-[10px] font-mono">
          <div className="flex items-center space-x-1.5 text-cyan-400">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span className="font-bold">Neural Shield</span>
          </div>
          <span className="text-zinc-400 text-[9px]">ENCRYPTED</span>
        </div>
      </motion.div>
    </div>
  );
};
