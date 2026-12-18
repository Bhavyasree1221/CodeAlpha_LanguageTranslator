import type { TranslationHistoryItem } from '../types/translation';

const HISTORY_STORAGE_KEY = 'ltt_translation_history_v1';
const THEME_STORAGE_KEY = 'ltt_theme_v1';
const MAX_HISTORY_ITEMS = 50;

export function loadTranslationHistory(): TranslationHistoryItem[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is TranslationHistoryItem =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.sourceText === 'string' &&
        typeof item.translatedText === 'string' &&
        typeof item.sourceLanguage === 'string' &&
        typeof item.targetLanguage === 'string'
    );
  } catch {
    return [];
  }
}

export function saveTranslationHistory(items: TranslationHistoryItem[]): void {
  try {
    const trimmed = items.slice(0, MAX_HISTORY_ITEMS);
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearTranslationHistory(): void {
  try {
    window.localStorage.removeItem(HISTORY_STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
}

export function loadThemePreference(): 'light' | 'dark' {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveThemePreference(theme: 'light' | 'dark'): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage access errors
  }
}
