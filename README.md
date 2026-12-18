# Language Translation Tool

Language Translation Tool is a full-stack AI-powered language translation web application built with React, TypeScript, Tailwind CSS, Express, and real backend translation APIs.

## Features

- **Instant AI Translation**: Real server-side translation across 21 global and Indian languages.
- **21 Supported Languages**: English, Telugu, Hindi, Tamil, Kannada, Malayalam, Bengali, Marathi, Gujarati, Punjabi, Urdu, Spanish, French, German, Italian, Portuguese, Japanese, Korean, Chinese, Arabic, and Russian.
- **Smart Language Detection**: Automatic source language detection (`Auto Detect`) with detected language display.
- **Searchable Language Dropdowns**: Filter languages quickly by English name, native script, or ISO code.
- **Copy & Download**: One-click clipboard copy and `.txt` file export.
- **Swap Languages & Clear**: Swap source and target languages (including smart handling when Auto Detect has identified a language) and clear inputs cleanly.
- **Translation History**: Persistent local browser storage (`localStorage`) with timestamps, copy, reload into workspace, and clear history controls.
- **Pastel Light & Dark Themes**: Soft lavender, purple, light pink, bright blue, soft green, and pure white pastel theme by default, with an optional dark mode toggle.

## Setup & Running Locally

### 1. Configure Environment Variables
Copy `.env.example` to `.env` in the project root and configure your translation API key:

```env
GEMINI_API_KEY="your_gemini_api_key"
```

(Optional server-side fallback providers `GOOGLE_TRANSLATE_API_KEY` or `AZURE_TRANSLATOR_KEY` / `AZURE_TRANSLATOR_REGION` are also supported.)

### 2. Install Dependencies
```bash
npm install
```

### 3. Start the Backend and Frontend
The Express backend (`server.ts`) serves both the API routes (`/api/translate`, `/api/health`) and the Vite frontend on port `3000`:

- **Development**:
  ```bash
  npm run dev
  ```
  Then open `http://localhost:3000`.
- **Production**:
  ```bash
  npm run build
  NODE_ENV=production npm start
  ```

## Backend API Endpoints

- `GET /api/health` — Reports server readiness and active translation provider status (`configured`).
- `POST /api/translate` — Validates input and translates text using the configured backend translation API.
  - Request body: `{ "text": "Hello", "sourceLanguage": "en", "targetLanguage": "te" }` (`sourceLanguage` may be `"auto"`).
  - Response: `{ "translatedText": "...", "sourceLanguage": "en", "targetLanguage": "te", "detectedSourceLanguage": "en", "detectedSourceName": "English", "provider": "...", "timestamp": "..." }`
