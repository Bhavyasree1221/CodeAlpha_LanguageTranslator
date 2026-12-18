import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy, History, Trash2 } from 'lucide-react';
import type { TranslationHistoryItem } from '../types/translation';

interface TranslationHistoryProps {
  items: TranslationHistoryItem[];
  onClearHistory: () => void;
  onRemoveItem: (id: string) => void;
  onReuseItem: (item: TranslationHistoryItem) => void;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

export const TranslationHistory: React.FC<TranslationHistoryProps> = ({
  items,
  onClearHistory,
  onRemoveItem,
  onReuseItem,
  onNotify,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyResult = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      onNotify('success', 'Copied translation from history.');
      setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current));
      }, 1600);
    } catch {
      onNotify('error', 'Clipboard copy was blocked by the browser.');
    }
  };

  const formatTimestamp = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  return (
    <section
      id="history"
      aria-labelledby="history-heading"
      className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-16"
    >
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-wide text-purple-700 dark:text-purple-300">
            Saved Locally in Browser Storage
          </p>
          <h2
            id="history-heading"
            className="mt-1 font-display text-2xl font-bold tracking-tight text-[#24183d] dark:text-white sm:text-3xl"
          >
            Translation History
          </h2>
          <p className="mt-1.5 text-sm text-[#5b4b7b] dark:text-purple-200/80">
            Revisit recent translations, copy results, or load an entry back into the workspace.
          </p>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex h-10 items-center gap-2 self-start rounded-xl border border-pink-200 dark:border-pink-800/60 bg-pink-50/90 dark:bg-pink-950/35 px-4 text-sm font-semibold text-pink-800 dark:text-pink-200 transition-colors hover:bg-pink-100 dark:hover:bg-pink-900/50 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-500 sm:self-auto"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Clear History</span>
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-3xl border border-purple-200/80 dark:border-purple-800/50 bg-white/80 dark:bg-[#201734]/85 p-10 text-center shadow-[0_14px_38px_-18px_rgba(124,58,237,0.14)]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-100 via-blue-100 to-pink-100 dark:from-purple-900/60 dark:to-blue-900/50 text-purple-700 dark:text-purple-200">
            <History className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="mt-4 font-display text-lg font-semibold text-[#24183d] dark:text-purple-50">
            No translations yet
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#645484] dark:text-purple-200/75">
            Every translation you run in the workspace above is automatically saved here for quick reference.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {items.map((item) => {
            const isCopied = copiedId === item.id;
            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-purple-200/75 dark:border-purple-800/50 bg-white/90 dark:bg-[#201734]/95 p-5 shadow-[0_12px_32px_-18px_rgba(124,58,237,0.15)] transition-transform duration-150 hover:-translate-y-0.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 text-xs text-[#69598b] dark:text-purple-300/80">
                    <div className="flex min-w-0 flex-wrap items-center gap-1.5 font-medium">
                      <span className="text-purple-800 dark:text-purple-200">
                        {item.sourceLanguageName}
                      </span>
                      <span aria-hidden="true">→</span>
                      <span className="text-blue-700 dark:text-blue-300">
                        {item.targetLanguageName}
                      </span>
                      <span aria-hidden="true">·</span>
                      <time dateTime={item.createdAt} className="font-mono-tabular">
                        {formatTimestamp(item.createdAt)}
                      </time>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      aria-label="Delete history entry"
                      title="Delete entry"
                      className="rounded-lg p-1.5 text-[#7a699c] dark:text-purple-300/70 transition-colors hover:bg-pink-50 hover:text-pink-700 dark:hover:bg-purple-900/50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-3 space-y-2.5 border-t border-purple-100 dark:border-purple-800/40 pt-3">
                    <div>
                      <p className="text-[11px] font-semibold text-[#7a6a9c] dark:text-purple-300/70">
                        Original
                      </p>
                      <p className="mt-0.5 line-clamp-3 text-sm text-[#433463] dark:text-purple-100/90">
                        {item.sourceText}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold text-blue-700 dark:text-blue-300/90">
                        Translated
                      </p>
                      <p className="mt-0.5 line-clamp-3 text-sm font-medium text-[#24183d] dark:text-white">
                        {item.translatedText}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-end gap-2 border-t border-purple-100/80 dark:border-purple-800/35 pt-3">
                  <button
                    type="button"
                    onClick={() => onReuseItem(item)}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-purple-200 dark:border-purple-700/60 bg-purple-50/70 dark:bg-purple-950/40 px-2.5 text-xs font-semibold text-purple-800 dark:text-purple-200 transition-colors hover:bg-purple-100 dark:hover:bg-purple-900/60 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Load</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopyResult(item.id, item.translatedText)}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-blue-200 dark:border-purple-700/60 bg-blue-50/70 dark:bg-[#271d40] px-2.5 text-xs font-semibold text-blue-800 dark:text-blue-200 transition-colors hover:bg-blue-100 dark:hover:bg-purple-900/60 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
