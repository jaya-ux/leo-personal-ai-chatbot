import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, ChevronDown, Sparkles } from 'lucide-react';
import { BackendHealth } from '../types/chat';
import { formatModelDisplayName } from '../utils/helpers';

interface ModelSelectorProps {
  health: BackendHealth | null;
  healthError: string | null;
  isLoadingHealth: boolean;
  onRefreshHealth: () => void;
}

export const ModelSelector: React.FC<ModelSelectorProps> = React.memo(({
  health,
  healthError,
  isLoadingHealth,
  onRefreshHealth,
}) => {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const modelName = health?.model
    ? formatModelDisplayName(health.model)
    : 'Gemini 3.5 Flash';

  const displayLabel = isLoadingHealth
    ? 'Connecting...'
    : healthError
    ? 'Backend Offline'
    : modelName;

  const isReady = Boolean(health && health.gemini_configured && !healthError);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-[#e7e7ec] dark:border-zinc-800 shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:border-[#d4d4dc] dark:hover:border-zinc-700 transition-colors text-[13px] font-medium text-[#27272a] dark:text-zinc-200 cursor-pointer"
        aria-expanded={open}
        aria-label="Gemini model status"
      >
        <span className="flex items-center justify-center w-5 h-5 rounded-full bg-gradient-to-br from-[#6d62f7] to-[#5664f5] text-white shrink-0">
          <Sparkles className="w-3 h-3" />
        </span>
        <span className="truncate max-w-[170px]">{displayLabel}</span>
        <ChevronDown className={`w-3.5 h-3.5 text-zinc-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute left-0 mt-2 w-64 rounded-2xl bg-white dark:bg-zinc-900 border border-[#e7e7ec] dark:border-zinc-800 shadow-lg p-3.5 z-40">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                ACTIVE MODEL
              </p>
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mt-0.5">
                {modelName}
              </p>
            </div>
            {isReady ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 shrink-0">
                <CheckCircle2 className="w-3 h-3" />
                Ready
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 shrink-0">
                <AlertCircle className="w-3 h-3" />
                {healthError ? 'Offline' : 'Not Ready'}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onRefreshHealth}
            disabled={isLoadingHealth}
            className="mt-3 w-full py-1.5 px-3 rounded-lg text-xs font-medium bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 transition-colors cursor-pointer disabled:opacity-60"
          >
            {isLoadingHealth ? 'Refreshing...' : 'Refresh Status'}
          </button>
        </div>
      )}
    </div>
  );
});
