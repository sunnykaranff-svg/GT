import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AuraTheme } from '../types';
import { AURA_THEMES } from '../lib/themes';
import { sfx } from '../lib/soundFx';
import {
  X,
  Terminal,
  Music,
  Power,
  Search,
  Send,
  Sparkles,
  Volume2,
  Globe,
  Radio,
  Cpu,
  Check,
  ChevronUp,
  HelpCircle,
  Trash2
} from 'lucide-react';

interface CommandItem {
  id: string;
  category: 'system' | 'web' | 'sassy';
  trigger: string;
  description: string;
  example: string;
  badge?: string;
}

interface GTCommandsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  theme: AuraTheme;
  isConnected: boolean;
  onSendCommand?: (commandText: string) => void;
  onClearSession?: () => void;
}

const SUPPORTED_COMMANDS: CommandItem[] = [
  // System & HUD Checks
  {
    id: 'cmd-status',
    category: 'system',
    trigger: 'Status check / System status',
    description: 'GT performs a neural HUD diagnostic on audio latency, CPU, and connection state.',
    example: 'GT, run a status check',
    badge: 'Core',
  },
  {
    id: 'cmd-who-boss',
    category: 'system',
    trigger: 'Who is Boss Omi?',
    description: 'Triggers GT’s sassy loyalty response regarding her ultimate creator Omi Raja Raj.',
    example: 'Who created you GT?',
  },
  {
    id: 'cmd-theme',
    category: 'system',
    trigger: 'Switch theme to [Theme Name]',
    description: 'Changes visual theme aura (e.g. Cyberpunk Pink, Neon Cyan, Gold Lux, Matrix Green).',
    example: 'GT, switch theme to Matrix Green',
  },

  // Web & Navigation
  {
    id: 'cmd-open-web',
    category: 'web',
    trigger: 'Open [Website URL / Name]',
    description: 'Launches external website in a new tab directly via tool call.',
    example: 'GT, open google.com',
  },
  {
    id: 'cmd-search-web',
    category: 'web',
    trigger: 'Search web for [Topic]',
    description: 'Searches for real-time information or news on Google.',
    example: 'Search web for latest AI news',
  },

  // Sassy Persona & Fun
  {
    id: 'cmd-sassy-joke',
    category: 'sassy',
    trigger: 'Tell me a joke / Be sassy',
    description: 'GT delivers a quick, witty, and playfully sarcastic joke in her live voice.',
    example: 'GT, tell Boss Omi a sassy joke',
  },
  {
    id: 'cmd-capabilities',
    category: 'sassy',
    trigger: 'What can you do?',
    description: 'GT summarizes her full real-time capabilities verbally.',
    example: 'GT, what can you do?',
  },
];

export const GTCommandsPanel: React.FC<GTCommandsPanelProps> = ({
  isOpen,
  onClose,
  theme,
  isConnected,
  onSendCommand,
  onClearSession,
}) => {
  const [activeCategory, setActiveCategory] = useState<'all' | 'system' | 'web' | 'sassy'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const themeConfig = AURA_THEMES[theme] || AURA_THEMES['cyberpunk-pink'];

  const filteredCommands = SUPPORTED_COMMANDS.filter((cmd) => {
    const matchesCategory = activeCategory === 'all' || cmd.category === activeCategory;
    const matchesSearch =
      cmd.trigger.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cmd.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cmd.example.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleCopyOrSend = (cmd: CommandItem) => {
    sfx.playClick();
    if (isConnected && onSendCommand) {
      onSendCommand(cmd.example);
      sfx.playSparkle();
    } else {
      navigator.clipboard.writeText(cmd.example);
      setCopiedId(cmd.id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-md">
          {/* Backdrop dismiss click */}
          <div className="absolute inset-0" onClick={onClose} />

          {/* Floating Slide-up Sheet */}
          <motion.div
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            style={{ borderColor: themeConfig.primary + '60' }}
            className="relative w-full max-w-2xl bg-zinc-950/95 border-t sm:border border-zinc-800 rounded-t-3xl sm:rounded-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col max-h-[85vh] sm:max-h-[80vh] z-10"
          >
            {/* Top Drag Handle for Touch / Mobile */}
            <div className="w-full flex items-center justify-center pt-2.5 pb-1 sm:hidden">
              <div className="w-12 h-1.5 bg-zinc-700/80 rounded-full" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-zinc-800/80 bg-black/60">
              <div className="flex items-center space-x-2.5">
                <div
                  style={{ backgroundColor: themeConfig.primary }}
                  className="p-2 rounded-xl text-black shadow-lg"
                >
                  <Terminal className="w-5 h-5 font-bold" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h2 className="text-sm sm:text-base font-extrabold text-white font-mono tracking-wider uppercase">
                      GT COMMAND TRIGGERS
                    </h2>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-300 border border-pink-500/40">
                      Voice OS
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-400 font-mono">
                    Supported spoken voice prompts & HUD triggers
                  </p>
                </div>
              </div>

              <button
                onClick={onClose}
                className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800/80 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Search Bar & Category Filter Row */}
            <div className="p-4 sm:px-6 border-b border-zinc-800/60 bg-zinc-900/50 space-y-3">
              {/* Search Bar */}
              <div className="relative">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter commands (e.g. 'play', 'terminate', 'status')..."
                  className="w-full pl-9 pr-4 py-2 text-xs font-mono bg-black/80 border border-zinc-800 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-pink-500/70 transition"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-2.5 text-xs text-zinc-400 hover:text-white"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Category Filter Pills */}
              <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
                {[
                  { id: 'all', label: 'All Triggers', icon: Sparkles },
                  { id: 'system', label: '🤖 System', icon: Cpu },
                  { id: 'web', label: '🌐 Navigation', icon: Globe },
                  { id: 'sassy', label: '💬 Sassy Chat', icon: Radio },
                ].map((cat) => {
                  const Icon = cat.icon;
                  const isActive = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => {
                        sfx.playClick();
                        setActiveCategory(cat.id as any);
                      }}
                      style={{
                        backgroundColor: isActive ? themeConfig.primary : '#18181b',
                        color: isActive ? '#000' : '#a1a1aa',
                        borderColor: isActive ? themeConfig.primary : 'rgba(255,255,255,0.08)',
                      }}
                      className="px-3 py-1.5 rounded-xl border text-[11px] font-mono font-bold flex items-center space-x-1.5 shrink-0 transition"
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{cat.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Commands List Scroll View */}
            <div className="p-4 sm:p-6 overflow-y-auto space-y-3 max-h-[50vh] sm:max-h-[55vh]">
              {filteredCommands.length === 0 ? (
                <div className="text-center py-10 space-y-2">
                  <HelpCircle className="w-8 h-8 text-zinc-600 mx-auto" />
                  <p className="text-xs font-mono text-zinc-400">
                    No matching voice triggers found for "{searchQuery}".
                  </p>
                </div>
              ) : (
                filteredCommands.map((cmd) => (
                  <div
                    key={cmd.id}
                    className="p-3.5 sm:p-4 rounded-2xl bg-zinc-900/70 border border-zinc-800/90 hover:border-zinc-700 transition space-y-2 relative group"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                          <span
                            style={{ color: themeConfig.primary }}
                            className="font-mono font-black text-xs sm:text-sm tracking-wide bg-black/60 px-2.5 py-1 rounded-lg border border-white/10"
                          >
                            "{cmd.trigger}"
                          </span>
                          {cmd.badge && (
                            <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                              {cmd.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-zinc-300 leading-relaxed font-sans">
                          {cmd.description}
                        </p>
                      </div>

                      {/* Action Button: Send or Copy */}
                      <button
                        onClick={() => handleCopyOrSend(cmd)}
                        style={{
                          borderColor: isConnected ? themeConfig.primary + '80' : 'rgba(255,255,255,0.1)',
                        }}
                        className="px-2.5 py-1.5 rounded-xl bg-black/80 border text-[10px] font-mono font-bold text-zinc-200 hover:text-white hover:bg-zinc-800 transition flex items-center space-x-1 shrink-0"
                        title={isConnected ? 'Send test prompt to GT' : 'Copy prompt example'}
                      >
                        {isConnected ? (
                          <>
                            <Send className="w-3 h-3 text-pink-400" />
                            <span className="hidden sm:inline">Try Prompt</span>
                          </>
                        ) : copiedId === cmd.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span>Copied!</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3 h-3 text-zinc-400" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Example phrase preview */}
                    <div className="pt-1.5 border-t border-zinc-800/60 flex items-center justify-between text-[10px] font-mono text-zinc-400">
                      <span className="truncate">
                        Spoken Example: <span className="text-zinc-200 italic font-sans">"{cmd.example}"</span>
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="p-3 sm:px-6 bg-black/80 border-t border-zinc-800/80 flex items-center justify-between text-[11px] font-mono text-zinc-400 gap-2">
              <span className="flex items-center space-x-1.5 truncate">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                <span className="truncate">GT Voice Recognition Engine Active</span>
              </span>
              <div className="flex items-center space-x-2 shrink-0">
                {onClearSession && (
                  <button
                    onClick={() => {
                      onClearSession();
                      onClose();
                    }}
                    className="px-3 py-1 rounded-lg bg-red-950/80 border border-red-800/80 text-red-200 font-bold hover:bg-red-900 transition flex items-center space-x-1.5"
                    title="Disconnect session and clear all transcripts"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear Session</span>
                  </button>
                )}
                <button
                  onClick={onClose}
                  className="px-3 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-white font-bold hover:bg-zinc-800 transition"
                >
                  Close HUD
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
