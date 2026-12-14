import React, { useEffect, useState } from 'react';
import { Check, Moon, Sun, Trash2, X } from 'lucide-react';
import { ThemeMode, UserPreferences } from '../types/chat';

interface SettingsProps {
  isOpen: boolean;
  onClose: () => void;
  preferences: UserPreferences;
  onUpdatePreferences: (next: UserPreferences) => void;
  conversationCount: number;
  libraryCount: number;
  onClearHistory: () => void;
  onClearLibrary: () => void;
}

export const Settings: React.FC<SettingsProps> = ({
  isOpen,
  onClose,
  preferences,
  onUpdatePreferences,
  conversationCount,
  libraryCount,
  onClearHistory,
  onClearLibrary,
}) => {
  const [displayName, setDisplayName] = useState(preferences.displayName);
  const [appName, setAppName] = useState(preferences.appName);
  const [theme, setTheme] = useState<ThemeMode>(preferences.theme);
  const [confirmClearHistory, setConfirmClearHistory] = useState(false);
  const [confirmClearLibrary, setConfirmClearLibrary] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDisplayName(preferences.displayName);
      setAppName(preferences.appName);
      setTheme(preferences.theme);
      setConfirmClearHistory(false);
      setConfirmClearLibrary(false);
      setSavedFeedback(false);
    }
  }, [isOpen, preferences]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdatePreferences({
      displayName: displayName.trim() || 'Jyoti',
      appName: appName.trim() || 'LEO',
      theme,
    });
    setSavedFeedback(true);
    window.setTimeout(() => {
      setSavedFeedback(false);
      onClose();
    }, 500);
  };

  const handleThemeSelect = (nextTheme: ThemeMode) => {
    setTheme(nextTheme);
    onUpdatePreferences({
      ...preferences,
      displayName: displayName.trim() || 'Jyoti',
      appName: appName.trim() || 'LEO',
      theme: nextTheme,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/35 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="leo-settings-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-zinc-900 border border-[#e7e7ec] dark:border-zinc-800 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-100 dark:border-zinc-800">
          <h2 id="leo-settings-title" className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            Settings
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-5 space-y-5 max-h-[80vh] overflow-y-auto leo-scroll">
          {/* Profile & Branding */}
          <div className="space-y-3">
            <div>
              <label
                htmlFor="settings-display-name"
                className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5"
              >
                Display Name
              </label>
              <input
                id="settings-display-name"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={40}
                placeholder="Jyoti"
                className="w-full px-3 py-2 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-indigo-400"
              />
            </div>

            <div>
              <label
                htmlFor="settings-app-name"
                className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5"
              >
                Application Name
              </label>
              <input
                id="settings-app-name"
                type="text"
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                maxLength={24}
                placeholder="LEO"
                className="w-full px-3 py-2 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-indigo-400"
              />
            </div>
          </div>

          {/* Theme Selection */}
          <div>
            <span className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-2">
              Theme
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleThemeSelect('light')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                  theme === 'light'
                    ? 'border-indigo-500 bg-indigo-50/70 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300'
                    : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800'
                }`}
              >
                <Sun className="w-4 h-4" />
                <span>Light</span>
              </button>

              <button
                type="button"
                onClick={() => handleThemeSelect('dark')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                  theme === 'dark'
                    ? 'border-indigo-500 bg-indigo-50/70 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300'
                    : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800'
                }`}
              >
                <Moon className="w-4 h-4" />
                <span>Dark</span>
              </button>
            </div>
          </div>

          {/* Data Management */}
          <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 space-y-2.5">
            <span className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Data & Storage
            </span>

            <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/70 dark:border-zinc-700/60">
              <div>
                <p className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
                  Conversation History
                </p>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {conversationCount} saved {conversationCount === 1 ? 'chat' : 'chats'}
                </p>
              </div>
              {confirmClearHistory ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onClearHistory();
                      setConfirmClearHistory(false);
                    }}
                    className="px-2.5 py-1 rounded-lg text-xs font-medium bg-red-600 text-white hover:bg-red-700 cursor-pointer"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearHistory(false)}
                    className="px-2 py-1 rounded-lg text-xs text-zinc-500 hover:text-zinc-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={conversationCount === 0}
                  onClick={() => setConfirmClearHistory(true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/70 dark:border-zinc-700/60">
              <div>
                <p className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
                  Saved Library
                </p>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {libraryCount} saved {libraryCount === 1 ? 'response' : 'responses'}
                </p>
              </div>
              {confirmClearLibrary ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onClearLibrary();
                      setConfirmClearLibrary(false);
                    }}
                    className="px-2.5 py-1 rounded-lg text-xs font-medium bg-red-600 text-white hover:bg-red-700 cursor-pointer"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearLibrary(false)}
                    className="px-2 py-1 rounded-lg text-xs text-zinc-500 hover:text-zinc-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={libraryCount === 0}
                  onClick={() => setConfirmClearLibrary(true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              )}
            </div>
          </div>

          {/* About LEO */}
          <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-400 space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-medium text-zinc-700 dark:text-zinc-300">About LEO</span>
              <span>Version 1.0.0</span>
            </div>
            <p className="leading-relaxed">
              LEO is a personal AI assistant powered by the Google Gemini API and FastAPI, with local browser storage for your chats and preferences.
            </p>
          </div>

          {/* Footer Save Button */}
          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium bg-[#141418] dark:bg-indigo-600 text-white hover:opacity-90 transition-opacity cursor-pointer"
            >
              {savedFeedback ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Saved</span>
                </>
              ) : (
                <span>Save Changes</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
