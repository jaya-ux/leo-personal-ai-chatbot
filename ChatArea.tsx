import React, { useEffect, useRef } from 'react';
import { Sparkles } from 'lucide-react';
import { ChatMessage, MessageAttachment } from '../types/chat';
import { MessageBubble } from './MessageBubble';
import { MessageInput } from './MessageInput';

interface ChatAreaProps {
  messages: ChatMessage[];
  isLoading: boolean;
  reasoningMode: boolean;
  onToggleReasoning: () => void;
  onSend: (message: string, attachment: MessageAttachment | null) => void;
  savedMessageIds: Set<string>;
  onToggleSaveMessage: (message: ChatMessage) => void;
}

export const ChatArea: React.FC<ChatAreaProps> = ({
  messages,
  isLoading,
  reasoningMode,
  onToggleReasoning,
  onSend,
  savedMessageIds,
  onToggleSaveMessage,
}) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isLoading]);

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Scrollable conversation thread */}
      <div className="flex-1 overflow-y-auto leo-scroll px-4 sm:px-8 pt-2 pb-6">
        <div className="max-w-[740px] mx-auto space-y-5">
          {messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              isSaved={savedMessageIds.has(msg.id)}
              onToggleSave={onToggleSaveMessage}
            />
          ))}

          {isLoading && (
            <div className="flex items-start gap-3">
              <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 bg-gradient-to-br from-[#ede9fe] to-[#dbeafe] dark:from-indigo-950 dark:to-purple-950 text-[#635cf5] dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800/50">
                <Sparkles className="w-3.5 h-3.5 animate-pulse" />
              </div>
              <div className="rounded-2xl rounded-tl-md px-4 py-3 bg-[#f8f8fb] dark:bg-zinc-800/75 border border-[#ececf2] dark:border-zinc-800">
                <div className="flex items-center gap-1.5 h-5">
                  <span className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-2 h-2 rounded-full bg-purple-500 animate-bounce" />
                </div>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      {/* Bottom composer */}
      <div className="px-4 sm:px-8 pb-5 pt-2 shrink-0">
        <MessageInput
          onSend={onSend}
          isLoading={isLoading}
          reasoningMode={reasoningMode}
          onToggleReasoning={onToggleReasoning}
          compact
        />
      </div>
    </div>
  );
};
