import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  Check,
  Copy,
  Sparkles,
} from 'lucide-react';
import { ChatMessage } from '../types/chat';

interface MessageBubbleProps {
  message: ChatMessage;
  isSaved: boolean;
  onToggleSave: (message: ChatMessage) => void;
}

interface CodeBlockProps {
  language?: string;
  children: string;
}

const CodeBlock: React.FC<CodeBlockProps> = ({ language, children }) => {
  const [copied, setCopied] = useState(false);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(children);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <div className="my-3 rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-700/80 bg-[#18181b] text-zinc-100">
      <div className="flex items-center justify-between px-3.5 py-1.5 bg-zinc-900 border-b border-zinc-800 text-[11px] text-zinc-400">
        <span className="font-mono uppercase tracking-wider">{language || 'code'}</span>
        <button
          type="button"
          onClick={handleCopyCode}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md hover:bg-zinc-800 text-zinc-300 hover:text-white transition-colors cursor-pointer"
        >
          {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="p-3.5 overflow-x-auto text-[13px] leading-relaxed font-mono">
        <code>{children}</code>
      </pre>
    </div>
  );
};

export const MessageBubble: React.FC<MessageBubbleProps> = React.memo(({
  message,
  isSaved,
  onToggleSave,
}) => {
  const [copiedResponse, setCopiedResponse] = useState(false);

  const handleCopyResponse = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopiedResponse(true);
      window.setTimeout(() => setCopiedResponse(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  if (message.role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[82%] sm:max-w-[72%] rounded-2xl rounded-br-md px-4 py-3 bg-gradient-to-br from-[#635cf5] to-[#5664f5] text-white shadow-sm">
          {message.attachment && (
            <div className="mb-2">
              {message.attachment.previewUrl ? (
                <img
                  src={message.attachment.previewUrl}
                  alt={message.attachment.fileName}
                  className="max-h-52 rounded-xl object-contain bg-black/10"
                />
              ) : (
                <div className="text-xs px-2.5 py-1.5 rounded-lg bg-white/15 inline-block">
                  Attached image: {message.attachment.fileName}
                </div>
              )}
            </div>
          )}
          {message.content && (
            <p className="text-[14px] leading-relaxed whitespace-pre-wrap break-words">
              {message.content}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3">
      <div
        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
          message.isError
            ? 'bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400'
            : 'bg-gradient-to-br from-[#ede9fe] to-[#dbeafe] dark:from-indigo-950 dark:to-purple-950 text-[#635cf5] dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800/50'
        }`}
      >
        {message.isError ? (
          <AlertTriangle className="w-3.5 h-3.5" />
        ) : (
          <Sparkles className="w-3.5 h-3.5" />
        )}
      </div>

      <div className="flex-1 min-w-0 max-w-[88%] sm:max-w-[82%]">
        <div
          className={`rounded-2xl rounded-tl-md px-4 py-3 ${
            message.isError
              ? 'bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300'
              : 'bg-[#f8f8fb] dark:bg-zinc-800/75 border border-[#ececf2] dark:border-zinc-800 text-zinc-800 dark:text-zinc-100'
          }`}
        >
          {message.isError ? (
            <p className="text-[14px] leading-relaxed">{message.content}</p>
          ) : (
            <div className="leo-markdown">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ className, children, ...props }) {
                    const match = /language-(\w+)/.exec(className || '');
                    const rawText = String(children).replace(/\n$/, '');
                    const isBlock = Boolean(match) || rawText.includes('\n');

                    if (isBlock) {
                      return <CodeBlock language={match?.[1]}>{rawText}</CodeBlock>;
                    }
                    return (
                      <code
                        className="px-1.5 py-0.5 rounded-md bg-zinc-200/75 dark:bg-zinc-700/80 text-[13px] font-mono text-indigo-700 dark:text-indigo-300"
                        {...props}
                      >
                        {children}
                      </code>
                    );
                  },
                  pre({ children }) {
                    return <>{children}</>;
                  },
                }}
              >
                {message.content}
              </ReactMarkdown>
            </div>
          )}
        </div>

        {!message.isError && (
          <div className="flex items-center gap-1.5 mt-1.5 pl-1">
            <button
              type="button"
              onClick={handleCopyResponse}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              title="Copy response"
            >
              {copiedResponse ? (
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
              onClick={() => onToggleSave(message)}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                isSaved
                  ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50'
                  : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
              title={isSaved ? 'Saved in Library' : 'Save to Library'}
            >
              {isSaved ? (
                <>
                  <BookmarkCheck className="w-3 h-3" />
                  <span>Saved</span>
                </>
              ) : (
                <>
                  <Bookmark className="w-3 h-3" />
                  <span>Save</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
});
