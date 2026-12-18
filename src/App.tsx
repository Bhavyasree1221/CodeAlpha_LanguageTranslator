import { useCallback, useEffect, useRef, useState } from 'react';
import { Globe } from 'lucide-react';
import { AboutSection } from './components/AboutSection';
import { FeaturesSection } from './components/FeaturesSection';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ToastContainer } from './components/ToastContainer';
import { TranslationHistory } from './components/TranslationHistory';
import { TranslationWorkspace } from './components/TranslationWorkspace';
import { LANGUAGE_BY_CODE } from './constants/languages';
import type { ToastNotice, TranslationHistoryItem } from './types/translation';
import {
  clearTranslationHistory,
  loadThemePreference,
  loadTranslationHistory,
  saveThemePreference,
  saveTranslationHistory,
} from './utils/storage';

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadThemePreference());
  const [sourceLanguage, setSourceLanguage] = useState<string>('auto');
  const [targetLanguage, setTargetLanguage] = useState<string>('te');
  const [sourceText, setSourceText] = useState<string>('');
  const [history, setHistory] = useState<TranslationHistoryItem[]>(() => loadTranslationHistory());
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  const workspaceRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveThemePreference(theme);
  }, [theme]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(
    (type: ToastNotice['type'], message: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 4200);
    },
    [dismissToast]
  );

  const scrollToWorkspace = useCallback(() => {
    workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleTryGreeting = useCallback(
    (text: string, code: string) => {
      setSourceLanguage(code);
      if (targetLanguage === code) {
        setTargetLanguage(code === 'en' ? 'te' : 'en');
      }
      setSourceText(text);
      scrollToWorkspace();
    },
    [scrollToWorkspace, targetLanguage]
  );

  const handleTranslationComplete = useCallback((entry: TranslationHistoryItem) => {
    setHistory((prev) => {
      const next = [entry, ...prev].slice(0, 50);
      saveTranslationHistory(next);
      return next;
    });
  }, []);

  const handleClearHistory = useCallback(() => {
    clearTranslationHistory();
    setHistory([]);
    notify('info', 'Translation history cleared.');
  }, [notify]);

  const handleRemoveHistoryItem = useCallback((id: string) => {
    setHistory((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveTranslationHistory(next);
      return next;
    });
  }, []);

  const handleReuseHistoryItem = useCallback(
    (item: TranslationHistoryItem) => {
      setSourceLanguage(item.sourceLanguage);
      setTargetLanguage(item.targetLanguage);
      setSourceText(item.sourceText);
      scrollToWorkspace();
      notify('info', 'Loaded translation entry into workspace.');
    },
    [notify, scrollToWorkspace]
  );

  const handleSelectTargetFromAbout = useCallback(
    (code: string) => {
      if (sourceLanguage === code) {
        setSourceLanguage('auto');
      }
      setTargetLanguage(code);
      const lang = LANGUAGE_BY_CODE.get(code);
      scrollToWorkspace();
      if (lang) {
        notify('info', `Target language set to ${lang.name}.`);
      }
    },
    [notify, scrollToWorkspace, sourceLanguage]
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
      />

      <main className="flex-1">
        <Hero onStartTranslating={scrollToWorkspace} onTryGreeting={handleTryGreeting} />

        <TranslationWorkspace
          sourceLanguage={sourceLanguage}
          targetLanguage={targetLanguage}
          sourceText={sourceText}
          onChangeSourceLanguage={setSourceLanguage}
          onChangeTargetLanguage={setTargetLanguage}
          onChangeSourceText={setSourceText}
          onTranslationComplete={handleTranslationComplete}
          onNotify={notify}
          workspaceRef={workspaceRef}
        />

        <FeaturesSection />

        <TranslationHistory
          items={history}
          onClearHistory={handleClearHistory}
          onRemoveItem={handleRemoveHistoryItem}
          onReuseItem={handleReuseHistoryItem}
          onNotify={notify}
        />

        <AboutSection onSelectTargetLanguage={handleSelectTargetFromAbout} />
      </main>

      <footer className="border-t border-purple-200/70 dark:border-purple-800/40 bg-white/75 dark:bg-[#191229]/85 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-7 text-sm text-[#5b4b7b] dark:text-purple-300/80 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2 font-display font-semibold text-[#24183d] dark:text-purple-100">
            <Globe className="h-4 w-4 text-purple-600 dark:text-purple-300" aria-hidden="true" />
            <span>Language Translation Tool</span>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-medium">
            <a href="#home" className="hover:text-purple-700 dark:hover:text-purple-200">
              Home
            </a>
            <a href="#workspace" className="hover:text-purple-700 dark:hover:text-purple-200">
              Translator
            </a>
            <a href="#features" className="hover:text-purple-700 dark:hover:text-purple-200">
              Features
            </a>
            <a href="#history" className="hover:text-purple-700 dark:hover:text-purple-200">
              History
            </a>
            <a href="#about" className="hover:text-purple-700 dark:hover:text-purple-200">
              About
            </a>
          </div>

          <p className="text-xs">&copy; {new Date().getFullYear()} Language Translation Tool. All rights reserved.</p>
        </div>
      </footer>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
