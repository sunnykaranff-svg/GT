import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TranscriptItem, AuraTheme } from '../types';
import { AURA_THEMES } from '../lib/themes';
import { X, Trash2, Captions, User, Sparkles } from 'lucide-react';

interface SubtitlesOverlayProps {
  isOpen: boolean;
  transcripts: TranscriptItem[];
  theme: AuraTheme;
  onClose: () => void;
  onClear: () => void;
}

export const SubtitlesOverlay: React.FC<SubtitlesOverlayProps> = ({
  isOpen,
  transcripts,
  theme,
  onClose,
  onClear,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const themeConfig = AURA_THEMES[theme] || AURA_THEMES['cyberpunk-pink'];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [transcripts]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 100 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 100 }}
        className="fixed bottom-20 sm:bottom-24 left-1/2 -translate-x-1/2 z-30 w-full max-w-lg px-3 sm:px-4"
      >
        <div 
          style={{ 
            borderColor: themeConfig.primary + '70',
            boxShadow: `0 0 35px ${themeConfig.primary}30, inset 0 0 20px rgba(0,0,0,0.8)`
          }}
          className="bg-black/95 border rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.9)] backdrop-blur-3xl flex flex-col max-h-56 sm:max-h-72 overflow-hidden relative"
        >
          <div className="absolute inset-0 scanlines opacity-20 pointer-events-none" />

          {/* Header */}
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-zinc-800/80 bg-zinc-950/80 z-10">
            <div className="flex items-center space-x-2">
              <Captions style={{ color: themeConfig.primary }} className="w-4 h-4 animate-pulse" />
              <span className="text-xs font-mono font-bold tracking-wider uppercase text-zinc-100">
                HUD Voice Transcript Stream
              </span>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={onClear}
                className="p-1 rounded text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
                title="Clear transcripts"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={onClose}
                className="p-1 rounded text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Subtitles Body */}
          <div ref={scrollRef} className="p-4 overflow-y-auto space-y-3 max-h-56 z-10">
            {transcripts.length === 0 ? (
              <p className="text-xs font-mono text-zinc-500 text-center py-6">
                No voice transcriptions yet. Speak into your mic or listen to GT!
              </p>
            ) : (
              transcripts.map((t) => (
                <div
                  key={t.id}
                  className={`flex flex-col space-y-1 ${
                    t.sender === 'gt30' ? 'items-start' : 'items-end'
                  }`}
                >
                  <div className="flex items-center space-x-1.5 text-[10px] font-mono text-zinc-400">
                    {t.sender === 'gt30' ? (
                      <>
                        <Sparkles className="w-3 h-3 text-pink-400" />
                        <span style={{ color: themeConfig.primary }} className="font-black text-xs tracking-widest uppercase">
                          GT
                        </span>
                      </>
                    ) : (
                      <>
                        <User className="w-3 h-3 text-cyan-400" />
                        <span className="text-cyan-400 font-bold tracking-wider">BOSS OMI</span>
                      </>
                    )}
                    <span>•</span>
                    <span>{new Date(t.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                  </div>

                  <div
                    className={`px-3.5 py-2 rounded-2xl text-xs max-w-[85%] leading-relaxed ${
                      t.sender === 'gt30'
                        ? 'bg-zinc-900/90 border border-zinc-800 text-zinc-100 rounded-tl-sm shadow-md'
                        : 'bg-cyan-950/70 border border-cyan-700/60 text-cyan-100 rounded-tr-sm shadow-md'
                    }`}
                  >
                    {t.text}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
