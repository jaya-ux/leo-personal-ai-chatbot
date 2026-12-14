import { BackendHealth, MessageAttachment } from '../types/chat';

export interface ChatApiHistoryItem {
  role: 'user' | 'assistant';
  content: string;
}

export interface SendChatPayload {
  message: string;
  conversation_history: ChatApiHistoryItem[];
  user_name: string;
  reasoning_mode: boolean;
  attachment?: {
    mime_type: string;
    data_base64: string;
    file_name: string;
  };
}

export interface SendChatResponse {
  response: string;
  model: string;
}

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

async function parseErrorDetail(response: Response): Promise<string> {
  try {
    const data = await response.json();
    if (typeof data?.detail === 'string' && data.detail.trim()) {
      return data.detail;
    }
    if (typeof data?.message === 'string' && data.message.trim()) {
      return data.message;
    }
  } catch {
    // ignore json parse failures
  }

  if (response.status >= 500) {
    return 'The LEO backend encountered an internal error. Please verify the Python server and Gemini configuration.';
  }
  return `Request failed with status ${response.status}.`;
}

export async function fetchBackendHealth(): Promise<BackendHealth> {
  try {
    const response = await fetch(`${API_BASE}/api/health`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      throw new Error(await parseErrorDetail(response));
    }
    return (await response.json()) as BackendHealth;
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        'Cannot connect to the LEO backend server. Start FastAPI on port 8000 and retry.'
      );
    }
    throw error;
  }
}

export async function sendChatMessage(
  message: string,
  history: ChatApiHistoryItem[],
  userName: string,
  reasoningMode: boolean,
  attachment?: MessageAttachment | null
): Promise<SendChatResponse> {
  const payload: SendChatPayload = {
    message,
    conversation_history: history,
    user_name: userName,
    reasoning_mode: reasoningMode,
  };

  if (attachment) {
    payload.attachment = {
      mime_type: attachment.mimeType,
      data_base64: attachment.dataBase64,
      file_name: attachment.fileName,
    };
  }

  try {
    const response = await fetch(`${API_BASE}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(await parseErrorDetail(response));
    }

    const data = (await response.json()) as SendChatResponse;
    if (!data?.response || !data.response.trim()) {
      throw new Error('LEO received an empty response from the server. Please try again.');
    }
    return data;
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        'Backend server is unreachable. Make sure the FastAPI backend is running on http://localhost:8000.'
      );
    }
    throw error;
  }
}
