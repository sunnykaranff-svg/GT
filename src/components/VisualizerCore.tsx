import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { SessionState, AuraTheme, ExpressionType } from '../types';
import { AURA_THEMES } from '../lib/themes';
import { sfx } from '../lib/soundFx';
import { 
  Sparkles, 
  Heart, 
  Zap, 
  Flame, 
  Smile, 
  Crown, 
  Activity, 
  Waves, 
  BarChart3, 
  AlignVerticalJustifyCenter,
  Radio, 
  Mic, 
  Volume2, 
  Cpu 
} from 'lucide-react';

interface VisualizerCoreProps {
  state: SessionState;
  theme: AuraTheme;
  micVolume: number;
  speakerVolume: number;
  expression: ExpressionType;
  onPowerClick: () => void;
}

export type VisualizerStyle = 'vertical-pillar' | 'fluid-wave' | 'spectrum-bars' | 'quantum-beam';

interface WaveParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
}

export const VisualizerCore: React.FC<VisualizerCoreProps> = ({
  state,
  theme,
  micVolume,
  speakerVolume,
  expression,
  onPowerClick,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<WaveParticle[]>([]);
  const [visStyle, setVisStyle] = useState<VisualizerStyle>('vertical-pillar');
  const themeConfig = AURA_THEMES[theme] || AURA_THEMES['cyberpunk-pink'];

  // Initialize floating audio particles
  useEffect(() => {
    particlesRef.current = Array.from({ length: 45 }, () => ({
      x: Math.random() * 600,
      y: Math.random() * 360,
      vx: (Math.random() - 0.5) * 1.5,
      vy: (Math.random() - 0.5) * 1.8,
      size: Math.random() * 3 + 1,
      alpha: Math.random() * 0.7 + 0.3,
      life: Math.random() * 100,
      maxLife: 80 + Math.random() * 80,
    }));
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let phase = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const width = canvas.width;
      const height = canvas.height;
      const centerX = width / 2;
      const centerY = height / 2;

      const vol = state === 'speaking' ? speakerVolume : state === 'listening' ? micVolume : 0.06;
      const speed = state === 'speaking' ? 0.08 : state === 'listening' ? 0.05 : 0.02;
      phase += speed + vol * 0.12;

      // --- 1. Background Grid & Particles ---
      particlesRef.current.forEach((p) => {
        if (visStyle === 'vertical-pillar') {
          p.y -= (1 + vol * 4);
          p.x += p.vx;
        } else {
          p.x += p.vx * (1 + vol * 3);
          p.y += p.vy * (1 + vol * 3);
        }
        p.life += 1;

        if (p.x < 0 || p.x > width || p.y < 0 || p.y > height || p.life > p.maxLife) {
          p.x = centerX + (Math.random() - 0.5) * (width * 0.7);
          p.y = visStyle === 'vertical-pillar' ? height : centerY + (Math.random() - 0.5) * 80;
          p.life = 0;
          p.alpha = Math.random() * 0.8 + 0.2;
        }

        ctx.fillStyle = themeConfig.primary;
        ctx.globalAlpha = p.alpha * (1 - p.life / p.maxLife);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 + vol * 0.8), 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1.0;

      // --- 2. Render Selected Visualizer Style ---
      if (visStyle === 'vertical-pillar') {
        // === VERTICAL CYBER SONIC MATRIX & DUAL TOWERS ===
        
        // A. Central Vertical Sine Wave Stream (Sonic Spine)
        const verticalWaves = [
          { color: themeConfig.primary, alpha: 0.85, freq: 0.025, amp: 24 + vol * 80, offset: 0, lineWidth: 3.5 },
          { color: themeConfig.secondary, alpha: 0.75, freq: 0.035, amp: 18 + vol * 65, offset: 1.8, lineWidth: 2.5 },
          { color: '#ffffff', alpha: 0.90, freq: 0.045, amp: 12 + vol * 50, offset: 3.6, lineWidth: 1.8 },
        ];

        verticalWaves.forEach((w) => {
          ctx.save();
          ctx.beginPath();
          ctx.strokeStyle = w.color;
          ctx.lineWidth = w.lineWidth;
          ctx.globalAlpha = w.alpha;
          ctx.shadowColor = w.color;
          ctx.shadowBlur = 16;

          for (let y = 0; y <= height; y += 3) {
            const envelope = Math.sin((y / height) * Math.PI);
            const x = centerX + Math.sin(y * w.freq + phase + w.offset) * w.amp * envelope;

            if (y === 0) {
              ctx.moveTo(x, y);
            } else {
              ctx.lineTo(x, y);
            }
          }
          ctx.stroke();
          ctx.restore();
        });

        // B. Dual Flanking Vertical Equalizer LED Pillars (Left & Right)
        const towerSegments = 24;
        const segmentHeight = 7;
        const segmentSpacing = 4;
        const leftTowerX = centerX - 140;
        const rightTowerX = centerX + 120;
        const towerWidth = 20;

        for (let i = 0; i < towerSegments; i++) {
          const y = height - 40 - i * (segmentHeight + segmentSpacing);
          const segProgress = i / towerSegments;
          const activeThreshold = Math.min(1, vol * 2.8 + Math.sin(phase * 2 + i * 0.4) * 0.25 + 0.1);

          const isActive = segProgress <= activeThreshold;
          const color = segProgress > 0.8 ? '#ef4444' : segProgress > 0.5 ? '#f59e0b' : themeConfig.primary;

          // Left Tower Segment
          ctx.save();
          ctx.fillStyle = isActive ? color : 'rgba(255,255,255,0.06)';
          if (isActive) {
            ctx.shadowColor = color;
            ctx.shadowBlur = 8;
          }
          ctx.fillRect(leftTowerX, y, towerWidth, segmentHeight);
          ctx.restore();

          // Right Tower Segment (Mirrored)
          ctx.save();
          ctx.fillStyle = isActive ? color : 'rgba(255,255,255,0.06)';
          if (isActive) {
            ctx.shadowColor = color;
            ctx.shadowBlur = 8;
          }
          ctx.fillRect(rightTowerX, y, towerWidth, segmentHeight);
          ctx.restore();

          // HUD dB Scale tick markers between towers
          if (i % 6 === 0) {
            ctx.fillStyle = 'rgba(255,255,255,0.25)';
            ctx.font = '8px monospace';
            ctx.fillText(`-${towerSegments - i}dB`, leftTowerX - 32, y + 6);
            ctx.fillText(`+${i * 2}VU`, rightTowerX + 26, y + 6);
          }
        }

      } else if (visStyle === 'fluid-wave') {
        // Multi-layered Smooth Sinusoidal Fluid Wave Ribbon
        const waveLayers = [
          { color: themeConfig.primary, alpha: 0.85, freq: 0.018, amp: 28 + vol * 110, offset: 0, lineWidth: 3.5 },
          { color: themeConfig.secondary, alpha: 0.70, freq: 0.024, amp: 22 + vol * 90, offset: 2.1, lineWidth: 2.5 },
          { color: '#ffffff', alpha: 0.90, freq: 0.032, amp: 14 + vol * 75, offset: 4.2, lineWidth: 1.8 },
          { color: themeConfig.primary, alpha: 0.40, freq: 0.012, amp: 35 + vol * 130, offset: 1.2, lineWidth: 5.0 },
        ];

        waveLayers.forEach((w) => {
          ctx.save();
          ctx.beginPath();
          ctx.strokeStyle = w.color;
          ctx.lineWidth = w.lineWidth;
          ctx.globalAlpha = w.alpha;
          ctx.shadowColor = w.color;
          ctx.shadowBlur = 18;

          for (let x = 0; x <= width; x += 3) {
            const envelope = Math.sin((x / width) * Math.PI);
            const y = centerY + Math.sin(x * w.freq + phase + w.offset) * w.amp * envelope;

            if (x === 0) {
              ctx.moveTo(x, y);
            } else {
              ctx.lineTo(x, y);
            }
          }
          ctx.stroke();
          ctx.restore();
        });

      } else if (visStyle === 'spectrum-bars') {
        // Mirrored Cyber Equalizer Graphic Spectrum Bars
        const barCount = 48;
        const barWidth = 6;
        const barSpacing = (width - 40) / barCount;
        const startX = 20;

        for (let i = 0; i < barCount; i++) {
          const x = startX + i * barSpacing;
          const distFromCenter = Math.abs(i - barCount / 2) / (barCount / 2);
          const envelope = 1 - distFromCenter * 0.6;
          
          const noise = Math.sin(i * 0.6 + phase * 2.5) * (vol * 45) + Math.cos(i * 0.3 - phase * 1.5) * (vol * 30);
          const barHeight = Math.max(6, (15 + noise + vol * 120) * envelope);

          const grad = ctx.createLinearGradient(x, centerY - barHeight, x, centerY + barHeight);
          grad.addColorStop(0, themeConfig.primary);
          grad.addColorStop(0.5, '#ffffff');
          grad.addColorStop(1, themeConfig.secondary);

          ctx.fillStyle = grad;
          ctx.shadowColor = themeConfig.primary;
          ctx.shadowBlur = 10;
          ctx.fillRect(x, centerY - barHeight / 2, barWidth, barHeight);

          // Peak hold dot
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(x, centerY - barHeight / 2 - 4, barWidth, 2);
          ctx.fillRect(x, centerY + barHeight / 2 + 2, barWidth, 2);
        }

      } else if (visStyle === 'quantum-beam') {
        // Horizontal Cyber Laser Energy Beam with Resonant Pulses
        ctx.save();
        const beamHeight = 4 + vol * 32;

        const beamGrad = ctx.createLinearGradient(0, centerY - beamHeight, 0, centerY + beamHeight);
        beamGrad.addColorStop(0, 'transparent');
        beamGrad.addColorStop(0.5, themeConfig.primary);
        beamGrad.addColorStop(1, 'transparent');

        ctx.fillStyle = beamGrad;
        ctx.fillRect(0, centerY - beamHeight, width, beamHeight * 2);

        // Core White Laser Center Line
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2 + vol * 4;
        ctx.shadowColor = themeConfig.primary;
        ctx.shadowBlur = 25;
        ctx.beginPath();
        ctx.moveTo(0, centerY);
        ctx.lineTo(width, centerY);
        ctx.stroke();

        // Pulsing Resonance Nodes along the line
        const nodes = 7;
        for (let i = 1; i < nodes; i++) {
          const nx = (width / nodes) * i;
          const nodeRad = 6 + Math.sin(phase * 3 + i) * (vol * 22) + vol * 18;

          ctx.fillStyle = i % 2 === 0 ? themeConfig.primary : themeConfig.secondary;
          ctx.beginPath();
          ctx.arc(nx, centerY, nodeRad, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(nx, centerY, Math.max(2, nodeRad * 0.4), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [state, themeConfig, micVolume, speakerVolume, visStyle]);

  const getStateLabel = () => {
    switch (state) {
      case 'disconnected':
        return 'TAP HUD TO AWAKEN GT';
      case 'connecting':
        return 'ESTABLISHING NEURAL LINK...';
      case 'listening':
        return 'LISTENING FOR BOSS OMI...';
      case 'thinking':
        return 'SYNTHESIZING RESPONSE...';
      case 'speaking':
        return 'GT VOICE TRANSMISSION';
      case 'interrupted':
        return 'INTERRUPT RECEIVED, BOSS!';
      case 'error':
        return 'NEURAL ERROR - TAP TO RETRY';
      default:
        return 'READY FOR COMMANDS';
    }
  };

  return (
    <div className="relative flex flex-col items-center justify-center my-auto py-1 sm:py-3 w-full max-w-2xl mx-auto z-10">
      {/* Top Boss Indicator & Visualizer Layout Switcher */}
      <div className="w-full flex items-center justify-between px-2 sm:px-4 mb-2">
        {/* Boss Badge */}
        <motion.div 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-black/80 border border-amber-500/50 text-[10px] sm:text-[11px] font-mono text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.25)] backdrop-blur-xl"
        >
          <Crown className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
          <span className="tracking-wider uppercase font-bold text-amber-300">
            BOSS MODE: OMI RAJA RAJ
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
        </motion.div>

        {/* Visualizer Mode Toggle Switcher */}
        <div className="flex items-center space-x-1 p-1 rounded-xl bg-black/80 border border-zinc-800 backdrop-blur-xl text-xs font-mono">
          <button
            onClick={() => {
              sfx.playClick();
              setVisStyle('vertical-pillar');
            }}
            style={{
              backgroundColor: visStyle === 'vertical-pillar' ? themeConfig.primary : 'transparent',
              color: visStyle === 'vertical-pillar' ? '#000' : '#a1a1aa',
            }}
            className="px-2.5 py-1 rounded-lg font-bold flex items-center space-x-1 transition"
            title="Vertical Sonic Matrix Pillar"
          >
            <AlignVerticalJustifyCenter className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Vertical</span>
          </button>

          <button
            onClick={() => {
              sfx.playClick();
              setVisStyle('fluid-wave');
            }}
            style={{
              backgroundColor: visStyle === 'fluid-wave' ? themeConfig.primary : 'transparent',
              color: visStyle === 'fluid-wave' ? '#000' : '#a1a1aa',
            }}
            className="px-2.5 py-1 rounded-lg font-bold flex items-center space-x-1 transition"
            title="Fluid Audio Waveform"
          >
            <Waves className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Wave</span>
          </button>

          <button
            onClick={() => {
              sfx.playClick();
              setVisStyle('spectrum-bars');
            }}
            style={{
              backgroundColor: visStyle === 'spectrum-bars' ? themeConfig.primary : 'transparent',
              color: visStyle === 'spectrum-bars' ? '#000' : '#a1a1aa',
            }}
            className="px-2.5 py-1 rounded-lg font-bold flex items-center space-x-1 transition"
            title="Graphic Spectrum Bars"
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Bars</span>
          </button>

          <button
            onClick={() => {
              sfx.playClick();
              setVisStyle('quantum-beam');
            }}
            style={{
              backgroundColor: visStyle === 'quantum-beam' ? themeConfig.primary : 'transparent',
              color: visStyle === 'quantum-beam' ? '#000' : '#a1a1aa',
            }}
            className="px-2.5 py-1 rounded-lg font-bold flex items-center space-x-1 transition"
            title="Quantum Laser Beam"
          >
            <Zap className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Beam</span>
          </button>
        </div>
      </div>

      {/* Main Holographic Audio Deck Container */}
      <motion.div
        whileHover={{ scale: 1.01 }}
        onClick={onPowerClick}
        style={{
          borderColor: themeConfig.primary + '60',
          boxShadow: `0 0 50px ${themeConfig.primary}20, inset 0 0 30px rgba(0,0,0,0.8)`,
        }}
        className="relative w-full h-72 sm:h-80 md:h-[22rem] bg-zinc-950/90 border-2 rounded-3xl backdrop-blur-3xl overflow-hidden cursor-pointer group flex flex-col items-center justify-between p-4"
      >
        {/* Background Grid & Scanlines */}
        <div className="absolute inset-0 cyber-grid opacity-30 pointer-events-none" />
        <div className="absolute inset-0 scanlines opacity-20 pointer-events-none" />

        {/* Ambient Top HUD Telemetry Readouts */}
        <div className="w-full flex items-center justify-between z-10 text-[10px] font-mono text-zinc-500">
          <div className="flex items-center space-x-2">
            <span className="text-emerald-400 font-bold flex items-center space-x-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>{visStyle === 'vertical-pillar' ? 'VERTICAL SONIC MATRIX' : 'LIVE AUDIO MATRIX'}</span>
            </span>
            <span className="text-zinc-700">|</span>
            <span>24kHz 16-BIT PCM</span>
          </div>

          <div className="flex items-center space-x-2">
            <span>SASSY AI CORE</span>
            <span className="text-zinc-700">|</span>
            <span style={{ color: themeConfig.primary }} className="font-bold uppercase">
              {themeConfig.name}
            </span>
          </div>
        </div>

        {/* Dynamic Canvas Visualizer Layer */}
        <canvas
          ref={canvasRef}
          width={640}
          height={320}
          className="absolute inset-0 w-full h-full pointer-events-none z-0"
        />

        {/* Center Floating Holographic Avatar & Reaction Capsule */}
        <div className="relative z-10 my-auto flex flex-col items-center justify-center">
          <motion.div
            animate={{
              scale: state === 'speaking' ? [1, 1.12, 1] : state === 'listening' ? [1, 1.08, 1] : [1, 1.03, 1],
            }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            style={{
              borderColor: themeConfig.primary,
              boxShadow: `0 0 35px ${themeConfig.glow}, inset 0 0 20px ${themeConfig.primary}40`,
            }}
            className="px-6 py-3.5 rounded-2xl bg-black/90 border-2 backdrop-blur-2xl flex items-center space-x-3 shadow-2xl"
          >
            {/* Expression Avatar */}
            <AnimatePresence mode="wait">
              {expression === 'heart_beat' ? (
                <motion.div key="heart" initial={{ scale: 0 }} animate={{ scale: [1, 1.3, 1] }} exit={{ scale: 0 }} transition={{ repeat: Infinity, duration: 1 }}>
                  <Heart className="w-8 h-8 text-pink-500 fill-pink-500 drop-shadow-[0_0_20px_#ff007f]" />
                </motion.div>
              ) : expression === 'sparkle_burst' ? (
                <motion.div key="sparkle" initial={{ rotate: 0 }} animate={{ rotate: 360 }} exit={{ scale: 0 }} transition={{ repeat: Infinity, duration: 3 }}>
                  <Sparkles className="w-8 h-8 text-amber-400 drop-shadow-[0_0_20px_#fbbf24]" />
                </motion.div>
              ) : expression === 'sassy_pulse' ? (
                <motion.div key="sassy" initial={{ scale: 0.8 }} animate={{ scale: [1, 1.25, 1] }} exit={{ scale: 0 }} transition={{ repeat: Infinity, duration: 1 }}>
                  <Flame className="w-8 h-8 text-red-500 fill-red-500 drop-shadow-[0_0_20px_#ef4444]" />
                </motion.div>
              ) : expression === 'flirty_wink' ? (
                <motion.div key="wink" initial={{ scale: 0.8 }} animate={{ scale: 1.15 }} exit={{ scale: 0 }}>
                  <Smile className="w-8 h-8 text-purple-400 drop-shadow-[0_0_20px_#a855f7]" />
                </motion.div>
              ) : (
                <motion.div key="default" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <Zap
                    style={{ color: themeConfig.primary }}
                    className={`w-8 h-8 drop-shadow-[0_0_20px_${themeConfig.primary}] ${
                      state === 'speaking' || state === 'listening' ? 'animate-pulse' : ''
                    }`}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <div className="flex items-center space-x-1.5">
                <h3 
                  style={{ color: themeConfig.primary }}
                  className="font-mono font-black text-xl tracking-widest uppercase"
                >
                  GT
                </h3>
                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-300">
                  v3.1
                </span>
              </div>
              <p className="text-[10px] font-mono text-zinc-400">
                {state === 'speaking' ? 'Voice Active' : state === 'listening' ? 'Mic Active' : 'Tap to toggle'}
              </p>
            </div>
          </motion.div>
        </div>

        {/* Bottom Interactive HUD Status Bar */}
        <div className="w-full flex items-center justify-between z-10 border-t border-zinc-900 pt-2.5">
          <div className="flex items-center space-x-2">
            <Activity style={{ color: themeConfig.primary }} className="w-4 h-4 animate-pulse" />
            <span 
              style={{ color: themeConfig.primary }}
              className="text-xs font-mono font-black tracking-wider uppercase"
            >
              {getStateLabel()}
            </span>
          </div>

          <span className="text-[10px] font-mono text-zinc-500">
            {state === 'speaking'
              ? '24kHz HQ Voice Output'
              : state === 'listening'
              ? 'Mic Stream Active'
              : 'Click Deck to Wake'}
          </span>
        </div>
      </motion.div>
    </div>
  );
};
