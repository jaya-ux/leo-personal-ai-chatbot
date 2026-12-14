import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  Compass,
  History,
  Home,
  PanelLeftClose,
  Pencil,
  Search,
  SquarePen,
  Trash2,
  X,
} from 'lucide-react';
import { ActiveView, Conversation } from '../types/chat';
import { groupConversationsByDate } from '../utils/helpers';

interface SidebarProps {
  appName: string;
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  onNewChat: () => void;
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onRenameConversation: (id: string, newTitle: string) => void;
  onDeleteConversation: (id: string) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const LeoLogoMark: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 28 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="leoLogoGradA" x1="3" y1="3" x2="25" y2="25" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#7C6CF9" />
        <stop offset="55%" stopColor="#5E68F7" />
        <stop offset="100%" stopColor="#8B78FA" />
      </linearGradient>
    </defs>
    <path
      d="M6.2 5.2C8.9 5.2 12.1 8.4 14 11.1C15.9 8.4 19.1 5.2 21.8 5.2C23.6 5.2 24.5 6.8 23.6 9.1C22.8 11.2 20.3 13 18.2 14C20.3 15 22.8 16.8 23.6 18.9C24.5 21.2 23.6 22.8 21.8 22.8C19.1 22.8 15.9 19.6 14 16.9C12.1 19.6 8.9 22.8 6.2 22.8C4.4 22.8 3.5 21.2 4.4 18.9C5.2 16.8 7.7 15 9.8 14C7.7 13 5.2 11.2 4.4 9.1C3.5 6.8 4.4 5.2 6.2 5.2Z"
      fill="url(#leoLogoGradA)"
    />
    <circle cx="14" cy="14" r="2.2" fill="white" fillOpacity="0.88" />
  </svg>
);

export const Sidebar: React.FC<SidebarProps> = React.memo(({
  appName,
  activeView,
  onSelectView,
  onNewChat,
  conversations,
  activeConversationId,
  onSelectConversation,
  onRenameConversation,
  onDeleteConversation,
  isCollapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredConversations = normalizedQuery
    ? conversations.filter((conv) => {
        if (conv.title.toLowerCase().includes(normalizedQuery)) return true;
        return conv.messages.some(
          (msg) => msg.role === 'user' && msg.content.toLowerCase().includes(normalizedQuery)
        );
      })
    : conversations;

  const grouped = groupConversationsByDate(filteredConversations);

  const startRename = (conv: Conversation, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(conv.id);
    setEditingTitle(conv.title);
  };

  const commitRename = (id: string) => {
    const trimmed = editingTitle.trim();
    if (trimmed) {
      onRenameConversation(id, trimmed);
    }
    setEditingId(null);
    setEditingTitle('');
  };

  const cancelRename = () => {
    setEditingId(null);
    setEditingTitle('');
  };

  const navItems: { id: ActiveView; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Home', icon: <Home className="w-[15px] h-[15px]" /> },
    { id: 'explore', label: 'Explore', icon: <Compass className="w-[15px] h-[15px]" /> },
    { id: 'library', label: 'Library', icon: <BookOpen className="w-[15px] h-[15px]" /> },
    { id: 'history', label: 'History', icon: <History className="w-[15px] h-[15px]" /> },
  ];

  const sidebarBody = (
    <div className="h-full flex flex-col bg-white dark:bg-zinc-900 rounded-[18px] border border-[#ececf0] dark:border-zinc-800 shadow-[0_1px_4px_rgba(15,23,42,0.03)] overflow-hidden">
      {/* Top Brand Header */}
      <div className="flex items-center justify-between px-4 pt-4 pb-3 shrink-0">
        <button
          type="button"
          onClick={() => {
            onSelectView('home');
            onCloseMobile();
          }}
          className="flex items-center gap-2 text-left cursor-pointer group"
        >
          <LeoLogoMark className="w-6 h-6 shrink-0" />
          <span className="text-[16px] font-bold tracking-tight text-[#1c1d22] dark:text-zinc-100">
            {appName || 'LEO'}
          </span>
        </button>

        {/* Collapse button on desktop, close on mobile */}
        <button
          type="button"
          onClick={() => {
            if (mobileOpen) {
              onCloseMobile();
            } else {
              onToggleCollapse();
            }
          }}
          title="Collapse sidebar"
          aria-label="Collapse sidebar"
          className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          {mobileOpen ? <X className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
        </button>
      </div>

      {/* Search Bar */}
      <div className="px-3.5 pb-3 shrink-0">
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#fafafa] dark:bg-zinc-800/70 border border-[#e9e9ef] dark:border-zinc-700/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] focus-within:border-indigo-300 dark:focus-within:border-indigo-500/60 transition-colors">
          <Search className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search"
            aria-label="Search conversations"
            className="w-full bg-transparent text-[13px] text-zinc-700 dark:text-zinc-200 placeholder:text-zinc-400 focus:outline-none"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <span
              className="text-[12px] font-medium text-[#7c6cf9] select-none shrink-0"
              title="Ctrl+K / Cmd+K"
            >
              ⌘
            </span>
          )}
        </div>
      </div>

      {/* New Chat & Navigation */}
      <div className="px-2.5 pb-1 shrink-0">
        <button
          type="button"
          onClick={() => {
            onNewChat();
            onCloseMobile();
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium text-[#18181b] dark:text-zinc-100 hover:bg-[#f3f3f8] dark:hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <SquarePen className="w-[15px] h-[15px] text-[#5b6af5]" />
          <span>New Chat</span>
        </button>
      </div>

      {/* Navigation */}
      <nav className="px-2.5 space-y-0.5 shrink-0" aria-label="Primary navigation">
        {navItems.map((item) => {
          const isActive =
            activeView === item.id && !(item.id === 'home' && activeConversationId !== null);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectView(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#f3f3f8] dark:bg-zinc-800 text-[#18181b] dark:text-zinc-100'
                  : 'text-[#52525b] dark:text-zinc-400 hover:bg-[#f7f7fb] dark:hover:bg-zinc-800/60 hover:text-[#18181b] dark:hover:text-zinc-200'
              }`}
            >
              <span className={isActive ? 'text-[#5b6af5]' : 'text-zinc-400 dark:text-zinc-500'}>
                {item.icon}
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Date-grouped recent conversations */}
      <div className="flex-1 overflow-y-auto leo-scroll px-2.5 pt-4 pb-3 space-y-4 mt-1">
        {grouped.length === 0 ? (
          <p className="px-3 text-[12px] text-zinc-400 dark:text-zinc-500">
            {normalizedQuery ? 'No matching chats found.' : 'No recent conversations yet.'}
          </p>
        ) : (
          grouped.map((group) => (
            <div key={group.label}>
              <div className="px-3 pb-1.5 text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
                {group.label}
              </div>
              <div className="space-y-0.5">
                {group.items.map((conv) => {
                  const isSelected = conv.id === activeConversationId && activeView === 'home';
                  const isEditing = editingId === conv.id;

                  if (isEditing) {
                    return (
                      <div
                        key={conv.id}
                        className="flex items-center gap-1 px-2 py-1 rounded-xl bg-[#f3f3f8] dark:bg-zinc-800"
                      >
                        <input
                          type="text"
                          value={editingTitle}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitRename(conv.id);
                            if (e.key === 'Escape') cancelRename();
                          }}
                          autoFocus
                          className="w-full bg-white dark:bg-zinc-900 px-2 py-1 rounded-lg text-[12px] text-zinc-800 dark:text-zinc-100 border border-indigo-300 dark:border-indigo-500 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => commitRename(conv.id)}
                          aria-label="Save title"
                          className="p-1 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-md cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={cancelRename}
                          aria-label="Cancel rename"
                          className="p-1 text-zinc-400 hover:text-zinc-600 rounded-md cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={conv.id}
                      onClick={() => {
                        onSelectConversation(conv.id);
                        onCloseMobile();
                      }}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectConversation(conv.id);
                          onCloseMobile();
                        }
                      }}
                      className={`group flex items-center justify-between gap-1.5 px-3 py-1.5 rounded-xl text-[13px] transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#f1f2f9] dark:bg-zinc-800 text-[#18181b] dark:text-zinc-100 font-medium'
                          : 'text-[#3f3f46] dark:text-zinc-300 hover:bg-[#f6f6fa] dark:hover:bg-zinc-800/60'
                      }`}
                    >
                      <span className="truncate">{conv.title}</span>
                      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity shrink-0">
                        <button
                          type="button"
                          onClick={(e) => startRename(conv, e)}
                          title="Rename conversation"
                          aria-label={`Rename ${conv.title}`}
                          className="p-1 rounded-md text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-200/70 dark:hover:bg-zinc-700 cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteConversation(conv.id);
                          }}
                          title="Delete conversation"
                          aria-label={`Delete ${conv.title}`}
                          className="p-1 rounded-md text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      {!isCollapsed && (
        <aside className="hidden md:block w-[236px] lg:w-[248px] shrink-0 h-full">
          {sidebarBody}
        </aside>
      )}

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/30 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[268px] max-w-[85vw] h-full p-2">
            {sidebarBody}
          </aside>
        </div>
      )}
    </>
  );
});
