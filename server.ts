import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import {
  LANGUAGE_BY_CODE,
  MAX_TRANSLATION_CHARS,
  SUPPORTED_LANGUAGES,
} from './src/constants/languages.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const PLACEHOLDER_KEYS = new Set([
  '',
  'MY_GEMINI_API_KEY',
  'YOUR_GEMINI_API_KEY',
  'your_api_key_here',
]);

function getValidEnv(name: string): string | null {
  const raw = process.env[name]?.trim() ?? '';
  if (!raw || PLACEHOLDER_KEYS.has(raw)) {
    return null;
  }
  return raw;
}

function getProviderStatus() {
  const geminiKey = getValidEnv('GEMINI_API_KEY');
  const googleTranslateKey = getValidEnv('GOOGLE_TRANSLATE_API_KEY');
  const azureKey = getValidEnv('AZURE_TRANSLATOR_KEY');

  const activeProvider = geminiKey
    ? 'gemini'
    : googleTranslateKey
      ? 'google_cloud'
      : azureKey
        ? 'microsoft_translator'
        : null;

  return {
    gemini: Boolean(geminiKey),
    googleCloud: Boolean(googleTranslateKey),
    microsoftTranslator: Boolean(azureKey),
    activeProvider,
    configured: Boolean(activeProvider),
  };
}

interface TranslationOutcome {
  translatedText: string;
  detectedSourceLanguage: string | null;
  detectedSourceName: string | null;
  provider: string;
}

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error: unknown) {
      lastError = error;
      const errObj = error as { status?: number; code?: string | number };
      const status = typeof errObj?.status === 'number' ? errObj.status : 0;
      const isRetryable = status === 502 || status === 503 || status === 504;
      if (!isRetryable || attempt === maxRetries) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1)));
    }
  }
  throw lastError;
}

async function translateWithGemini(
  text: string,
  sourceCode: string,
  targetCode: string
): Promise<TranslationOutcome> {
  const apiKey = getValidEnv('GEMINI_API_KEY');
  if (!apiKey) {
    throw Object.assign(new Error('GEMINI_API_KEY is missing.'), {
      status: 503,
      code: 'API_KEY_MISSING',
    });
  }

  const targetLang = LANGUAGE_BY_CODE.get(targetCode);
  if (!targetLang) {
    throw Object.assign(new Error('Unsupported target language.'), {
      status: 400,
      code: 'UNSUPPORTED_LANGUAGE',
    });
  }

  const sourceLang = sourceCode === 'auto' ? null : LANGUAGE_BY_CODE.get(sourceCode);
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  const supportedList = SUPPORTED_LANGUAGES.map((l) => `${l.code} (${l.name})`).join(', ');
  const sourceDirective = sourceLang
    ? `Source language is ${sourceLang.name} (${sourceLang.code}).`
    : `Auto-detect the source language of the input text. Match the closest language code from: ${supportedList} (or ISO 639-1 code if outside the list).`;

  const scriptHint =
    targetCode === 'kn'
      ? ' Write purely in Kannada script (ಕನ್ನಡ ಲಿಪಿ).'
      : targetCode === 'te'
        ? ' Write purely in Telugu script (తెలుగు లిಪಿ).'
        : '';

  const runGeminiPass = async (
    modelName: 'gemini-3.5-flash-lite' | 'gemini-4-hydrogen',
    thinkingLevel: 'minimal' | 'low',
    extraNote = ''
  ) => {
    const interaction = await withRetry(() =>
      ai.interactions.create({
        model: modelName,
        system_instruction:
          'You are a precision multilingual translation engine. ' +
          'Translate the user-provided text accurately, naturally, and completely into the exact requested target language and its native Unicode script while preserving formatting, line breaks, tone, punctuation, and meaning. ' +
          'Do not add commentary, explanations, quotes, or notes—return only the JSON matching the requested schema.',
        input:
          `${sourceDirective}\n` +
          `Target language: ${targetLang.name} (${targetLang.nativeName}, ISO code "${targetLang.code}").${scriptHint}${extraNote}\n\n` +
          `Text to translate:\n"""\n${text}\n"""`,
        generation_config: {
          thinking_level: thinkingLevel,
        },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              translatedText: {
                type: 'string',
                description: 'The exact translated text in the target language.',
              },
              detectedSourceCode: {
                type: 'string',
                description: 'Two-letter ISO 639-1 code of the detected or specified source language.',
              },
              detectedSourceName: {
                type: 'string',
                description: 'English name of the detected or specified source language.',
              },
            },
            required: ['translatedText', 'detectedSourceCode', 'detectedSourceName'],
          },
        },
      })
    );

    const rawJson = interaction.output_text?.trim();
    if (!rawJson) {
      throw Object.assign(new Error('Translation service returned an empty response.'), {
        status: 502,
        code: 'EMPTY_RESPONSE',
      });
    }

    let parsedResult: {
      translatedText?: string;
      detectedSourceCode?: string;
      detectedSourceName?: string;
    };
    try {
      parsedResult = JSON.parse(rawJson);
    } catch {
      throw Object.assign(new Error('Failed to parse translation response.'), {
        status: 502,
        code: 'PARSE_ERROR',
      });
    }

    if (!parsedResult.translatedText || typeof parsedResult.translatedText !== 'string') {
      throw Object.assign(new Error('Translation output was missing from the response.'), {
        status: 502,
        code: 'INVALID_RESPONSE',
      });
    }

    return parsedResult as {
      translatedText: string;
      detectedSourceCode?: string;
      detectedSourceName?: string;
    };
  };

  let parsed = await runGeminiPass('gemini-3.5-flash-lite', 'minimal');
  const hasWrongScript =
    (targetCode === 'kn' && /[\u0C00-\u0C7F]/.test(parsed.translatedText)) ||
    (targetCode === 'te' && /[\u0C80-\u0CFF]/.test(parsed.translatedText));

  if (hasWrongScript) {
    parsed = await runGeminiPass(
      'gemini-4-hydrogen',
      'low',
      ` Ensure 100% of characters use ${targetLang.name} (${targetLang.nativeName}) script.`
    );
  }

  const detectedCode = parsed.detectedSourceCode?.toLowerCase().trim() || null;
  const matchedKnown = detectedCode ? LANGUAGE_BY_CODE.get(detectedCode) : undefined;

  return {
    translatedText: parsed.translatedText,
    detectedSourceLanguage: sourceCode === 'auto' ? detectedCode : sourceCode,
    detectedSourceName:
      sourceCode === 'auto'
        ? matchedKnown?.name ?? parsed.detectedSourceName ?? null
        : sourceLang?.name ?? null,
    provider: 'AI Translation Engine',
  };
}

async function translateWithGoogleCloud(
  text: string,
  sourceCode: string,
  targetCode: string
): Promise<TranslationOutcome> {
  const apiKey = getValidEnv('GOOGLE_TRANSLATE_API_KEY');
  if (!apiKey) {
    throw Object.assign(new Error('GOOGLE_TRANSLATE_API_KEY is missing.'), {
      status: 503,
      code: 'API_KEY_MISSING',
    });
  }

  const body: Record<string, string> = {
    q: text,
    target: targetCode === 'zh' ? 'zh-CN' : targetCode,
    format: 'text',
  };
  if (sourceCode !== 'auto') {
    body.source = sourceCode === 'zh' ? 'zh-CN' : sourceCode;
  }

  const response = await fetch(
    `https://translation.googleapis.com/language/translate/v2?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }
  );

  const payload = (await response.json()) as {
    data?: {
      translations?: Array<{
        translatedText?: string;
        detectedSourceLanguage?: string;
      }>;
    };
    error?: { message?: string; code?: number };
  };

  if (!response.ok) {
    throw Object.assign(
      new Error(payload?.error?.message || 'Google Cloud Translation request failed.'),
      {
        status: response.status,
        code: 'UPSTREAM_ERROR',
      }
    );
  }

  const item = payload?.data?.translations?.[0];
  if (!item?.translatedText) {
    throw Object.assign(new Error('Google Cloud Translation returned no text.'), {
      status: 502,
      code: 'EMPTY_RESPONSE',
    });
  }

  const detectedRaw = item.detectedSourceLanguage?.split('-')[0] || null;
  const detectedInfo = detectedRaw ? LANGUAGE_BY_CODE.get(detectedRaw) : undefined;

  return {
    translatedText: item.translatedText,
    detectedSourceLanguage: sourceCode === 'auto' ? detectedRaw : sourceCode,
    detectedSourceName:
      sourceCode === 'auto'
        ? detectedInfo?.name ?? detectedRaw
        : LANGUAGE_BY_CODE.get(sourceCode)?.name ?? null,
    provider: 'Google Cloud Translation',
  };
}

async function translateWithMicrosoft(
  text: string,
  sourceCode: string,
  targetCode: string
): Promise<TranslationOutcome> {
  const apiKey = getValidEnv('AZURE_TRANSLATOR_KEY');
  const region = getValidEnv('AZURE_TRANSLATOR_REGION') || 'global';
  if (!apiKey) {
    throw Object.assign(new Error('AZURE_TRANSLATOR_KEY is missing.'), {
      status: 503,
      code: 'API_KEY_MISSING',
    });
  }

  const toLang = targetCode === 'zh' ? 'zh-Hans' : targetCode;
  const params = new URLSearchParams({ 'api-version': '3.0', to: toLang });
  if (sourceCode !== 'auto') {
    params.set('from', sourceCode === 'zh' ? 'zh-Hans' : sourceCode);
  }

  const response = await fetch(
    `https://api.cognitive.microsofttranslator.com/translate?${params.toString()}`,
    {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': apiKey,
        'Ocp-Apim-Subscription-Region': region,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify([{ Text: text }]),
    }
  );

  const payload = (await response.json()) as
    | Array<{
        detectedLanguage?: { language?: string };
        translations?: Array<{ text?: string }>;
      }>
    | { error?: { message?: string } };

  if (!response.ok || !Array.isArray(payload)) {
    const errMsg =
      !Array.isArray(payload) && payload?.error?.message
        ? payload.error.message
        : 'Microsoft Translator request failed.';
    throw Object.assign(new Error(errMsg), {
      status: response.status || 502,
      code: 'UPSTREAM_ERROR',
    });
  }

  const first = payload[0];
  const translatedText = first?.translations?.[0]?.text;
  if (!translatedText) {
    throw Object.assign(new Error('Microsoft Translator returned no text.'), {
      status: 502,
      code: 'EMPTY_RESPONSE',
    });
  }

  const detectedRaw = first?.detectedLanguage?.language?.split('-')[0] || null;
  const detectedInfo = detectedRaw ? LANGUAGE_BY_CODE.get(detectedRaw) : undefined;

  return {
    translatedText,
    detectedSourceLanguage: sourceCode === 'auto' ? detectedRaw : sourceCode,
    detectedSourceName:
      sourceCode === 'auto'
        ? detectedInfo?.name ?? detectedRaw
        : LANGUAGE_BY_CODE.get(sourceCode)?.name ?? null,
    provider: 'Microsoft Translator',
  };
}

function mapTranslationError(error: unknown): { status: number; code: string; message: string } {
  const err = error as {
    status?: number;
    code?: string;
    message?: string;
  };
  const msg = err?.message || 'An unexpected error occurred during translation.';
  const status = typeof err?.status === 'number' && err.status >= 400 ? err.status : 500;

  if (err?.code === 'API_KEY_MISSING') {
    return { status: 503, code: 'API_KEY_MISSING', message: msg };
  }
  if (status === 400 || msg.includes('API_KEY_INVALID')) {
    return {
      status: status === 400 ? 400 : 502,
      code: 'INVALID_REQUEST',
      message: msg.includes('API_KEY_INVALID')
        ? 'The configured translation API key appears invalid. Please verify your server environment configuration.'
        : msg,
    };
  }
  if (status === 403 || msg.includes('PERMISSION_DENIED')) {
    return {
      status: 403,
      code: 'PERMISSION_DENIED',
      message: 'Translation API access was denied. Please check your server API key permissions.',
    };
  }
  if (status === 429 || msg.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      code: 'RATE_LIMITED',
      message: 'Translation rate limit reached. Please wait a moment and try again.',
    };
  }
  return {
    status,
    code: err?.code || 'TRANSLATION_FAILED',
    message: msg,
  };
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const providers = getProviderStatus();
    res.json({
      status: 'ok',
      service: 'Language Translation Tool API',
      configured: providers.configured,
      activeProvider: providers.activeProvider,
      providers: {
        gemini: providers.gemini,
        googleCloud: providers.googleCloud,
        microsoftTranslator: providers.microsoftTranslator,
      },
      supportedLanguagesCount: SUPPORTED_LANGUAGES.length,
    });
  });

  app.post('/api/translate', async (req: Request, res: Response) => {
    const body = req.body as {
      text?: unknown;
      sourceLanguage?: unknown;
      targetLanguage?: unknown;
    };

    const rawText = typeof body?.text === 'string' ? body.text : '';
    const trimmedText = rawText.trim();
    const sourceLanguage =
      typeof body?.sourceLanguage === 'string' ? body.sourceLanguage.trim().toLowerCase() : 'auto';
    const targetLanguage =
      typeof body?.targetLanguage === 'string' ? body.targetLanguage.trim().toLowerCase() : '';

    if (!trimmedText) {
      res.status(400).json({
        error: 'Please enter text to translate.',
        code: 'EMPTY_INPUT',
      });
      return;
    }

    if (rawText.length > MAX_TRANSLATION_CHARS) {
      res.status(400).json({
        error: `Text exceeds the ${MAX_TRANSLATION_CHARS.toLocaleString()} character limit.`,
        code: 'TEXT_TOO_LONG',
      });
      return;
    }

    if (sourceLanguage !== 'auto' && !LANGUAGE_BY_CODE.has(sourceLanguage)) {
      res.status(400).json({
        error: `Unsupported source language: "${sourceLanguage}".`,
        code: 'UNSUPPORTED_LANGUAGE',
      });
      return;
    }

    if (!targetLanguage || !LANGUAGE_BY_CODE.has(targetLanguage)) {
      res.status(400).json({
        error: `Unsupported target language: "${targetLanguage || 'none'}".`,
        code: 'UNSUPPORTED_LANGUAGE',
      });
      return;
    }

    if (sourceLanguage !== 'auto' && sourceLanguage === targetLanguage) {
      res.status(400).json({
        error: 'Source and target languages cannot be the same. Please select a different target language.',
        code: 'SAME_LANGUAGE',
      });
      return;
    }

    const providers = getProviderStatus();
    if (!providers.configured) {
      res.status(503).json({
        error:
          'No translation API key is configured on the server. Set GEMINI_API_KEY (or GOOGLE_TRANSLATE_API_KEY / AZURE_TRANSLATOR_KEY) in your environment and restart the server.',
        code: 'API_KEY_MISSING',
      });
      return;
    }

    try {
      let result: TranslationOutcome;
      if (providers.activeProvider === 'gemini') {
        result = await translateWithGemini(rawText, sourceLanguage, targetLanguage);
      } else if (providers.activeProvider === 'google_cloud') {
        result = await translateWithGoogleCloud(rawText, sourceLanguage, targetLanguage);
      } else {
        result = await translateWithMicrosoft(rawText, sourceLanguage, targetLanguage);
      }

      res.json({
        translatedText: result.translatedText,
        sourceLanguage,
        targetLanguage,
        detectedSourceLanguage: result.detectedSourceLanguage,
        detectedSourceName: result.detectedSourceName,
        provider: result.provider,
        timestamp: new Date().toISOString(),
      });
    } catch (error: unknown) {
      const mapped = mapTranslationError(error);
      res.status(mapped.status).json({
        error: mapped.message,
        code: mapped.code,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Language Translation Tool server listening on http://localhost:${PORT}`);
  });
}

createApp();
