import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronRight,
  CircleUser,
  Clock,
  LifeBuoy,
  LogOut,
  Settings as SettingsIcon,
  User,
} from 'lucide-react';

interface ProfileMenuProps {
  displayName: string;
  onOpenPersonalization: () => void;
  onOpenProfile: () => void;
  onOpenSettings: () => void;
  onLogout: () => void;
}

export const ProfileMenu: React.FC<ProfileMenuProps> = ({
  displayName,
  onOpenPersonalization,
  onOpenProfile,
  onOpenSettings,
  onLogout,
}) => {
  const [open, setOpen] = useState(false);
  const [helpExpanded, setHelpExpanded] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
        setHelpExpanded(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        setHelpExpanded(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const closeMenu = () => {
    setOpen(false);
    setHelpExpanded(false);
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => {
          setOpen((prev) => !prev);
          setHelpExpanded(false);
        }}
        title={`Account (${displayName || 'Jyoti'})`}
        aria-label="Open profile menu"
        aria-expanded={open}
        aria-haspopup="menu"
        className="w-9 h-9 rounded-xl bg-[#fce4d6] dark:bg-indigo-950/80 border border-[#f5d0bc] dark:border-indigo-800/60 flex items-center justify-center text-[#3a2820] dark:text-indigo-200 hover:ring-2 hover:ring-indigo-300/60 transition-all cursor-pointer"
      >
        <User className="w-4 h-4" />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Profile options"
          className="absolute right-0 mt-2 w-[232px] rounded-2xl bg-[#262626] border border-[#3a3a3d] shadow-[0_14px_34px_rgba(0,0,0,0.42)] p-1.5 z-50 text-[#ececef]"
        >
          {/* 1. Personalization */}
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              closeMenu();
              onOpenPersonalization();
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13.5px] text-[#ececef] hover:bg-white/[0.08] transition-colors cursor-pointer text-left"
          >
            <Clock className="w-[17px] h-[17px] text-[#d4d4d8] stroke-[1.75] shrink-0" />
            <span>Personalization</span>
          </button>

          {/* 2. Profile */}
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              closeMenu();
              onOpenProfile();
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13.5px] text-[#ececef] hover:bg-white/[0.08] transition-colors cursor-pointer text-left"
          >
            <CircleUser className="w-[17px] h-[17px] text-[#d4d4d8] stroke-[1.75] shrink-0" />
            <span>Profile</span>
          </button>

          {/* 3. Settings (third option) */}
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              closeMenu();
              onOpenSettings();
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13.5px] text-[#ececef] hover:bg-white/[0.08] transition-colors cursor-pointer text-left"
          >
            <SettingsIcon className="w-[17px] h-[17px] text-[#d4d4d8] stroke-[1.75] shrink-0" />
            <span>Settings</span>
          </button>

          {/* Separator */}
          <div className="my-1.5 mx-1.5 border-t border-white/10" role="separator" />

          {/* 4. Help */}
          <button
            type="button"
            role="menuitem"
            aria-expanded={helpExpanded}
            onClick={() => setHelpExpanded((prev) => !prev)}
            className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-[13.5px] text-[#ececef] hover:bg-white/[0.08] transition-colors cursor-pointer text-left"
          >
            <span className="flex items-center gap-3">
              <LifeBuoy className="w-[17px] h-[17px] text-[#d4d4d8] stroke-[1.75] shrink-0" />
              <span>Help</span>
            </span>
            <ChevronRight
              className={`w-4 h-4 text-[#a1a1aa] transition-transform ${
                helpExpanded ? 'rotate-90' : ''
              }`}
            />
          </button>

          {helpExpanded && (
            <div className="mx-2 mb-1.5 mt-0.5 px-2.5 py-2 rounded-xl bg-white/[0.05] border border-white/10 text-[11.5px] text-zinc-300 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-400">Search chats</span>
                <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-[10.5px] font-mono">
                  Ctrl/⌘ + K
                </kbd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-400">Send / New line</span>
                <span className="text-[10.5px] font-mono">Enter / Shift+Enter</span>
              </div>
              <p className="text-[11px] text-zinc-400 pt-0.5 leading-snug">
                Supports PNG, JPG, WEBP &amp; GIF attachments up to 5 MB.
              </p>
            </div>
          )}

          {/* 5. Log out */}
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              closeMenu();
              onLogout();
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13.5px] text-[#ececef] hover:bg-white/[0.08] transition-colors cursor-pointer text-left"
          >
            <LogOut className="w-[17px] h-[17px] text-[#d4d4d8] stroke-[1.75] shrink-0" />
            <span>Log out</span>
          </button>
        </div>
      )}
    </div>
  );
};
