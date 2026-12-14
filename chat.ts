export type MessageRole = 'user' | 'assistant';

export interface MessageAttachment {
  fileName: string;
  mimeType: string;
  dataBase64: string;
  previewUrl?: string;
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: number;
  attachment?: {
    fileName: string;
    mimeType: string;
    previewUrl?: string;
  };
  isError?: boolean;
  model?: string;
}

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}

export interface SavedLibraryItem {
  id: string;
  conversationId: string;
  conversationTitle: string;
  messageId: string;
  content: string;
  savedAt: number;
}

export type ThemeMode = 'light' | 'dark';

export interface UserPreferences {
  displayName: string;
  appName: string;
  theme: ThemeMode;
}

export type ActiveView = 'home' | 'explore' | 'library' | 'history';

export interface BackendHealth {
  status: string;
  gemini_configured: boolean;
  model: string;
}
