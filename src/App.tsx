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
import { AlertTriangle, X, Terminal, Cpu } from 'lucide-react';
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
      <div className="fixed inset-0 cyber-grid opacity-20 pointer-events-none z-0" />
      <div className="fixed inset-0 scanlines opacity-15 pointer-events-none z-0" />

      {/* Dynamic Background Radial Glow */}
      <div
        style={{
          background: `radial-gradient(circle at 50% 45%, ${themeConfig.primary}25 0%, transparent 70%)`,
        }}
        className="fixed inset-0 pointer-events-none z-0 transition-all duration-700"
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
        <div className="fixed top-14 inset-x-3 z-40 max-w-md mx-auto bg-red-950/95 border border-red-800 text-red-200 px-3.5 py-2.5 rounded-xl shadow-2xl backdrop-blur-2xl flex items-center justify-between text-xs font-mono">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            onClick={() => setErrorMessage(null)}
            className="p-1 rounded hover:bg-red-900 text-red-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Content Area: Visual Core */}
      <main className="relative z-10 flex-1 min-h-0 flex flex-col items-center justify-center w-full max-w-3xl mx-auto px-3 sm:px-4 py-1 sm:py-2 overflow-hidden">
        <VisualizerCore
          state={sessionState}
          theme={settings.theme}
          micVolume={micVolume}
          speakerVolume={speakerVolume}
          expression={expression}
          onPowerClick={handleTogglePower}
        />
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
