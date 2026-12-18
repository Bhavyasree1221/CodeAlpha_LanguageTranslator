export interface TranslationResponse {
  translatedText: string;
  sourceLanguage: string;
  targetLanguage: string;
  detectedSourceLanguage: string | null;
  detectedSourceName: string | null;
  provider: string;
  timestamp: string;
}

export interface TranslationHistoryItem {
  id: string;
  sourceText: string;
  translatedText: string;
  sourceLanguage: string;
  sourceLanguageName: string;
  targetLanguage: string;
  targetLanguageName: string;
  detectedSourceName?: string | null;
  createdAt: string;
}

export interface HealthStatus {
  status: string;
  service: string;
  configured: boolean;
  activeProvider: string | null;
  supportedLanguagesCount: number;
}

export interface ToastNotice {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}
