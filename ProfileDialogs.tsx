import React, { useEffect, useState } from 'react';
import { Check, CircleUser, Moon, Sun, X } from 'lucide-react';
import { ThemeMode, UserPreferences } from '../types/chat';
import { formatModelDisplayName, getGreetingByLocalTime } from '../utils/helpers';

interface PersonalizationModalProps {
  isOpen: boolean;
  onClose: () => void;
  preferences: UserPreferences;
  onUpdatePreferences: (next: UserPreferences) => void;
}

export const PersonalizationModal: React.FC<PersonalizationModalProps> = ({
  isOpen,
  onClose,
  preferences,
  onUpdatePreferences,
}) => {
  const [displayName, setDisplayName] = useState(preferences.displayName);
  const [theme, setTheme] = useState<ThemeMode>(preferences.theme);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDisplayName(preferences.displayName);
      setTheme(preferences.theme);
      setSaved(false);
    }
  }, [isOpen, preferences]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdatePreferences({
      ...preferences,
      displayName: displayName.trim() || 'Jyoti',
      theme,
    });
    setSaved(true);
    window.setTimeout(() => {
      setSaved(false);
      onClose();
    }, 350);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/35 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="leo-personalization-title"
    >
      <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-zinc-900 border border-[#e7e7ec] dark:border-zinc-800 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-100 dark:border-zinc-800">
          <h2 id="leo-personalization-title" className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Personalization
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close personalization"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-5 space-y-4">
          <div>
            <label
              htmlFor="personalize-name"
              className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5"
            >
              Greeting Name
            </label>
            <input
              id="personalize-name"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={40}
              placeholder="Jyoti"
              className="w-full px-3 py-2 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-indigo-400"
            />
            <p className="mt-1.5 text-[11px] text-zinc-400">
              Preview: {getGreetingByLocalTime()}, {displayName.trim() || 'Jyoti'}
            </p>
          </div>

          <div>
            <span className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-2">
              Appearance
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setTheme('light');
                  onUpdatePreferences({
                    ...preferences,
                    displayName: displayName.trim() || 'Jyoti',
                    theme: 'light',
                  });
                }}
                className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl border text-xs font-medium cursor-pointer ${
                  theme === 'light'
                    ? 'border-indigo-500 bg-indigo-50/70 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300'
                    : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>Light</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTheme('dark');
                  onUpdatePreferences({
                    ...preferences,
                    displayName: displayName.trim() || 'Jyoti',
                    theme: 'dark',
                  });
                }}
                className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl border text-xs font-medium cursor-pointer ${
                  theme === 'dark'
                    ? 'border-indigo-500 bg-indigo-50/70 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300'
                    : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                <span>Dark</span>
              </button>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-xl text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-medium bg-[#141418] dark:bg-indigo-600 text-white hover:opacity-90 cursor-pointer"
            >
              {saved ? <Check className="w-3.5 h-3.5" /> : null}
              <span>{saved ? 'Saved' : 'Apply'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  preferences: UserPreferences;
  activeModel: string | null;
  conversationCount: number;
  libraryCount: number;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  preferences,
  activeModel,
  conversationCount,
  libraryCount,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/35 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="leo-profile-title"
    >
      <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-zinc-900 border border-[#e7e7ec] dark:border-zinc-800 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-100 dark:border-zinc-800">
          <h2 id="leo-profile-title" className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Profile
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#fce4d6] dark:bg-indigo-950 border border-[#f5d0bc] dark:border-indigo-800/60 flex items-center justify-center text-[#3a2820] dark:text-indigo-200 shrink-0">
              <CircleUser className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                {preferences.displayName || 'Jyoti'}
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Personal {preferences.appName || 'LEO'} Workspace
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/70 dark:border-zinc-700/60 divide-y divide-zinc-200/70 dark:divide-zinc-700/60 text-xs">
            <div className="flex items-center justify-between px-3.5 py-2.5">
              <span className="text-zinc-500 dark:text-zinc-400">AI Provider</span>
              <span className="font-medium text-zinc-800 dark:text-zinc-200">Google Gemini</span>
            </div>
            <div className="flex items-center justify-between px-3.5 py-2.5">
              <span className="text-zinc-500 dark:text-zinc-400">Active Model</span>
              <span className="font-medium text-zinc-800 dark:text-zinc-200">
                {activeModel ? formatModelDisplayName(activeModel) : 'Gemini 3.5 Flash'}
              </span>
            </div>
            <div className="flex items-center justify-between px-3.5 py-2.5">
              <span className="text-zinc-500 dark:text-zinc-400">Saved Conversations</span>
              <span className="font-medium text-zinc-800 dark:text-zinc-200">{conversationCount}</span>
            </div>
            <div className="flex items-center justify-between px-3.5 py-2.5">
              <span className="text-zinc-500 dark:text-zinc-400">Library Items</span>
              <span className="font-medium text-zinc-800 dark:text-zinc-200">{libraryCount}</span>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-xl text-xs font-medium bg-[#141418] dark:bg-zinc-100 text-white dark:text-zinc-900 hover:opacity-90 cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
