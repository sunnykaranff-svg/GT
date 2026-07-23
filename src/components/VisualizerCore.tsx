import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { SessionState, AuraTheme, ExpressionType } from '../types';
import { AURA_THEMES } from '../lib/themes';
import { Sparkles, Heart, Zap, Flame, Smile, Crown, Radio, Activity } from 'lucide-react';

interface VisualizerCoreProps {
  state: SessionState;
  theme: AuraTheme;
  micVolume: number;
  speakerVolume: number;
  expression: ExpressionType;
  onPowerClick: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  life: number;
  maxLife: number;
  hueOffset: number;
}

interface Ripple {
  radius: number;
  maxRadius: number;
  alpha: number;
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
  const particlesRef = useRef<Particle[]>([]);
  const ripplesRef = useRef<Ripple[]>([]);
  const prevStateRef = useRef<SessionState>(state);
  
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const themeConfig = AURA_THEMES[theme] || AURA_THEMES['cyberpunk-pink'];

  // Trigger shockwave ripple when state changes
  useEffect(() => {
    if (prevStateRef.current !== state) {
      ripplesRef.current.push({
        radius: 40,
        maxRadius: 180,
        alpha: 0.9,
      });
      prevStateRef.current = state;
    }
  }, [state]);

  // Touch / Pointer tilt handler for 3D parallax feel
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
    const y = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);
    setTilt({ x: x * 15, y: -y * 15 });
  };

  const handlePointerLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  const handleCoreClick = () => {
    ripplesRef.current.push({
      radius: 30,
      maxRadius: 200,
      alpha: 1.0,
    });
    onPowerClick();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let rotation1 = 0;
    let rotation2 = 0;
    let rotation3 = 0;
    let radarAngle = 0;

    // Initialize orbiting HUD particles
    particlesRef.current = Array.from({ length: 45 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const dist = 60 + Math.random() * 80;
      return {
        x: 200 + Math.cos(angle) * dist,
        y: 200 + Math.sin(angle) * dist,
        vx: (Math.random() - 0.5) * 0.9,
        vy: (Math.random() - 0.5) * 0.9,
        radius: Math.random() * 2.2 + 0.8,
        alpha: Math.random() * 0.8 + 0.2,
        life: Math.random() * 120,
        maxLife: 100 + Math.random() * 100,
        hueOffset: (Math.random() - 0.5) * 30,
      };
    });

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const baseRadius = Math.min(centerX, centerY) * 0.40;

      // Active volume level
      const vol = state === 'speaking' ? speakerVolume : state === 'listening' ? micVolume : 0.08;
      const dynamicRadius = baseRadius + vol * 42;

      // Increment rotation speeds
      rotation1 += 0.015;
      rotation2 -= 0.022;
      rotation3 += 0.008;
      radarAngle += 0.03;

      // --- 1. Ambient Background Particles Orbiting ---
      particlesRef.current.forEach((p) => {
        p.life += 1;
        p.x += p.vx * (1 + vol * 3);
        p.y += p.vy * (1 + vol * 3);

        const distFromCenter = Math.hypot(p.x - centerX, p.y - centerY);
        if (p.life > p.maxLife || distFromCenter > 180 || distFromCenter < 30) {
          const ang = Math.random() * Math.PI * 2;
          const rad = 50 + Math.random() * 100;
          p.x = centerX + Math.cos(ang) * rad;
          p.y = centerY + Math.sin(ang) * rad;
          p.life = 0;
          p.alpha = Math.random() * 0.8 + 0.2;
        }

        ctx.fillStyle = themeConfig.primary;
        ctx.globalAlpha = p.alpha * (1 - p.life / p.maxLife);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1.0;

      // --- 2. Outer Bloom & Radial Neon Glow ---
      const glowGradient = ctx.createRadialGradient(
        centerX,
        centerY,
        baseRadius * 0.3,
        centerX,
        centerY,
        dynamicRadius + 80
      );
      glowGradient.addColorStop(0, themeConfig.primary + '99');
      glowGradient.addColorStop(0.4, themeConfig.secondary + '40');
      glowGradient.addColorStop(1, 'transparent');

      ctx.fillStyle = glowGradient;
      ctx.beginPath();
      ctx.arc(centerX, centerY, dynamicRadius + 85, 0, Math.PI * 2);
      ctx.fill();

      // --- 3. Holographic Radar Sweep Line ---
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(radarAngle);
      const radarGrad = ctx.createLinearGradient(0, 0, baseRadius + 75, 0);
      radarGrad.addColorStop(0, 'transparent');
      radarGrad.addColorStop(0.8, themeConfig.primary + '30');
      radarGrad.addColorStop(1, themeConfig.primary + '90');

      ctx.fillStyle = radarGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, baseRadius + 75, 0, Math.PI * 0.25);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // --- 4. Rotating HUD Ring 1 (Tick Marks & Notches) ---
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(rotation1);
      ctx.strokeStyle = themeConfig.primary + '77';
      ctx.lineWidth = 1.5;

      const ring1Radius = baseRadius + 22 + vol * 12;
      ctx.beginPath();
      ctx.arc(0, 0, ring1Radius, 0, Math.PI * 2);
      ctx.stroke();

      // Draw HUD Notches on Ring 1
      const ticks = 36;
      for (let i = 0; i < ticks; i++) {
        const angle = (i / ticks) * Math.PI * 2;
        const tickLen = i % 3 === 0 ? 8 : 4;
        const x1 = Math.cos(angle) * ring1Radius;
        const y1 = Math.sin(angle) * ring1Radius;
        const x2 = Math.cos(angle) * (ring1Radius + tickLen);
        const y2 = Math.sin(angle) * (ring1Radius + tickLen);

        ctx.strokeStyle = i % 3 === 0 ? themeConfig.primary : themeConfig.secondary + '66';
        ctx.lineWidth = i % 3 === 0 ? 2 : 1;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      ctx.restore();

      // --- 5. Rotating HUD Ring 2 (Dashed Hexagonal / Tech Arc) ---
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(rotation2);
      ctx.strokeStyle = themeConfig.secondary;
      ctx.lineWidth = 2;
      ctx.setLineDash([15, 10, 5, 10]);

      const ring2Radius = baseRadius + 42 + vol * 18;
      ctx.beginPath();
      ctx.arc(0, 0, ring2Radius, 0, Math.PI * 1.6);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // --- 6. Rotating HUD Ring 3 (Outer Laser Segments) ---
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(rotation3);
      ctx.strokeStyle = themeConfig.primary + 'cc';
      ctx.lineWidth = 1.5;

      const ring3Radius = baseRadius + 60 + vol * 24;
      ctx.beginPath();
      ctx.arc(0, 0, ring3Radius, 0, Math.PI * 0.4);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, ring3Radius, Math.PI, Math.PI * 1.4);
      ctx.stroke();
      ctx.restore();

      // --- 7. Live Equalizer Waveform Lines ---
      const bars = 72;
      ctx.strokeStyle = themeConfig.primary;
      ctx.lineWidth = 2.2;

      for (let i = 0; i < bars; i++) {
        const angle = (i / bars) * Math.PI * 2 + rotation1;
        const wave = Math.sin(i * 5 + rotation1 * 9) * (vol * 24) + Math.cos(i * 3 - rotation2 * 4) * (vol * 14);
        const barLength = Math.max(5, 10 + wave + vol * 65);

        const x1 = centerX + Math.cos(angle) * (baseRadius + 6);
        const y1 = centerY + Math.sin(angle) * (baseRadius + 6);
        const x2 = centerX + Math.cos(angle) * (baseRadius + 6 + barLength);
        const y2 = centerY + Math.sin(angle) * (baseRadius + 6 + barLength);

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }

      // --- 8. Shockwave Ripples Render & Physics ---
      ripplesRef.current.forEach((r, idx) => {
        r.radius += 4;
        r.alpha -= 0.02;

        if (r.alpha > 0) {
          ctx.strokeStyle = themeConfig.primary;
          ctx.lineWidth = 2.5;
          ctx.globalAlpha = r.alpha;
          ctx.beginPath();
          ctx.arc(centerX, centerY, r.radius, 0, Math.PI * 2);
          ctx.stroke();
        }
      });
      ripplesRef.current = ripplesRef.current.filter((r) => r.alpha > 0);
      ctx.globalAlpha = 1.0;

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [state, themeConfig, micVolume, speakerVolume]);

  const getStateLabel = () => {
    switch (state) {
      case 'disconnected':
        return 'TAP CORE TO AWAKEN GT';
      case 'connecting':
        return 'BOOTING GT OS ENGINE...';
      case 'listening':
        return 'LISTENING FOR VOICE...';
      case 'thinking':
        return 'PROCESSING INTELLECT...';
      case 'speaking':
        return 'GT VOICE TRANSMISSION';
      case 'interrupted':
        return 'OOH, OKAY BOSS!';
      case 'error':
        return 'NEURAL ERROR - TAP TO RESTART';
      default:
        return 'READY FOR COMMANDS';
    }
  };

  return (
    <div className="relative flex flex-col items-center justify-center my-auto py-2 sm:py-4 w-full max-w-md mx-auto">
      {/* Boss Status Badge Indicator */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-2 sm:mb-3 flex items-center space-x-1.5 px-3.5 py-1 rounded-full bg-black/80 border border-amber-500/50 text-[10px] sm:text-[11px] font-mono text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.3)] backdrop-blur-xl group cursor-default"
      >
        <Crown className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
        <span className="tracking-wider uppercase font-bold text-amber-300 neon-text-gold">
          BOSS MODE: OMI RAJA RAJ
        </span>
        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
      </motion.div>

      {/* Visual Canvas Engine Container with 3D Parallax Tilt */}
      <motion.div
        style={{
          rotateX: tilt.y,
          rotateY: tilt.x,
          transformStyle: 'preserve-3d',
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="relative flex items-center justify-center w-72 h-72 xs:w-80 xs:h-80 sm:w-96 sm:h-96 md:w-[26rem] md:h-[26rem] cursor-pointer"
        onClick={handleCoreClick}
      >
        <canvas
          ref={canvasRef}
          width={400}
          height={400}
          className="absolute inset-0 w-full h-full pointer-events-none z-0"
        />

        {/* Central Core Holographic Sphere */}
        <motion.div
          animate={{
            scale:
              state === 'speaking'
                ? [1, 1.12 + speakerVolume * 0.25, 1]
                : state === 'listening'
                ? [1, 1.08 + micVolume * 0.2, 1]
                : state === 'thinking'
                ? [0.94, 1.06, 0.94]
                : [1, 1.04, 1],
            rotate: state === 'connecting' ? 360 : 0,
          }}
          transition={{
            duration: state === 'thinking' ? 0.6 : 2.2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{
            boxShadow: `0 0 70px ${themeConfig.glow}, inset 0 0 35px ${themeConfig.primary}60`,
            borderColor: themeConfig.primary,
          }}
          className="relative z-10 flex items-center justify-center w-36 h-36 xs:w-40 xs:h-40 sm:w-48 sm:h-48 md:w-52 md:h-52 rounded-full border-2 bg-black/95 backdrop-blur-2xl transition-all duration-500 overflow-hidden group shadow-2xl"
        >
          {/* Inner Grid & Cyber Scanlines */}
          <div className="absolute inset-0 cyber-grid opacity-30" />
          <div className="absolute inset-0 scanlines opacity-20 pointer-events-none" />

          {/* Core Visual State Icon / Expression */}
          <div className="relative z-10 flex flex-col items-center justify-center text-center p-2">
            <AnimatePresence mode="wait">
              {expression === 'heart_beat' ? (
                <motion.div key="heart" initial={{ scale: 0 }} animate={{ scale: [1, 1.35, 1] }} exit={{ scale: 0 }} transition={{ repeat: 3 }}>
                  <Heart className="w-12 h-12 sm:w-14 sm:h-14 text-pink-500 fill-pink-500 drop-shadow-[0_0_25px_#ff007f]" />
                </motion.div>
              ) : expression === 'sparkle_burst' ? (
                <motion.div key="sparkle" initial={{ rotate: 0, scale: 0.5 }} animate={{ rotate: 180, scale: 1.3 }} exit={{ scale: 0 }}>
                  <Sparkles className="w-12 h-12 sm:w-14 sm:h-14 text-amber-400 drop-shadow-[0_0_25px_#fbbf24]" />
                </motion.div>
              ) : expression === 'sassy_pulse' ? (
                <motion.div key="sassy" initial={{ scale: 0.8 }} animate={{ scale: [1, 1.25, 1] }} exit={{ scale: 0 }}>
                  <Flame className="w-12 h-12 sm:w-14 sm:h-14 text-red-500 drop-shadow-[0_0_25px_#ef4444]" />
                </motion.div>
              ) : expression === 'flirty_wink' ? (
                <motion.div key="wink" initial={{ scale: 0.8 }} animate={{ scale: 1.15 }} exit={{ scale: 0 }}>
                  <Smile className="w-12 h-12 sm:w-14 sm:h-14 text-purple-400 drop-shadow-[0_0_25px_#a855f7]" />
                </motion.div>
              ) : (
                <motion.div key="default" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <Zap
                    style={{ color: themeConfig.primary }}
                    className={`w-12 h-12 sm:w-14 sm:h-14 drop-shadow-[0_0_30px_${themeConfig.primary}] transition-all duration-300 ${
                      state === 'speaking' || state === 'listening' ? 'animate-pulse' : ''
                    }`}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <span 
              style={{ color: themeConfig.primary }}
              className="mt-1 text-2xl sm:text-3xl font-black font-mono tracking-widest uppercase drop-shadow-[0_0_15px_rgba(255,255,255,0.4)]"
            >
              GT
            </span>
          </div>

          {/* Liquid Touch Glow Overlay */}
          <div
            style={{ backgroundColor: themeConfig.primary }}
            className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity rounded-full pointer-events-none"
          />
        </motion.div>
      </motion.div>

      {/* Futuristic HUD Status Pill */}
      <motion.div
        key={state}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-3 sm:mt-4 flex flex-col items-center text-center space-y-1.5"
      >
        <div className="flex items-center space-x-2 px-4 py-1.5 rounded-full bg-black/90 border border-zinc-800 backdrop-blur-2xl shadow-2xl">
          <Activity 
            style={{ color: themeConfig.primary }} 
            className="w-3.5 h-3.5 animate-pulse" 
          />
          <span 
            style={{ color: themeConfig.primary }}
            className="text-xs font-mono font-bold tracking-widest uppercase"
          >
            {getStateLabel()}
          </span>
        </div>

        <p className="text-[11px] sm:text-xs text-zinc-400 max-w-xs font-sans px-2">
          {state === 'disconnected'
            ? 'Touch HUD core to establish high-speed audio link.'
            : state === 'speaking'
            ? 'GT Voice Output Active - 24kHz Uncompressed HQ.'
            : state === 'listening'
            ? 'Microphone Stream Active - Echo Cancelled.'
            : 'Gemini 3.1 Flash Neural Model Live.'}
        </p>
      </motion.div>
    </div>
  );
};

