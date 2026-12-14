import React, { useRef, useState } from 'react';
import {
  ArrowUp,
  Globe,
  ImagePlus,
  Lightbulb,
  Loader2,
  Paperclip,
  Sparkles,
  X,
} from 'lucide-react';
import { MessageAttachment } from '../types/chat';

interface MessageInputProps {
  onSend: (message: string, attachment: MessageAttachment | null) => void;
  isLoading: boolean;
  reasoningMode: boolean;
  onToggleReasoning: () => void;
  compact?: boolean;
}

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];

export const MessageInput: React.FC<MessageInputProps> = ({
  onSend,
  isLoading,
  reasoningMode,
  onToggleReasoning,
  compact = false,
}) => {
  const [text, setText] = useState('');
  const [attachment, setAttachment] = useState<MessageAttachment | null>(null);
  const [attachmentError, setAttachmentError] = useState<string | null>(null);
  const [featureNotice, setFeatureNotice] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const adjustHeight = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const maxHeight = compact ? 150 : 180;
    el.style.height = `${Math.min(el.scrollHeight, maxHeight)}px`;
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    if (featureNotice) setFeatureNotice(null);
    adjustHeight();
  };

  const canSend = !isLoading && (text.trim().length > 0 || attachment !== null);

  const submitMessage = () => {
    if (!canSend) return;
    const trimmed = text.trim();
    onSend(trimmed, attachment);
    setText('');
    setAttachment(null);
    setAttachmentError(null);
    setFeatureNotice(null);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitMessage();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setAttachmentError(null);
    setFeatureNotice(null);

    if (!ALLOWED_TYPES.includes(file.type)) {
      setAttachmentError('Unsupported file type. Please choose a PNG, JPG, WEBP, or GIF image.');
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setAttachmentError('Image is too large. Maximum supported size is 5 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        setAttachmentError('Could not read the selected image.');
        return;
      }
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      setAttachment({
        fileName: file.name,
        mimeType: file.type,
        dataBase64: base64,
        previewUrl: result,
      });
    };
    reader.onerror = () => {
      setAttachmentError('Failed to read the selected image.');
    };
    reader.readAsDataURL(file);
  };

  const handleUnavailableFeature = (label: string) => {
    setFeatureNotice(`${label} is currently unavailable in this text & image chat configuration.`);
  };

  return (
    <div className="w-full max-w-[680px] mx-auto relative">
      {/* Subtle ambient glow behind composer matching BeeBot screenshot */}
      <div
        className="pointer-events-none absolute -inset-x-4 -bottom-3 h-20 rounded-[28px] blur-2xl opacity-70 dark:opacity-35"
        style={{
          background:
            'linear-gradient(90deg, rgba(139, 92, 246, 0.16) 0%, rgba(96, 165, 250, 0.18) 38%, rgba(110, 231, 183, 0.14) 72%, rgba(251, 191, 36, 0.12) 100%)',
        }}
        aria-hidden="true"
      />

      <div className="relative rounded-[20px] bg-white dark:bg-zinc-900 border border-[#e6e6ec] dark:border-zinc-800 shadow-[0_8px_28px_rgba(15,23,42,0.06)] dark:shadow-[0_8px_28px_rgba(0,0,0,0.4)] transition-shadow focus-within:border-[#c9c6f8] dark:focus-within:border-indigo-500/60">
        {/* Selected attachment preview */}
        {attachment && (
          <div className="px-4 pt-3 pb-1 flex items-center gap-2.5">
            <div className="relative inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700">
              {attachment.previewUrl && (
                <img
                  src={attachment.previewUrl}
                  alt={attachment.fileName}
                  className="w-8 h-8 rounded-lg object-cover"
                />
              )}
              <span className="text-xs font-medium text-zinc-700 dark:text-zinc-200 max-w-[180px] truncate">
                {attachment.fileName}
              </span>
              <button
                type="button"
                onClick={() => setAttachment(null)}
                className="p-0.5 rounded-full text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-200/70 dark:hover:bg-zinc-700 transition-colors cursor-pointer"
                aria-label="Remove attachment"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Text input row */}
        <div className={`flex items-start gap-2.5 px-4 ${compact ? 'pt-3.5 pb-2' : 'pt-4 pb-6'}`}>
          <Sparkles
            className="w-4 h-4 text-[#6c63f6] shrink-0 mt-1"
            aria-hidden="true"
          />
          <textarea
            ref={textareaRef}
            rows={compact ? 1 : 2}
            value={text}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
            placeholder="Initiate a query or send a command to LEO..."
            aria-label="Message LEO"
            className="w-full resize-none bg-transparent text-[14px] leading-relaxed text-zinc-800 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none leo-scroll"
          />
        </div>

        {/* Bottom action toolbar matching reference */}
        <div className="flex items-center justify-between gap-2 px-3.5 pb-3 pt-1 flex-wrap sm:flex-nowrap">
          <div className="flex items-center gap-1.5 flex-wrap">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading}
              title="Attach image (PNG, JPG, WEBP, GIF up to 5 MB)"
              aria-label="Attach image"
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#e6e6ec] dark:border-zinc-700 bg-white dark:bg-zinc-800/80 text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Paperclip className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={onToggleReasoning}
              disabled={isLoading}
              aria-pressed={reasoningMode}
              title="Toggle step-by-step reasoning mode"
              className={`inline-flex items-center gap-1.5 px-2.5 h-8 rounded-lg border text-[12px] font-medium transition-colors cursor-pointer disabled:opacity-50 ${
                reasoningMode
                  ? 'border-indigo-300 dark:border-indigo-500/60 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                  : 'border-[#e6e6ec] dark:border-zinc-700 bg-white dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800'
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>Reasoning</span>
            </button>

            <button
              type="button"
              onClick={() => handleUnavailableFeature('Create Image')}
              title="Unavailable in current text & image understanding mode"
              className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-lg border border-[#e6e6ec] dark:border-zinc-700 bg-white dark:bg-zinc-800/80 text-zinc-400 dark:text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-[12px] font-medium transition-colors cursor-not-allowed"
            >
              <ImagePlus className="w-3.5 h-3.5" />
              <span>Create Image</span>
            </button>

            <button
              type="button"
              onClick={() => handleUnavailableFeature('Deep Research')}
              title="Unavailable in current configuration"
              className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-lg border border-[#e6e6ec] dark:border-zinc-700 bg-white dark:bg-zinc-800/80 text-zinc-400 dark:text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-[12px] font-medium transition-colors cursor-not-allowed"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Deep Research</span>
            </button>
          </div>

          <button
            type="button"
            onClick={submitMessage}
            disabled={!canSend}
            aria-label="Send message"
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-[#6d62f7] to-[#5664f5] text-white shadow-sm hover:opacity-95 transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed shrink-0"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ArrowUp className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Validation or honest feature unavailability feedback */}
      {(attachmentError || featureNotice) && (
        <div className="mt-2 px-3 py-1.5 rounded-xl text-xs text-center text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200/70 dark:border-amber-800/50">
          {attachmentError || featureNotice}
        </div>
      )}
    </div>
  );
};
