import React, { useState } from 'react';
import { History, MessageSquare, Search, Trash2 } from 'lucide-react';
import { Conversation } from '../types/chat';
import { formatRelativeDate, groupConversationsByDate } from '../utils/helpers';

interface HistoryViewProps {
  conversations: Conversation[];
  onOpenConversation: (id: string) => void;
  onDeleteConversation: (id: string) => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  conversations,
  onOpenConversation,
  onDeleteConversation,
}) => {
  const [filterText, setFilterText] = useState('');

  const query = filterText.trim().toLowerCase();
  const filtered = query
    ? conversations.filter(
        (c) =>
          c.title.toLowerCase().includes(query) ||
          c.messages.some((m) => m.content.toLowerCase().includes(query))
      )
    : conversations;

  const grouped = groupConversationsByDate(filtered);

  return (
    <div className="flex-1 overflow-y-auto leo-scroll px-5 sm:px-10 py-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-start justify-between gap-4 mb-6 flex-wrap">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 mb-1.5">
              <History className="w-3.5 h-3.5" />
              <span>History</span>
            </div>
            <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
              Conversation History
            </h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              Revisit or manage your past conversations with LEO.
            </p>
          </div>

          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#fafafa] dark:bg-zinc-800 border border-[#e7e7ec] dark:border-zinc-700 w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter history..."
              className="w-full bg-transparent text-xs text-zinc-700 dark:text-zinc-200 placeholder:text-zinc-400 focus:outline-none"
            />
          </div>
        </div>

        {grouped.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 p-10 text-center">
            <History className="w-8 h-8 text-zinc-300 dark:text-zinc-600 mx-auto mb-3" />
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              {query ? 'No conversations match your filter' : 'No conversation history yet'}
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Start chatting with LEO and your conversations will be saved here automatically.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {grouped.map((group) => (
              <section key={group.label}>
                <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2.5">
                  {group.label}
                </h2>
                <div className="space-y-2">
                  {group.items.map((conv) => (
                    <div
                      key={conv.id}
                      onClick={() => onOpenConversation(conv.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onOpenConversation(conv.id);
                        }
                      }}
                      className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#fafafa] dark:bg-zinc-800/50 border border-[#ececf0] dark:border-zinc-800 hover:border-indigo-300 dark:hover:border-indigo-500/50 transition-colors cursor-pointer group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-700 flex items-center justify-center text-indigo-500 shrink-0">
                          <MessageSquare className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-zinc-800 dark:text-zinc-100 truncate">
                            {conv.title}
                          </p>
                          <p className="text-[11px] text-zinc-400 mt-0.5">
                            {conv.messages.length} {conv.messages.length === 1 ? 'message' : 'messages'} •{' '}
                            {formatRelativeDate(conv.updatedAt)}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteConversation(conv.id);
                        }}
                        title="Delete conversation"
                        aria-label={`Delete ${conv.title}`}
                        className="p-2 rounded-lg text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
