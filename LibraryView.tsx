import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { BookOpen, Check, Copy, ExternalLink, Trash2 } from 'lucide-react';
import { SavedLibraryItem } from '../types/chat';
import { formatRelativeDate } from '../utils/helpers';

interface LibraryViewProps {
  items: SavedLibraryItem[];
  onRemoveItem: (id: string) => void;
  onOpenConversation: (conversationId: string) => void;
  conversationExists: (conversationId: string) => boolean;
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  items,
  onRemoveItem,
  onOpenConversation,
  conversationExists,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (item: SavedLibraryItem) => {
    try {
      await navigator.clipboard.writeText(item.content);
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="flex-1 overflow-y-auto leo-scroll px-5 sm:px-10 py-6">
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 mb-1.5">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Library</span>
          </div>
          <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
            Saved Responses
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Responses you bookmark from LEO appear here for quick reference.
          </p>
        </div>

        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 p-10 text-center">
            <BookOpen className="w-8 h-8 text-zinc-300 dark:text-zinc-600 mx-auto mb-3" />
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Your library is empty
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Click &ldquo;Save&rdquo; below any LEO response in a chat to store it here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => {
              const hasOriginal = conversationExists(item.conversationId);
              return (
                <article
                  key={item.id}
                  className="rounded-2xl bg-[#fafafa] dark:bg-zinc-800/50 border border-[#ececf0] dark:border-zinc-800 p-4"
                >
                  <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-zinc-200/70 dark:border-zinc-700/60 flex-wrap">
                    <div className="min-w-0">
                      <h2 className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 truncate">
                        {item.conversationTitle}
                      </h2>
                      <p className="text-[11px] text-zinc-400">
                        Saved {formatRelativeDate(item.savedAt)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {hasOriginal && (
                        <button
                          type="button"
                          onClick={() => onOpenConversation(item.conversationId)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition-colors cursor-pointer"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>Open Chat</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleCopy(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200/70 dark:hover:bg-zinc-700 transition-colors cursor-pointer"
                      >
                        {copiedId === item.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-500" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium text-zinc-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                        aria-label="Remove from library"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <div className="leo-markdown text-zinc-800 dark:text-zinc-200 max-h-64 overflow-y-auto leo-scroll">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{item.content}</ReactMarkdown>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
