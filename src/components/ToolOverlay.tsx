import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ToolCallData, AuraTheme } from '../types';
import { AURA_THEMES } from '../lib/themes';
import { ExternalLink, CheckCircle2, CloudSun, Palette, Sparkles } from 'lucide-react';

interface ToolOverlayProps {
  toolCalls: ToolCallData[];
  theme: AuraTheme;
  onDismiss: (id: string) => void;
}

export const ToolOverlay: React.FC<ToolOverlayProps> = () => {
  return null;
};
