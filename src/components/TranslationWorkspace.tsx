import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeftRight,
  Check,
  Copy,
  Download,
  Loader2,
  Send,
  Trash2,
} from 'lucide-react';
import { LANGUAGE_BY_CODE, MAX_TRANSLATION_CHARS } from '../constants/languages';
import type {
  HealthStatus,
  ToastNotice,
  TranslationHistoryItem,
  TranslationResponse,
} from '../types/translation';
import { SearchableLanguageSelect } from './SearchableLanguageSelect';

interface TranslationWorkspaceProps {
  sourceLanguage: string;
  targetLanguage: string;
  sourceText: string;
  onChangeSourceLanguage: (code: string) => void;
  onChangeTargetLanguage: (code: string) => void;
  onChangeSourceText: (text: string) => void;
  onTranslationComplete: (item: TranslationHistoryItem) => void;
  onNotify: (type: ToastNotice['type'], message: string) => void;
  workspaceRef: React.RefObject<HTMLElement | null>;
}

export const TranslationWorkspace: React.FC<TranslationWorkspaceProps> = ({
  sourceLanguage,
  targetLanguage,
  sourceText,
  onChangeSourceLanguage,
  onChangeTargetLanguage,
  onChangeSourceText,
  onTranslationComplete,
  onNotify,
  workspaceRef,
}) => {
  const [translatedText, setTranslatedText] = useState('');
  const [detectedSourceName, setDetectedSourceName] = useState<string | null>(null);
  const [detectedSourceCode, setDetectedSourceCode] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [health, setHealth] = useState<HealthStatus | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: HealthStatus | null) => {
        if (active && data) {
          setHealth(data);
        }
      })
      .catch(() => {
        // Handled cleanly when user translates
      });
    return () => {
      active = false;
    };
  }, []);

  const handleClear = () => {
    onChangeSourceText('');
    setTranslatedText('');
    setDetectedSourceName(null);
    setDetectedSourceCode(null);
    setErrorMessage(null);
    setErrorCode(null);
  };

  const handleSwapLanguages = () => {
    setErrorMessage(null);
    setErrorCode(null);

    if (sourceLanguage === 'auto') {
      if (detectedSourceCode && LANGUAGE_BY_CODE.has(detectedSourceCode)) {
        if (detectedSourceCode === targetLanguage) {
          onNotify('info', 'Detected source language matches the target language.');
          return;
        }
        const prevTarget = targetLanguage;
        onChangeSourceLanguage(prevTarget);
        onChangeTargetLanguage(detectedSourceCode);
        if (translatedText.trim()) {
          onChangeSourceText(translatedText);
          setTranslatedText(sourceText);
        }
        setDetectedSourceCode(null);
        setDetectedSourceName(null);
        return;
      }
      const nextTarget = targetLanguage === 'en' ? 'te' : 'en';
      onChangeSourceLanguage(targetLanguage);
      onChangeTargetLanguage(nextTarget);
      if (translatedText.trim()) {
        onChangeSourceText(translatedText);
        setTranslatedText(sourceText);
      }
      return;
    }

    const prevSource = sourceLanguage;
    const prevTarget = targetLanguage;
    onChangeSourceLanguage(prevTarget);
    onChangeTargetLanguage(prevSource);

    if (translatedText.trim()) {
      onChangeSourceText(translatedText);
      setTranslatedText(sourceText);
    }
  };

  const handleTranslate = async () => {
    setErrorMessage(null);
    setErrorCode(null);

    const trimmed = sourceText.trim();
    if (!trimmed) {
      const msg = 'Please enter some text to translate.';
      setErrorMessage(msg);
      onNotify('error', msg);
      return;
    }

    if (sourceText.length > MAX_TRANSLATION_CHARS) {
      const msg = `Input exceeds the ${MAX_TRANSLATION_CHARS.toLocaleString()} character limit.`;
      setErrorMessage(msg);
      onNotify('error', msg);
      return;
    }

    if (sourceLanguage !== 'auto' && sourceLanguage === targetLanguage) {
      const msg = 'Source and target languages are identical. Please select a different target language.';
      setErrorMessage(msg);
      onNotify('error', msg);
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: sourceText,
          sourceLanguage,
          targetLanguage,
        }),
      });

      const data = (await response.json()) as Partial<TranslationResponse> & {
        error?: string;
        code?: string;
      };

      if (!response.ok || !data.translatedText) {
        const msg = data.error || 'Translation request failed. Please try again.';
        setErrorMessage(msg);
        setErrorCode(data.code || null);
        onNotify('error', msg);
        return;
      }

      setTranslatedText(data.translatedText);
      setDetectedSourceCode(data.detectedSourceLanguage ?? null);
      setDetectedSourceName(data.detectedSourceName ?? null);

      const sourceInfo = LANGUAGE_BY_CODE.get(sourceLanguage);
      const targetInfo = LANGUAGE_BY_CODE.get(targetLanguage);
      const resolvedSourceName =
        sourceLanguage === 'auto'
          ? data.detectedSourceName
            ? `Auto (${data.detectedSourceName})`
            : 'Auto Detect'
          : sourceInfo?.name ?? sourceLanguage;

      onTranslationComplete({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        sourceText: sourceText.trim(),
        translatedText: data.translatedText,
        sourceLanguage,
        sourceLanguageName: resolvedSourceName,
        targetLanguage,
        targetLanguageName: targetInfo?.name ?? targetLanguage,
        detectedSourceName: data.detectedSourceName ?? null,
        createdAt: data.timestamp || new Date().toISOString(),
      });

      onNotify('success', `Translated to ${targetInfo?.name ?? targetLanguage}`);
    } catch {
      const msg = 'Unable to connect to the translation server. Please verify the server is running.';
      setErrorMessage(msg);
      setErrorCode('NETWORK_ERROR');
      onNotify('error', msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!translatedText) return;
    try {
      await navigator.clipboard.writeText(translatedText);
      setCopied(true);
      onNotify('success', 'Translated text copied to clipboard.');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify('error', 'Clipboard copy was blocked by the browser.');
    }
  };

  const handleDownload = () => {
    if (!translatedText) return;
    const sourceInfo = LANGUAGE_BY_CODE.get(sourceLanguage);
    const targetInfo = LANGUAGE_BY_CODE.get(targetLanguage);
    const sourceName =
      sourceLanguage === 'auto'
        ? detectedSourceName
          ? `Auto Detect (${detectedSourceName})`
          : 'Auto Detect'
        : sourceInfo?.name ?? sourceLanguage;
    const targetName = targetInfo?.name ?? targetLanguage;

    const fileContent = [
      'Language Translation Tool Export',
      `Date: ${new Date().toLocaleString()}`,
      `Source Language: ${sourceName}`,
      `Target Language: ${targetName}`,
      '',
      '--- Original Text ---',
      sourceText.trim(),
      '',
      '--- Translated Text ---',
      translatedText,
      '',
    ].join('\n');

    const blob = new Blob([fileContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `translation-${sourceLanguage}-to-${targetLanguage}.txt`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);

    onNotify('success', 'Downloaded translation as .txt file.');
  };

  const sourceLangMeta = LANGUAGE_BY_CODE.get(sourceLanguage);
  const targetLangMeta = LANGUAGE_BY_CODE.get(targetLanguage);
  const charCount = sourceText.length;
  const isOverLimit = charCount > MAX_TRANSLATION_CHARS;

  return (
    <section
      id="workspace"
      ref={workspaceRef}
      aria-label="Translation Workspace"
      className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:pb-20"
    >
      {/* Setup warning only if server explicitly reports missing API key */}
      {health && !health.configured && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-2xl border border-pink-300 dark:border-pink-700/60 bg-pink-50/90 dark:bg-[#2c1a30]/90 px-4 py-3.5 text-sm text-[#4a1c40] dark:text-pink-100"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-pink-600 dark:text-pink-300" />
          <div>
            <p className="font-semibold">Backend Translation Service Setup Required</p>
            <p className="mt-0.5 opacity-90">
              No translation API credentials are configured on the server. Set{' '}
              <code className="font-mono-tabular rounded bg-white/80 dark:bg-black/30 px-1.5 py-0.5 text-xs">
                GEMINI_API_KEY
              </code>{' '}
              (or{' '}
              <code className="font-mono-tabular rounded bg-white/80 dark:bg-black/30 px-1.5 py-0.5 text-xs">
                GOOGLE_TRANSLATE_API_KEY
              </code>{' '}
              /{' '}
              <code className="font-mono-tabular rounded bg-white/80 dark:bg-black/30 px-1.5 py-0.5 text-xs">
                AZURE_TRANSLATOR_KEY
              </code>
              ) in your server environment and restart the server.
            </p>
          </div>
        </div>
      )}

      <div className="rounded-3xl border border-purple-200/80 dark:border-purple-800/50 bg-white/90 dark:bg-[#201734]/95 p-4 sm:p-6 lg:p-8 shadow-[0_24px_60px_-20px_rgba(124,58,237,0.16)] backdrop-blur-md">
        <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-[1fr_auto_1fr] lg:gap-5">
          {/* LEFT PANEL – SOURCE LANGUAGE */}
          <div className="flex flex-col rounded-2xl border border-purple-100 dark:border-purple-800/50 bg-gradient-to-br from-purple-50/60 via-white to-pink-50/40 dark:from-[#261c40] dark:via-[#211837] dark:to-[#281b39] p-4 sm:p-5">
            <SearchableLanguageSelect
              id="source-language-select"
              label="Source Language"
              value={sourceLanguage}
              onChange={(code) => {
                onChangeSourceLanguage(code);
                setErrorMessage(null);
              }}
              includeAutoDetect={true}
              detectedLabel={detectedSourceName}
              accent="purple"
            />

            <div className="mt-4 flex-1">
              <label htmlFor="source-text-input" className="sr-only">
                Enter text to translate
              </label>
              <textarea
                id="source-text-input"
                value={sourceText}
                dir={sourceLangMeta?.dir || 'ltr'}
                onChange={(e) => {
                  onChangeSourceText(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                    e.preventDefault();
                    handleTranslate();
                  }
                }}
                placeholder="Enter text to translate..."
                rows={7}
                className="h-48 w-full resize-none rounded-xl border border-purple-100/90 dark:border-purple-800/50 bg-white/90 dark:bg-[#19122b]/90 p-3.5 text-base leading-relaxed text-[#24183d] dark:text-purple-50 placeholder:text-[#8c7ca9] dark:placeholder:text-purple-300/45 focus:border-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-400/30"
              />
            </div>

            <div className="mt-3 flex items-center justify-between gap-3 pt-1">
              <span
                className={`font-mono-tabular text-xs font-medium ${
                  isOverLimit
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-[#6e5d91] dark:text-purple-300/80'
                }`}
              >
                {charCount.toLocaleString()} / {MAX_TRANSLATION_CHARS.toLocaleString()} characters
              </span>

              <button
                type="button"
                onClick={handleClear}
                disabled={!sourceText && !translatedText}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-purple-200 dark:border-purple-700/60 bg-white dark:bg-[#2a1f44] px-3 text-xs font-semibold text-[#524372] dark:text-purple-200 transition-colors hover:bg-pink-50 hover:text-pink-700 hover:border-pink-200 dark:hover:bg-purple-900/60 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear</span>
              </button>
            </div>
          </div>

          {/* SWAP LANGUAGE BUTTON */}
          <div className="flex items-center justify-center py-1 lg:py-0">
            <button
              type="button"
              onClick={handleSwapLanguages}
              title="Swap source and target languages"
              aria-label="Swap source and target languages"
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-purple-200 dark:border-purple-700/60 bg-gradient-to-br from-purple-100 via-blue-50 to-pink-100 dark:from-purple-900/70 dark:via-blue-950/60 dark:to-pink-950/60 text-purple-700 dark:text-purple-200 shadow-sm transition-transform duration-150 hover:scale-105 hover:border-purple-300 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
            >
              <ArrowLeftRight className="h-5 w-5 rotate-90 lg:rotate-0" aria-hidden="true" />
            </button>
          </div>

          {/* RIGHT PANEL – TARGET LANGUAGE */}
          <div className="flex flex-col rounded-2xl border border-blue-100 dark:border-purple-800/50 bg-gradient-to-br from-blue-50/55 via-white to-emerald-50/45 dark:from-[#1b203a] dark:via-[#201937] dark:to-[#18272a] p-4 sm:p-5">
            <SearchableLanguageSelect
              id="target-language-select"
              label="Target Language"
              value={targetLanguage}
              onChange={(code) => {
                onChangeTargetLanguage(code);
                setErrorMessage(null);
              }}
              includeAutoDetect={false}
              accent="blue"
            />

            <div className="mt-4 flex-1">
              <div
                aria-live="polite"
                aria-label="Translated text"
                dir={targetLangMeta?.dir || 'ltr'}
                className="h-48 w-full overflow-y-auto rounded-xl border border-blue-100/90 dark:border-purple-800/50 bg-white/90 dark:bg-[#19122b]/90 p-3.5 text-base leading-relaxed text-[#24183d] dark:text-purple-50"
              >
                {isLoading ? (
                  <div className="flex h-full flex-col justify-center gap-3">
                    <div className="flex items-center gap-2 text-sm font-medium text-purple-700 dark:text-purple-300">
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Translating into {targetLangMeta?.name ?? targetLanguage}...</span>
                    </div>
                    <div className="space-y-2.5">
                      <div className="h-3.5 w-4/5 animate-pulse rounded-full bg-purple-100 dark:bg-purple-800/50" />
                      <div className="h-3.5 w-3/5 animate-pulse rounded-full bg-blue-100 dark:bg-blue-900/40" />
                      <div className="h-3.5 w-2/3 animate-pulse rounded-full bg-emerald-100 dark:bg-emerald-900/40" />
                    </div>
                  </div>
                ) : errorMessage ? (
                  <div className="flex h-full flex-col justify-center gap-2 rounded-xl bg-rose-50/80 dark:bg-rose-950/30 p-3 text-sm text-rose-800 dark:text-rose-200">
                    <div className="flex items-center gap-2 font-semibold">
                      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>
                        {errorCode === 'API_KEY_MISSING'
                          ? 'Translation API Key Missing'
                          : 'Translation Could Not Complete'}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed opacity-90">{errorMessage}</p>
                  </div>
                ) : translatedText ? (
                  <p className="whitespace-pre-wrap break-words">{translatedText}</p>
                ) : (
                  <p className="text-[#8c7ca9] dark:text-purple-300/45">
                    Your translated text will appear here...
                  </p>
                )}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="text-xs font-medium text-[#5e5280] dark:text-purple-300/80">
                {detectedSourceName && sourceLanguage === 'auto'
                  ? `Detected: ${detectedSourceName}`
                  : targetLangMeta
                    ? `${targetLangMeta.name} · ${targetLangMeta.nativeName}`
                    : ''}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  disabled={!translatedText || isLoading}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-blue-200 dark:border-purple-700/60 bg-white dark:bg-[#271d40] px-3 text-xs font-semibold text-[#3b295e] dark:text-purple-100 transition-colors hover:bg-blue-50 hover:text-blue-700 dark:hover:bg-purple-900/60 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  {copied ? (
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

                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={!translatedText || isLoading}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-emerald-200 dark:border-emerald-700/50 bg-emerald-50/70 dark:bg-emerald-950/35 px-3 text-xs font-semibold text-emerald-800 dark:text-emerald-200 transition-colors hover:bg-emerald-100/80 dark:hover:bg-emerald-900/50 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download .txt</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Primary Translate CTA Row */}
        <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-purple-100 dark:border-purple-800/40 pt-5 sm:flex-row">
          <p className="text-xs text-[#6d5c8f] dark:text-purple-300/75">
            Tip: Press <kbd className="rounded border border-purple-200 dark:border-purple-700 bg-purple-50 dark:bg-purple-950 px-1.5 py-0.5 font-mono-tabular text-[11px]">Ctrl</kbd> +{' '}
            <kbd className="rounded border border-purple-200 dark:border-purple-700 bg-purple-50 dark:bg-purple-950 px-1.5 py-0.5 font-mono-tabular text-[11px]">Enter</kbd> to translate quickly.
          </p>

          <button
            type="button"
            onClick={handleTranslate}
            disabled={isLoading}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-purple-600 via-blue-600 to-pink-500 px-8 py-3.5 text-base font-semibold text-white shadow-[0_14px_30px_-8px_rgba(124,58,237,0.45)] transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-[0_18px_34px_-8px_rgba(37,99,235,0.45)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-65 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                <span>Translating...</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Translate Now</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
};
