import React, { useState, useEffect } from 'react';
import { AuraTheme, UserSettings } from '../types';
import { AURA_THEMES } from '../lib/themes';
import { Settings, Sparkles, Palette, Volume2, Cpu, Wifi, Battery, Clock, Terminal, LogIn, LogOut, User as UserIcon } from 'lucide-react';
import { User } from 'firebase/auth';
import { loginWithGoogle, logoutUser } from '../lib/firebase';

interface HeaderBarProps {
  settings: UserSettings;
  onUpdateSettings: (newSettings: Partial<UserSettings>) => void;
  onOpenSettings: () => void;
  onOpenCommands?: () => void;
  user?: User | null;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  settings,
  onUpdateSettings,
  onOpenSettings,
  onOpenCommands,
  user,
}) => {
  const [showThemePicker, setShowThemePicker] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [timeStr, setTimeStr] = useState('');
  const [ping, setPing] = useState(12);
  const [cpu, setCpu] = useState(14);
  const currentTheme = AURA_THEMES[settings.theme] || AURA_THEMES['cyberpunk-pink'];

  useEffect(() => {
    const updateHUD = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setPing(Math.floor(10 + Math.random() * 8));
      setCpu(Math.floor(12 + Math.random() * 15));
    };

    updateHUD();
    const timer = setInterval(updateHUD, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="w-full border-b border-zinc-800/80 bg-black/90 backdrop-blur-2xl px-3 sm:px-4 py-2 sticky top-0 z-30 flex items-center justify-between">
      {/* Left: Brand & HUD Identifier */}
      <div className="flex items-center space-x-2.5">
        <div
          style={{ backgroundColor: currentTheme.primary, boxShadow: `0 0 15px ${currentTheme.glow}` }}
          className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center font-black text-black text-sm sm:text-base tracking-widest shrink-0"
        >
          GT
        </div>
        <div>
          <div className="flex items-center space-x-1.5">
            <h1 className="font-black text-base sm:text-lg text-white tracking-widest font-mono">
              GT
            </h1>
            <span
              style={{
                borderColor: currentTheme.primary + '60',
                color: currentTheme.primary,
              }}
              className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-full border bg-black/80 flex items-center gap-1 shadow-sm"
            >
              <Sparkles className="w-2.5 h-2.5" />
              Sassy v3.1
            </span>
          </div>
          <p className="text-[10px] text-zinc-400 font-mono hidden sm:block">
            Gemini Flash 3.1 Live Audio Neural HUD
          </p>
        </div>
      </div>

      {/* Center: Live Telemetry Bar (Desktop & Tablet) */}
      <div className="hidden md:flex items-center space-x-3 px-3.5 py-1.5 rounded-full bg-zinc-950/90 border border-zinc-800 text-[11px] font-mono text-zinc-300 shadow-inner">
        {/* Animated mini audio waveform meter */}
        <div className="flex items-center space-x-0.5 px-1 py-0.5">
          <span className="w-1 h-3 rounded-full bg-emerald-400 animate-pulse" />
          <span className="w-1 h-4 rounded-full bg-cyan-400 animate-pulse delay-75" />
          <span className="w-1 h-2.5 rounded-full bg-pink-400 animate-pulse delay-150" />
        </div>
        <div className="flex items-center space-x-1 text-emerald-400">
          <Wifi className="w-3 h-3" />
          <span>{ping}ms</span>
        </div>
        <span className="text-zinc-700">|</span>
        <div className="flex items-center space-x-1 text-cyan-400">
          <Cpu className="w-3 h-3" />
          <span>CPU {cpu}%</span>
        </div>
        <span className="text-zinc-700">|</span>
        <div className="flex items-center space-x-1 text-amber-400">
          <Battery className="w-3 h-3" />
          <span>98%</span>
        </div>
        <span className="text-zinc-700">|</span>
        <div className="flex items-center space-x-1 text-zinc-200">
          <Clock className="w-3 h-3 text-zinc-400" />
          <span>{timeStr}</span>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center space-x-1.5 sm:space-x-2">
        {/* Mobile Clock */}
        <span className="md:hidden text-[10px] font-mono text-zinc-400 mr-1">
          {timeStr}
        </span>

        {/* Theme Picker Dropdown Toggle */}
        <div className="relative">
          <button
            onClick={() => setShowThemePicker(!showThemePicker)}
            className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl bg-zinc-900/90 border border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-700 transition text-xs font-mono"
            title="Switch Aura Theme"
          >
            <span
              style={{ backgroundColor: currentTheme.primary, boxShadow: `0 0 8px ${currentTheme.primary}` }}
              className="w-2.5 h-2.5 rounded-full"
            />
            <span className="hidden lg:inline">{currentTheme.name}</span>
            <Palette className="w-3.5 h-3.5 text-zinc-400 ml-0.5" />
          </button>

          {/* Theme Dropdown */}
          {showThemePicker && (
            <div className="absolute right-0 mt-2 w-48 py-2 bg-black/95 border border-zinc-800 rounded-xl shadow-2xl backdrop-blur-2xl z-50">
              <div className="px-3 py-1.5 text-[10px] font-mono text-zinc-400 uppercase tracking-wider border-b border-zinc-800/80 mb-1">
                Futuristic Aura Themes
              </div>
              {Object.values(AURA_THEMES).map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    onUpdateSettings({ theme: t.id as AuraTheme });
                    setShowThemePicker(false);
                  }}
                  className={`w-full flex items-center space-x-2.5 px-3 py-2 text-xs text-left hover:bg-zinc-900/90 transition ${
                    settings.theme === t.id ? 'text-white font-semibold' : 'text-zinc-300'
                  }`}
                >
                  <span
                    style={{ backgroundColor: t.primary, boxShadow: `0 0 8px ${t.primary}` }}
                    className="w-3 h-3 rounded-full shadow-sm"
                  />
                  <span>{t.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Voice Selector Badge */}
        <div className="hidden sm:flex items-center space-x-1 px-2.5 py-1.5 rounded-xl bg-zinc-900/90 border border-zinc-800 text-xs text-zinc-300 font-mono">
          <Volume2 className="w-3.5 h-3.5 text-zinc-400" />
          <span>{settings.voice}</span>
        </div>

        {/* GT Commands Trigger Button */}
        <button
          onClick={onOpenCommands}
          className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl bg-pink-950/50 border border-pink-700/60 text-pink-300 hover:text-white hover:bg-pink-900/60 transition text-xs font-mono font-bold shadow-sm"
          title="GT Voice Commands & Triggers"
        >
          <Terminal className="w-3.5 h-3.5 text-pink-400" />
          <span className="hidden sm:inline">Triggers</span>
        </button>

        {/* Settings Button */}
        <button
          onClick={onOpenSettings}
          className="p-2 rounded-xl bg-zinc-900/90 border border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-700 transition"
          title="GT Voice Settings"
        >
          <Settings className="w-4 h-4" />
        </button>

        {/* Firebase Google Auth Button */}
        {user ? (
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center space-x-1.5 p-1 sm:px-2 py-1 rounded-xl bg-emerald-950/40 border border-emerald-600/50 text-emerald-300 hover:text-white transition text-xs font-mono"
              title={user.displayName || user.email || 'User Account'}
            >
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'User'}
                  className="w-5 h-5 rounded-full object-cover border border-emerald-400"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <UserIcon className="w-4 h-4 text-emerald-400" />
              )}
              <span className="hidden xl:inline max-w-[80px] truncate">
                {user.displayName?.split(' ')[0] || 'Account'}
              </span>
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-52 py-2 bg-black/95 border border-zinc-800 rounded-xl shadow-2xl backdrop-blur-2xl z-50">
                <div className="px-3 py-1.5 text-xs font-mono border-b border-zinc-800 mb-1">
                  <p className="text-white font-bold truncate">{user.displayName || 'GT User'}</p>
                  <p className="text-[10px] text-zinc-400 truncate">{user.email}</p>
                  <span className="inline-block mt-1 text-[9px] px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 font-mono">
                    Cloud Firestore Synced
                  </span>
                </div>
                <button
                  onClick={() => {
                    logoutUser();
                    setShowUserMenu(false);
                  }}
                  className="w-full flex items-center space-x-2 px-3 py-2 text-xs text-rose-400 hover:bg-rose-950/40 transition font-mono"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <button
            onClick={() => loginWithGoogle()}
            className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl bg-cyan-950/50 border border-cyan-600/50 text-cyan-300 hover:text-white hover:bg-cyan-900/60 transition text-xs font-mono font-bold shadow-sm"
            title="Sync Settings & Session Logs with Google"
          >
            <LogIn className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Sign In</span>
          </button>
        )}
      </div>
    </header>
  );
};
