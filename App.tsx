import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Menu, PanelLeftOpen, Plus } from 'lucide-react';
import { ChatArea } from './components/ChatArea';
import { ModelSelector } from './components/ModelSelector';
import { PersonalizationModal, ProfileModal } from './components/ProfileDialogs';
import { ProfileMenu } from './components/ProfileMenu';
import { Settings } from './components/Settings';
import { Sidebar } from './components/Sidebar';
import { WelcomeScreen } from './components/WelcomeScreen';
import { useLocalStorage } from './hooks/useLocalStorage';
import { ExploreView } from './pages/ExploreView';
import { HistoryView } from './pages/HistoryView';
import { LibraryView } from './pages/LibraryView';
import { fetchBackendHealth, sendChatMessage } from './services/chatApi';
import {
  ActiveView,
  BackendHealth,
  ChatMessage,
  Conversation,
  MessageAttachment,
  SavedLibraryItem,
  UserPreferences,
} from './types/chat';
import { deriveConversationTitle, generateId } from './utils/helpers';

const DEFAULT_PREFERENCES: UserPreferences = {
  displayName: 'Jyoti',
  appName: 'LEO',
  theme: 'light',
};

export function App() {
  const [conversations, setConversations] = useLocalStorage<Conversation[]>(
    'leo_conversations_v1',
    []
  );
  const [libraryItems, setLibraryItems] = useLocalStorage<SavedLibraryItem[]>(
    'leo_library_v1',
    []
  );
  const [preferences, setPreferences] = useLocalStorage<UserPreferences>(
    'leo_preferences_v1',
    DEFAULT_PREFERENCES
  );

  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [personalizationOpen, setPersonalizationOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const [reasoningMode, setReasoningMode] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const inFlightRef = useRef(false);

  const [health, setHealth] = useState<BackendHealth | null>(null);
  const [healthError, setHealthError] = useState<string | null>(null);
  const [isLoadingHealth, setIsLoadingHealth] = useState(true);

  const loadHealth = useCallback(async () => {
    setIsLoadingHealth(true);
    setHealthError(null);
    try {
      const data = await fetchBackendHealth();
      setHealth(data);
    } catch (err) {
      setHealth(null);
      setHealthError(err instanceof Error ? err.message : 'Unable to reach backend.');
    } finally {
      setIsLoadingHealth(false);
    }
  }, []);

  useEffect(() => {
    loadHealth();
  }, [loadHealth]);

  // Apply light/dark theme class synchronously before paint to prevent flicker
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', preferences.theme === 'dark');
  }, [preferences.theme]);

  // Keep page title synced with configured app name
  useEffect(() => {
    const name = preferences.appName?.trim() || 'LEO';
    document.title = `${name} – Personal AI Assistant`;
  }, [preferences.appName]);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeConversationId) || null,
    [conversations, activeConversationId]
  );

  const savedMessageIds = useMemo(
    () => new Set(libraryItems.map((item) => item.messageId)),
    [libraryItems]
  );

  const handleNewChat = useCallback(() => {
    setActiveConversationId(null);
    setActiveView('home');
  }, []);

  const handleLogout = useCallback(() => {
    setActiveConversationId(null);
    setActiveView('home');
    setStatusNotice('Session reset. Your previous conversations remain saved in History.');
    window.setTimeout(() => setStatusNotice(null), 3500);
  }, []);

  const handleSelectView = useCallback((view: ActiveView) => {
    setActiveView(view);
    if (view === 'home') {
      setActiveConversationId(null);
    }
  }, []);

  const handleOpenConversation = useCallback((id: string) => {
    setActiveConversationId(id);
    setActiveView('home');
  }, []);

  const handleRenameConversation = useCallback((id: string, newTitle: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, title: newTitle, updatedAt: Date.now() } : c))
    );
  }, [setConversations]);

  const handleDeleteConversation = useCallback((id: string) => {
    setConversations((prev) => prev.filter((c) => c.id !== id));
    setActiveConversationId((prevId) => (prevId === id ? null : prevId));
  }, [setConversations]);

  const handleToggleCollapse = useCallback(() => {
    setSidebarCollapsed((prev) => !prev);
  }, []);

  const handleCloseMobile = useCallback(() => {
    setMobileSidebarOpen(false);
  }, []);

  const handleToggleReasoning = useCallback(() => {
    setReasoningMode((prev) => !prev);
  }, []);

  const handleOpenPersonalization = useCallback(() => setPersonalizationOpen(true), []);
  const handleOpenProfile = useCallback(() => setProfileOpen(true), []);
  const handleOpenSettings = useCallback(() => setSettingsOpen(true), []);

  const handleToggleSaveMessage = (message: ChatMessage) => {
    if (!activeConversation) return;
    const alreadySaved = libraryItems.find((item) => item.messageId === message.id);
    if (alreadySaved) {
      setLibraryItems((prev) => prev.filter((item) => item.id !== alreadySaved.id));
      return;
    }

    const newItem: SavedLibraryItem = {
      id: generateId(),
      conversationId: activeConversation.id,
      conversationTitle: activeConversation.title,
      messageId: message.id,
      content: message.content,
      savedAt: Date.now(),
    };
    setLibraryItems((prev) => [newItem, ...prev]);
  };

  const handleRemoveLibraryItem = (id: string) => {
    setLibraryItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSendMessage = async (
    rawText: string,
    attachment: MessageAttachment | null
  ) => {
    if (inFlightRef.current) return;
    const trimmedText = rawText.trim();
    if (!trimmedText && !attachment) return;

    inFlightRef.current = true;
    setIsSending(true);
    setActiveView('home');

    const now = Date.now();
    const userMessage: ChatMessage = {
      id: generateId(),
      role: 'user',
      content: trimmedText,
      timestamp: now,
      ...(attachment
        ? {
            attachment: {
              fileName: attachment.fileName,
              mimeType: attachment.mimeType,
              previewUrl: attachment.previewUrl,
            },
          }
        : {}),
    };

    let targetConversationId = activeConversationId;
    let historyForApi: { role: 'user' | 'assistant'; content: string }[] = [];

    if (!targetConversationId) {
      targetConversationId = generateId();
      const titleSource = trimmedText || (attachment ? `Image: ${attachment.fileName}` : 'New Chat');
      const newConversation: Conversation = {
        id: targetConversationId,
        title: deriveConversationTitle(titleSource),
        messages: [userMessage],
        createdAt: now,
        updatedAt: now,
      };
      setConversations((prev) => [newConversation, ...prev]);
      setActiveConversationId(targetConversationId);
    } else {
      const existing = conversations.find((c) => c.id === targetConversationId);
      if (existing) {
        historyForApi = existing.messages
          .filter((m) => !m.isError && m.content.trim().length > 0)
          .map((m) => ({ role: m.role, content: m.content }));
      }
      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetConversationId
            ? {
                ...c,
                messages: [...c.messages, userMessage],
                updatedAt: now,
              }
            : c
        )
      );
    }

    try {
      const result = await sendChatMessage(
        trimmedText,
        historyForApi,
        preferences.displayName || 'Jyoti',
        reasoningMode,
        attachment
      );

      const assistantMessage: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: result.response,
        timestamp: Date.now(),
        model: result.model,
      };

      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetConversationId
            ? {
                ...c,
                messages: [...c.messages, assistantMessage],
                updatedAt: Date.now(),
              }
            : c
        )
      );
    } catch (error) {
      const friendlyError =
        error instanceof Error
          ? error.message
          : 'Something went wrong while contacting LEO. Please try again.';

      const errorMessage: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: friendlyError,
        timestamp: Date.now(),
        isError: true,
      };

      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetConversationId
            ? {
                ...c,
                messages: [...c.messages, errorMessage],
                updatedAt: Date.now(),
              }
            : c
        )
      );
    } finally {
      inFlightRef.current = false;
      setIsSending(false);
    }
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-[#f5f5f8] dark:bg-[#0d0e12] p-2 sm:p-2.5 flex gap-2.5">
      {/* Left Sidebar */}
      <Sidebar
        appName={preferences.appName}
        activeView={activeView}
        onSelectView={handleSelectView}
        onNewChat={handleNewChat}
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={handleOpenConversation}
        onRenameConversation={handleRenameConversation}
        onDeleteConversation={handleDeleteConversation}
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={handleToggleCollapse}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={handleCloseMobile}
      />

      {/* Main White Workspace Card */}
      <main className="flex-1 min-w-0 h-full flex flex-col bg-white dark:bg-zinc-900 rounded-[18px] border border-[#ececf0] dark:border-zinc-800 shadow-[0_1px_4px_rgba(15,23,42,0.03)] overflow-hidden">
        {/* Top Workspace Header matching BeeBot screenshot */}
        <header className="flex items-center justify-between gap-3 px-4 sm:px-5 pt-3.5 pb-2.5 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            {/* Mobile menu button */}
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open menu"
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[#e7e7ec] dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>

            {/* Desktop expand sidebar button when collapsed */}
            {sidebarCollapsed && (
              <button
                type="button"
                onClick={() => setSidebarCollapsed(false)}
                title="Expand sidebar"
                aria-label="Expand sidebar"
                className="hidden md:inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[#e7e7ec] dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <PanelLeftOpen className="w-4 h-4" />
              </button>
            )}

            <ModelSelector
              health={health}
              healthError={healthError}
              isLoadingHealth={isLoadingHealth}
              onRefreshHealth={loadHealth}
            />
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleNewChat}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#111114] dark:bg-zinc-100 text-white dark:text-zinc-900 text-[12.5px] font-medium shadow-sm hover:opacity-90 transition-opacity cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Chat</span>
            </button>

            <ProfileMenu
              displayName={preferences.displayName}
              onOpenPersonalization={handleOpenPersonalization}
              onOpenProfile={handleOpenProfile}
              onOpenSettings={handleOpenSettings}
              onLogout={handleLogout}
            />
          </div>
        </header>

        {statusNotice && (
          <div className="mx-4 sm:mx-5 mb-2 px-3.5 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-800 text-white text-xs flex items-center justify-between gap-2 shadow-sm">
            <span>{statusNotice}</span>
            <button
              type="button"
              onClick={() => setStatusNotice(null)}
              className="text-zinc-400 hover:text-white cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Main Content Area */}
        {activeView === 'explore' ? (
          <ExploreView onStartPrompt={(prompt) => handleSendMessage(prompt, null)} />
        ) : activeView === 'library' ? (
          <LibraryView
            items={libraryItems}
            onRemoveItem={handleRemoveLibraryItem}
            onOpenConversation={handleOpenConversation}
            conversationExists={(id) => conversations.some((c) => c.id === id)}
          />
        ) : activeView === 'history' ? (
          <HistoryView
            conversations={conversations}
            onOpenConversation={handleOpenConversation}
            onDeleteConversation={handleDeleteConversation}
          />
        ) : activeConversation ? (
          <ChatArea
            messages={activeConversation.messages}
            isLoading={isSending}
            reasoningMode={reasoningMode}
            onToggleReasoning={handleToggleReasoning}
            onSend={handleSendMessage}
            savedMessageIds={savedMessageIds}
            onToggleSaveMessage={handleToggleSaveMessage}
          />
        ) : (
          <WelcomeScreen
            displayName={preferences.displayName}
            onSend={handleSendMessage}
            isLoading={isSending}
            reasoningMode={reasoningMode}
            onToggleReasoning={handleToggleReasoning}
          />
        )}
      </main>

      {/* Settings Modal */}
      <Settings
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        preferences={preferences}
        onUpdatePreferences={setPreferences}
        conversationCount={conversations.length}
        libraryCount={libraryItems.length}
        onClearHistory={() => {
          setConversations([]);
          setActiveConversationId(null);
        }}
        onClearLibrary={() => setLibraryItems([])}
      />

      {/* Personalization Modal */}
      <PersonalizationModal
        isOpen={personalizationOpen}
        onClose={() => setPersonalizationOpen(false)}
        preferences={preferences}
        onUpdatePreferences={setPreferences}
      />

      {/* Profile Modal */}
      <ProfileModal
        isOpen={profileOpen}
        onClose={() => setProfileOpen(false)}
        preferences={preferences}
        activeModel={health?.model || null}
        conversationCount={conversations.length}
        libraryCount={libraryItems.length}
      />
    </div>
  );
}

export default App;
