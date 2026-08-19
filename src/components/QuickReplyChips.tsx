import React from 'react';
import { motion } from 'motion/react';
import { AuraTheme } from '../types';
import { AURA_THEMES } from '../lib/themes';
import { sfx } from '../lib/soundFx';
import { Sparkles, Music, Zap, MessageSquare, Square, HelpCircle, Send } from 'lucide-react';

interface QuickReplyChipsProps {
  theme: AuraTheme;
  isConnected: boolean;
  onSendQuickReply: (text: string) => void;
}

const QUICK_REPLIES = [
  { label: '⚡ Status Check', text: 'GT, run a quick status check' },
  { label: '💬 Tell Sassy Joke', text: 'GT, tell Boss Omi a sassy joke' },
  { label: '🤖 What can you do?', text: 'GT, what can you do?' },
  { label: '🌐 Open Google', text: 'GT, open google.com' },
];

export const QuickReplyChips: React.FC<QuickReplyChipsProps> = ({
  theme,
  isConnected,
  onSendQuickReply,
}) => {
  const themeConfig = AURA_THEMES[theme] || AURA_THEMES['cyberpunk-pink'];

  const handleChipClick = (text: string) => {
    sfx.playClick();
    sfx.playSparkle();
    onSendQuickReply(text);
  };

  return (
    <div className="w-full max-w-xl mx-auto px-3 py-1.5 z-20">
      <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar py-1 text-xs">
        <div className="flex items-center space-x-1 text-[10px] font-mono text-zinc-500 uppercase tracking-wider shrink-0 px-1">
          <Zap className="w-3 h-3 text-amber-400" />
          <span>Quick Reply:</span>
        </div>

        {QUICK_REPLIES.map((chip, idx) => (
          <motion.button
            key={idx}
            whileHover={{ scale: 1.06, y: -2 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => handleChipClick(chip.text)}
            style={{
              borderColor: isConnected ? themeConfig.primary + '70' : 'rgba(255,255,255,0.12)',
              boxShadow: isConnected ? `0 0 15px ${themeConfig.primary}25` : 'none',
            }}
            className="px-3 py-1.5 rounded-full bg-zinc-950/90 border text-zinc-200 hover:text-white hover:bg-zinc-900 transition font-mono font-bold text-[11px] whitespace-nowrap shadow-md flex items-center space-x-1.5 shrink-0 group relative overflow-hidden"
          >
            {/* Shimmer sweep effect on chip hover */}
            <div 
              style={{ backgroundColor: themeConfig.primary }}
              className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity pointer-events-none"
            />
            <span>{chip.label}</span>
            <Send className="w-2.5 h-2.5 text-pink-400 opacity-60 group-hover:opacity-100 transition-opacity" />
          </motion.button>
        ))}
      </div>
    </div>
  );
};
