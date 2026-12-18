import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, Sparkles } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../constants/languages';

interface SearchableLanguageSelectProps {
  id: string;
  label: string;
  value: string;
  onChange: (code: string) => void;
  includeAutoDetect?: boolean;
  detectedLabel?: string | null;
  accent?: 'purple' | 'blue';
}

export const SearchableLanguageSelect: React.FC<SearchableLanguageSelectProps> = ({
  id,
  label,
  value,
  onChange,
  includeAutoDetect = false,
  detectedLabel = null,
  accent = 'purple',
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setQuery('');
      requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
    }
  }, [open]);

  const filteredLanguages = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SUPPORTED_LANGUAGES;
    return SUPPORTED_LANGUAGES.filter(
      (lang) =>
        lang.name.toLowerCase().includes(q) ||
        lang.nativeName.toLowerCase().includes(q) ||
        lang.code.toLowerCase().includes(q)
    );
  }, [query]);

  const selectedLanguage = useMemo(
    () => SUPPORTED_LANGUAGES.find((lang) => lang.code === value),
    [value]
  );

  const displayText =
    value === 'auto'
      ? detectedLabel
        ? `Auto Detect (${detectedLabel})`
        : 'Auto Detect'
      : selectedLanguage
        ? `${selectedLanguage.name} (${selectedLanguage.nativeName})`
        : 'Select language';

  const ringClass =
    accent === 'purple'
      ? 'focus-visible:ring-purple-500 border-purple-200 dark:border-purple-700/60 hover:border-purple-300 dark:hover:border-purple-600'
      : 'focus-visible:ring-blue-500 border-blue-200 dark:border-blue-700/60 hover:border-blue-300 dark:hover:border-blue-600';

  return (
    <div ref={containerRef} className="relative w-full">
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-semibold tracking-wide text-[#6b5a8e] dark:text-purple-300/90"
      >
        {label}
      </label>

      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex h-11 w-full items-center justify-between gap-2 rounded-xl border bg-white/95 dark:bg-[#221938] px-3.5 text-left text-sm font-semibold text-[#24183d] dark:text-purple-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${ringClass}`}
      >
        <span className="flex min-w-0 items-center gap-2">
          {value === 'auto' && (
            <Sparkles className="h-4 w-4 shrink-0 text-purple-600 dark:text-purple-300" aria-hidden="true" />
          )}
          <span className="truncate">{displayText}</span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#6b5a8e] dark:text-purple-300 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={label}
          className="absolute left-0 right-0 z-30 mt-2 overflow-hidden rounded-2xl border border-purple-200 dark:border-purple-700/70 bg-white dark:bg-[#23193b] shadow-[0_20px_45px_-12px_rgba(91,33,182,0.22)]"
        >
          <div className="border-b border-purple-100 dark:border-purple-800/50 p-2.5">
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-3 h-4 w-4 text-[#7c6a9e] dark:text-purple-300/70"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search language..."
                aria-label={`Search ${label}`}
                className="h-9 w-full rounded-lg border border-purple-100 dark:border-purple-700/60 bg-purple-50/60 dark:bg-[#1a132c] pl-9 pr-3 text-sm text-[#24183d] dark:text-purple-50 placeholder:text-[#8b7ba9] dark:placeholder:text-purple-300/50 focus:border-purple-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="max-h-64 overflow-y-auto p-1.5">
            {includeAutoDetect &&
              (!query.trim() || 'auto detect'.includes(query.trim().toLowerCase())) && (
                <button
                  type="button"
                  role="option"
                  aria-selected={value === 'auto'}
                  onClick={() => {
                    onChange('auto');
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors cursor-pointer ${
                    value === 'auto'
                      ? 'bg-purple-100/90 dark:bg-purple-800/60 font-semibold text-purple-900 dark:text-purple-100'
                      : 'text-[#2e204b] dark:text-purple-100 hover:bg-purple-50 dark:hover:bg-purple-900/40'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-purple-600 dark:text-purple-300" aria-hidden="true" />
                    <span>Auto Detect</span>
                  </span>
                  {value === 'auto' && <Check className="h-4 w-4 text-purple-700 dark:text-purple-200" />}
                </button>
              )}

            {filteredLanguages.length === 0 ? (
              <div className="px-3 py-5 text-center text-sm text-[#7c6a9e] dark:text-purple-300/70">
                No matching languages found.
              </div>
            ) : (
              filteredLanguages.map((lang) => {
                const isSelected = value === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onChange(lang.code);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-purple-100/90 dark:bg-purple-800/60 font-semibold text-purple-900 dark:text-purple-100'
                        : 'text-[#2e204b] dark:text-purple-100 hover:bg-purple-50 dark:hover:bg-purple-900/40'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="truncate">{lang.name}</span>
                      <span className="truncate text-xs text-[#736296] dark:text-purple-300/75">
                        {lang.nativeName}
                      </span>
                    </span>
                    {isSelected && (
                      <Check className="h-4 w-4 shrink-0 text-purple-700 dark:text-purple-200" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
