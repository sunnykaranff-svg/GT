import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { SessionState, UserSettings, ToolCallData, TranscriptItem, ExpressionType } from './types';
import { LiveSession } from './lib/LiveSession';
import { AURA_THEMES } from './lib/themes';
import { sfx } from './lib/soundFx';
import { HeaderBar } from './components/HeaderBar';
import { VisualizerCore } from './components/VisualizerCore';
import { ControlPanel } from './components/ControlPanel';
import { ToolOverlay } from './components/ToolOverlay';
import { SubtitlesOverlay } from './components/SubtitlesOverlay';
import { SettingsModal } from './components/SettingsModal';
import { GTCommandsPanel } from './components/GTCommandsPanel';
import { QuickReplyChips } from './components/QuickReplyChips';
import { HUDTelemetry } from './components/HUDTelemetry';
import { AlertTriangle, X, Terminal, Cpu, Flame, Heart, Smile, Sparkles, Zap } from 'lucide-react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType, testFirestoreConnection } from './lib/firebase';

export default function App() {
  const [sessionState, setSessionState] = useState<SessionState>('disconnected');
  const [micVolume, setMicVolume] = useState<number>(0);
  const [speakerVolume, setSpeakerVolume] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [showSubtitles, setShowSubtitles] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [showCommandsPanel, setShowCommandsPanel] = useState<boolean>(false);
  const [expression, setExpression] = useState<ExpressionType>('normal');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isBooting, setIsBooting] = useState<boolean>(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const [toolCalls, setToolCalls] = useState<ToolCallData[]>([]);
  const [transcripts, setTranscripts] = useState<TranscriptItem[]>([]);

  const [settings, setSettings] = useState<UserSettings>({
    voice: 'Kore',
    theme: 'cyberpunk-pink',
    enableSubtitles: false,
    enableSoundEffects: true,
    micNoiseSuppression: true,
    systemPromptPreset: 'sassy_girlfriend',
  });

  const sessionRef = useRef<LiveSession | null>(null);
  const themeConfig = AURA_THEMES[settings.theme] || AURA_THEMES['cyberpunk-pink'];

  // Firebase Auth and Firestore Connection Setup
  useEffect(() => {
    testFirestoreConnection();

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        try {
          const userDocRef = doc(db, 'users', user.uid);
          const userDocSnap = await getDoc(userDocRef);
          if (userDocSnap.exists()) {
            const data = userDocSnap.data();
            setSettings((prev) => ({
              ...prev,
              theme: data.theme || prev.theme,
              voice: data.voice || prev.voice,
              enableSubtitles: data.enableSubtitles ?? prev.enableSubtitles,
            }));
          } else {
            // Initialize user profile in Firestore
            await setDoc(userDocRef, {
              userId: user.uid,
              displayName: user.displayName || 'GT User',
              theme: settings.theme,
              voice: settings.voice,
              enableSubtitles: settings.enableSubtitles,
              updatedAt: new Date().toISOString(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, `users/${user.uid}`);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  // Boot startup animation sequence
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsBooting(false);
    }, 1800);
    return () => clearTimeout(timer);
  }, []);

  // Keep sfx enabled state synced
  useEffect(() => {
    sfx.setEnabled(settings.enableSoundEffects);
  }, [settings.enableSoundEffects]);

  // Save updated settings to Firestore if logged in
  const saveUserSettingsToFirestore = async (newSettings: UserSettings, user: User | null) => {
    if (!user) return;
    try {
      const userDocRef = doc(db, 'users', user.uid);
      await setDoc(
        userDocRef,
        {
          userId: user.uid,
          theme: newSettings.theme,
          voice: newSettings.voice,
          enableSubtitles: newSettings.enableSubtitles,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
    }
  };

  // Record session transcript item to Firestore
  const logTranscriptToFirestore = async (item: TranscriptItem, user: User | null) => {
    if (!user) return;
    try {
      const logDocRef = doc(db, 'users', user.uid, 'session_logs', item.id);
      await setDoc(logDocRef, {
        logId: item.id,
        userId: user.uid,
        speaker: item.sender === 'user' ? 'user' : 'assistant',
        text: item.text,
        timestamp: new Date(item.timestamp).toISOString(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/session_logs/${item.id}`);
    }
  };

  // Initialize or Update LiveSession when settings change
  useEffect(() => {
    if (!sessionRef.current) {
      sessionRef.current = new LiveSession(settings, {
        onStateChange: (newState) => {
          setSessionState(newState);
        },
        onMicVolume: (vol) => setMicVolume(vol),
        onSpeakerVolume: (vol) => setSpeakerVolume(vol),
        onToolCall: (data) => {
          sfx.playSparkle();
          setToolCalls((prev) => [...prev.filter((t) => t.id !== data.id), data]);
        },
        onTranscript: (item) => {
          setTranscripts((prev) => [...prev, item]);
          logTranscriptToFirestore(item, auth.currentUser);
        },
        onExpressionTrigger: (expr) => {
          sfx.playSparkle();
          setExpression(expr);
          setTimeout(() => setExpression('normal'), 3000);
        },
        onError: (err) => {
          setErrorMessage(err);
        },
      });
    } else {
      sessionRef.current.updateSettings(settings);
    }
  }, [settings]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (sessionRef.current) {
        sessionRef.current.disconnect();
      }
    };
  }, []);

  const handleTogglePower = async () => {
    setErrorMessage(null);
    if (!sessionRef.current) return;

    if (sessionState === 'disconnected' || sessionState === 'error') {
      sfx.playActivate();
      await sessionRef.current.connect();
    } else {
      sfx.playDeactivate();
      sessionRef.current.disconnect();
    }
  };

  const handleClearSession = () => {
    sfx.playDeactivate();
    if (sessionRef.current) {
      sessionRef.current.disconnect();
    }
    setTranscripts([]);
    setToolCalls([]);
    setErrorMessage(null);
  };

  const handleToggleMute = () => {
    if (!sessionRef.current) return;
    sfx.playClick();
    const nextMuted = !isMuted;
    sessionRef.current.setMuted(nextMuted);
    setIsMuted(nextMuted);
  };

  const handleInterrupt = () => {
    sfx.playClick();
    if (sessionRef.current) {
      sessionRef.current.interrupt();
    }
  };

  const handleDismissTool = (id: string) => {
    sfx.playClick();
    setToolCalls((prev) => prev.filter((t) => t.id !== id));
  };

  const handleQuickReplyPrompt = async (text: string) => {
    sfx.playClick();
    if (!sessionRef.current) return;
    if (sessionState === 'disconnected' || sessionState === 'error') {
      sfx.playActivate();
      await sessionRef.current.connect();
    }
    sessionRef.current.sendTextPrompt(text);
  };

  const handleUpdateSettings = (newSettings: Partial<UserSettings>) => {
    sfx.playClick();
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      saveUserSettingsToFirestore(updated, auth.currentUser);
      return updated;
    });
  };

  return (
    <div className={`relative h-screen h-[100dvh] max-h-[100dvh] w-full bg-black text-zinc-100 flex flex-col justify-between overflow-hidden select-none font-sans`}>
      {/* Background Cyber Grid & Holographic Scanlines */}
      <div className="fixed inset-0 cyber-grid opacity-25 pointer-events-none z-0" />
      <div className="fixed inset-0 scanlines opacity-20 pointer-events-none z-0" />

      {/* Cyber Perspective Grid Floor on bottom */}
      <div className="fixed inset-x-0 bottom-0 h-1/2 cyber-grid-perspective opacity-20 pointer-events-none z-0" />

      {/* Dynamic Background Radial Aurora Glow */}
      <div
        style={{
          background: `radial-gradient(circle at 50% 45%, ${themeConfig.primary}30 0%, ${themeConfig.secondary}15 45%, transparent 75%)`,
        }}
        className="fixed inset-0 pointer-events-none z-0 transition-all duration-700 animate-pulse-slow"
      />

      {/* Startup JARVIS Boot Sequence Overlay */}
      <AnimatePresence>
        {isBooting && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center p-4 font-mono text-xs text-emerald-400"
          >
            <Cpu className="w-10 h-10 text-pink-500 animate-pulse mb-4" />
            <div className="space-y-1 text-center">
              <p className="font-extrabold text-base tracking-widest text-white">INITIALIZING GT OS...</p>
              <p className="text-zinc-500">AUTHENTICATING BOSS OMI RAJA RAJ...</p>
              <p className="text-pink-400">LOADING GEMINI 3.1 FLASH LIVE VOICE AUDIO CORE...</p>
            </div>
            <div className="w-48 h-1 bg-zinc-900 rounded-full mt-6 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '100%' }}
                transition={{ duration: 1.5, ease: 'easeInOut' }}
                style={{ backgroundColor: themeConfig.primary }}
                className="h-full"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Header Navigation */}
      <HeaderBar
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onOpenSettings={() => setShowSettings(true)}
        onOpenCommands={() => {
          sfx.playClick();
          setShowCommandsPanel(true);
        }}
        user={currentUser}
      />

      {/* Error Toast Banner */}
      {errorMessage && (
        <div className="fixed top-14 inset-x-3 z-40 max-w-md mx-auto bg-red-950/95 border border-red-800 text-red-200 px-3.5 py-2.5 rounded-xl shadow-2xl backdrop-blur-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs font-mono">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <div className="flex items-center space-x-2 self-end sm:self-auto shrink-0">
            <button
              onClick={() => {
                setErrorMessage(null);
                handleTogglePower();
              }}
              className="px-2.5 py-1 rounded bg-red-800 hover:bg-red-700 text-white font-bold transition-colors"
            >
              Retry
            </button>
            <button
              onClick={() => setErrorMessage(null)}
              className="p-1 rounded hover:bg-red-900 text-red-300"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area: Visual Core & HUD Telemetry */}
      <main className="relative z-10 flex-1 min-h-0 flex flex-col items-center justify-center w-full max-w-5xl mx-auto px-3 sm:px-4 py-1 sm:py-2 overflow-hidden">
        {/* Desktop Side Gauges & Mood Telemetry */}
        <HUDTelemetry
          state={sessionState}
          theme={settings.theme}
          micVolume={micVolume}
          speakerVolume={speakerVolume}
          expression={expression}
          onSelectExpression={(exp) => setExpression(exp)}
        />

        <VisualizerCore
          state={sessionState}
          theme={settings.theme}
          micVolume={micVolume}
          speakerVolume={speakerVolume}
          expression={expression}
          onPowerClick={handleTogglePower}
        />

        {/* Mobile-Only Quick Expression Mood Toolbar */}
        <div className="lg:hidden flex items-center space-x-2 mt-1 px-3 py-1 rounded-full bg-black/80 border border-zinc-800/80 backdrop-blur-xl shadow-lg z-20">
          <span className="text-[9px] font-mono text-zinc-500 font-bold uppercase tracking-wider">Mood:</span>
          <button
            onClick={() => {
              sfx.playSassyLaugh();
              setExpression('sassy_pulse');
              setTimeout(() => setExpression('normal'), 4000);
            }}
            className={`p-1.5 rounded-lg border text-xs transition ${
              expression === 'sassy_pulse' ? 'bg-red-950 border-red-500 text-red-300' : 'bg-zinc-900 border-zinc-800 text-zinc-400'
            }`}
            title="Sassy Flame"
          >
            <Flame className="w-3.5 h-3.5 text-red-500" />
          </button>
          <button
            onClick={() => {
              sfx.playSparkle();
              setExpression('heart_beat');
              setTimeout(() => setExpression('normal'), 4000);
            }}
            className={`p-1.5 rounded-lg border text-xs transition ${
              expression === 'heart_beat' ? 'bg-pink-950 border-pink-500 text-pink-300' : 'bg-zinc-900 border-zinc-800 text-zinc-400'
            }`}
            title="Love Heart"
          >
            <Heart className="w-3.5 h-3.5 text-pink-500 fill-pink-500" />
          </button>
          <button
            onClick={() => {
              sfx.playClick();
              setExpression('flirty_wink');
              setTimeout(() => setExpression('normal'), 4000);
            }}
            className={`p-1.5 rounded-lg border text-xs transition ${
              expression === 'flirty_wink' ? 'bg-purple-950 border-purple-500 text-purple-300' : 'bg-zinc-900 border-zinc-800 text-zinc-400'
            }`}
            title="Flirty Wink"
          >
            <Smile className="w-3.5 h-3.5 text-purple-400" />
          </button>
          <button
            onClick={() => {
              sfx.playSparkle();
              setExpression('sparkle_burst');
              setTimeout(() => setExpression('normal'), 4000);
            }}
            className={`p-1.5 rounded-lg border text-xs transition ${
              expression === 'sparkle_burst' ? 'bg-amber-950 border-amber-500 text-amber-300' : 'bg-zinc-900 border-zinc-800 text-zinc-400'
            }`}
            title="Starlight Burst"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          </button>
        </div>
      </main>

      {/* Floating Tool Executions Toast Overlay */}
      <ToolOverlay
        toolCalls={toolCalls}
        theme={settings.theme}
        onDismiss={handleDismissTool}
      />

      {/* Live Voice Subtitles Drawer Overlay */}
      <SubtitlesOverlay
        isOpen={showSubtitles || settings.enableSubtitles}
        transcripts={transcripts}
        theme={settings.theme}
        onClose={() => setShowSubtitles(false)}
        onClear={() => setTranscripts([])}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={showSettings}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onClose={() => setShowSettings(false)}
        onClearSession={handleClearSession}
      />

      {/* GT Voice Triggers & Supported Commands Floating Panel */}
      <GTCommandsPanel
        isOpen={showCommandsPanel}
        onClose={() => setShowCommandsPanel(false)}
        theme={settings.theme}
        isConnected={sessionState !== 'disconnected' && sessionState !== 'error'}
        onSendCommand={(cmdText) => {
          handleQuickReplyPrompt(cmdText);
        }}
        onClearSession={handleClearSession}
      />

      {/* Quick Reply & Quick Action Response Chips Bar */}
      <QuickReplyChips
        theme={settings.theme}
        isConnected={sessionState !== 'disconnected' && sessionState !== 'error'}
        onSendQuickReply={(text) => handleQuickReplyPrompt(text)}
      />

      {/* Bottom Mobile-First Action Bar */}
      <ControlPanel
        state={sessionState}
        theme={settings.theme}
        isMuted={isMuted}
        showSubtitles={showSubtitles || settings.enableSubtitles}
        onTogglePower={handleTogglePower}
        onToggleMute={handleToggleMute}
        onInterrupt={handleInterrupt}
        onToggleSubtitles={() => setShowSubtitles(!showSubtitles)}
        onOpenCommands={() => {
          sfx.playClick();
          setShowCommandsPanel(true);
        }}
      />
    </div>
  );
}
