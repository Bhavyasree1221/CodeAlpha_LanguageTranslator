import React from 'react';
import { ArrowDownRight } from 'lucide-react';

interface HeroProps {
  onStartTranslating: () => void;
  onTryGreeting: (text: string, sourceCode: string) => void;
}

const FLOATING_GREETINGS = [
  {
    text: 'నమస్కారం',
    lang: 'Telugu',
    code: 'te',
    position: 'top-3 left-2 sm:top-6 sm:left-0',
    tint: 'bg-white/95 dark:bg-[#271d3f]/95 border-purple-200 dark:border-purple-700/60 text-purple-800 dark:text-purple-200',
    anim: 'animate-float-slow',
  },
  {
    text: 'Bonjour',
    lang: 'French',
    code: 'fr',
    position: 'top-4 right-2 sm:top-8 sm:right-2',
    tint: 'bg-pink-50/95 dark:bg-[#2e1b38]/95 border-pink-200 dark:border-pink-700/50 text-pink-800 dark:text-pink-200',
    anim: 'animate-float-delayed',
  },
  {
    text: 'नमस्ते',
    lang: 'Hindi',
    code: 'hi',
    position: 'bottom-16 left-0 sm:bottom-20 sm:-left-2',
    tint: 'bg-blue-50/95 dark:bg-[#1c2340]/95 border-blue-200 dark:border-blue-700/50 text-blue-800 dark:text-blue-200',
    anim: 'animate-float-delayed',
  },
  {
    text: 'こんにちは',
    lang: 'Japanese',
    code: 'ja',
    position: 'bottom-8 right-2 sm:bottom-12 sm:right-0',
    tint: 'bg-emerald-50/95 dark:bg-[#172b28]/95 border-emerald-200 dark:border-emerald-700/50 text-emerald-800 dark:text-emerald-200',
    anim: 'animate-float-slow',
  },
];

const LANGUAGE_GLYPHS = [
  { symbol: 'అ', pos: 'top-20 left-14 text-purple-400/75 dark:text-purple-400/50' },
  { symbol: '文', pos: 'top-16 right-20 text-blue-400/75 dark:text-blue-400/50' },
  { symbol: 'Ω', pos: 'bottom-28 right-16 text-pink-400/75 dark:text-pink-400/50' },
  { symbol: 'क', pos: 'bottom-4 left-24 text-emerald-500/70 dark:text-emerald-400/50' },
];

export const Hero: React.FC<HeroProps> = ({ onStartTranslating, onTryGreeting }) => {
  return (
    <section
      id="home"
      className="relative overflow-hidden pt-10 pb-12 sm:pt-14 sm:pb-16 lg:pt-16 lg:pb-20"
    >
      {/* Soft pastel ambient washes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-purple-300/25 dark:bg-purple-600/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 right-1/5 h-64 w-64 rounded-full bg-pink-200/35 dark:bg-pink-600/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/2 h-60 w-80 -translate-x-1/2 rounded-full bg-emerald-200/25 dark:bg-emerald-500/10 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12">
        {/* Left column: Headline, value proposition, CTA */}
        <div className="lg:col-span-6 text-center lg:text-left">
          <p className="mb-3 text-sm font-medium tracking-wide text-purple-700 dark:text-purple-300">
            Language Translation Tool · 21 Languages · Instant AI Translation
          </p>

          <h1 className="font-display text-4xl font-bold tracking-tight text-[#24183d] dark:text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08] [text-wrap:balance]">
            Break Language Barriers with{' '}
            <span className="bg-gradient-to-r from-purple-600 via-blue-600 to-pink-500 bg-clip-text text-transparent">
              AI
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[#524372] dark:text-purple-200/85 sm:text-lg lg:mx-0">
            Translate words, sentences, and conversations instantly across multiple languages.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
            <button
              type="button"
              onClick={onStartTranslating}
              className="inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-purple-600 via-blue-600 to-pink-500 px-7 py-3.5 text-base font-semibold text-white shadow-[0_12px_28px_-8px_rgba(124,58,237,0.45)] transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-[0_16px_32px_-8px_rgba(37,99,235,0.45)] active:translate-y-0 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2"
            >
              <span>Start Translating</span>
              <ArrowDownRight className="h-5 w-5" aria-hidden="true" />
            </button>

            <a
              href="#features"
              className="inline-flex items-center rounded-2xl border border-purple-200 dark:border-purple-700/60 bg-white/85 dark:bg-[#241a3a]/85 px-6 py-3.5 text-base font-medium text-[#3b295e] dark:text-purple-100 transition-colors hover:bg-purple-50 dark:hover:bg-purple-900/40 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
            >
              Explore Features
            </a>
          </div>
        </div>

        {/* Right column: Pastel Globe Illustration + Floating Greeting Bubbles + Language Symbols */}
        <div className="lg:col-span-6 relative mx-auto flex h-[320px] w-full max-w-[460px] items-center justify-center sm:h-[370px]">
          {/* Decorative script glyphs */}
          {LANGUAGE_GLYPHS.map((glyph) => (
            <span
              key={glyph.symbol}
              aria-hidden="true"
              className={`pointer-events-none select-none absolute font-display text-2xl font-semibold ${glyph.pos}`}
            >
              {glyph.symbol}
            </span>
          ))}

          {/* Custom Vector Globe Illustration */}
          <svg
            viewBox="0 0 360 360"
            role="img"
            aria-label="Illustration of a connected multilingual globe"
            className="h-[260px] w-[260px] sm:h-[310px] sm:w-[310px] drop-shadow-[0_24px_40px_rgba(139,92,246,0.18)]"
          >
            <defs>
              <linearGradient id="globeBaseGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ede9fe" />
                <stop offset="45%" stopColor="#dbeafe" />
                <stop offset="78%" stopColor="#fce7f3" />
                <stop offset="100%" stopColor="#dcfce7" />
              </linearGradient>
              <linearGradient id="globeLandGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#a78bfa" stopOpacity="0.45" />
                <stop offset="55%" stopColor="#60a5fa" stopOpacity="0.42" />
                <stop offset="100%" stopColor="#4ade80" stopOpacity="0.45" />
              </linearGradient>
              <linearGradient id="orbitGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#a855f7" />
                <stop offset="50%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#ec4899" />
              </linearGradient>
              <clipPath id="globeClip">
                <circle cx="180" cy="180" r="112" />
              </clipPath>
            </defs>

            {/* Outer rotating orbital ring */}
            <g className="animate-orbit-slow">
              <ellipse
                cx="180"
                cy="180"
                rx="156"
                ry="62"
                transform="rotate(-22 180 180)"
                fill="none"
                stroke="url(#orbitGrad)"
                strokeWidth="1.75"
                strokeDasharray="6 6"
                strokeOpacity="0.55"
              />
              <circle cx="324" cy="122" r="5" fill="#ec4899" />
              <circle cx="38" cy="238" r="5" fill="#3b82f6" />
            </g>

            {/* Secondary static ring */}
            <ellipse
              cx="180"
              cy="180"
              rx="144"
              ry="54"
              transform="rotate(24 180 180)"
              fill="none"
              stroke="#a78bfa"
              strokeWidth="1.25"
              strokeOpacity="0.4"
            />

            {/* Globe body */}
            <circle
              cx="180"
              cy="180"
              r="112"
              fill="url(#globeBaseGrad)"
              stroke="#c4b5fd"
              strokeWidth="2"
            />

            {/* Stylized continents & latitude/longitude lines inside clip */}
            <g clipPath="url(#globeClip)">
              {/* Soft stylized continent shapes */}
              <path
                d="M112 128c18-16 44-12 58 2 10 10 4 26-8 34-14 10-16 26-8 40 6 10-6 26-22 24-18-2-32-24-30-50 2-18 2-40 10-50z"
                fill="url(#globeLandGrad)"
              />
              <path
                d="M196 108c24-10 56 4 68 28 10 20 2 46-14 54-16 8-22-8-34-4-12 4-16 22-8 38 6 12-8 24-22 18-16-8-24-32-18-56 6-22 8-68 28-78z"
                fill="url(#globeLandGrad)"
              />
              <path
                d="M214 218c16-6 36 4 40 20 4 14-8 28-24 26-16-2-26-18-22-32 2-6 2-12 6-14z"
                fill="url(#globeLandGrad)"
              />

              {/* Latitude arcs */}
              <path
                d="M68 180h224"
                stroke="#8b5cf6"
                strokeOpacity="0.25"
                strokeWidth="1.25"
              />
              <path
                d="M80 135q100 18 200 0"
                fill="none"
                stroke="#8b5cf6"
                strokeOpacity="0.22"
                strokeWidth="1.25"
              />
              <path
                d="M80 225q100-18 200 0"
                fill="none"
                stroke="#8b5cf6"
                strokeOpacity="0.22"
                strokeWidth="1.25"
              />

              {/* Longitude curves */}
              <ellipse
                cx="180"
                cy="180"
                rx="54"
                ry="112"
                fill="none"
                stroke="#3b82f6"
                strokeOpacity="0.22"
                strokeWidth="1.25"
              />
              <line
                x1="180"
                y1="68"
                x2="180"
                y2="292"
                stroke="#3b82f6"
                strokeOpacity="0.22"
                strokeWidth="1.25"
              />

              {/* Subtle highlight sheen */}
              <circle
                cx="142"
                cy="132"
                r="46"
                fill="#ffffff"
                fillOpacity="0.35"
              />
            </g>

            {/* Connection nodes */}
            <circle cx="132" cy="146" r="4.5" fill="#7c3aed" />
            <circle cx="228" cy="150" r="4.5" fill="#2563eb" />
            <circle cx="188" cy="222" r="4.5" fill="#10b981" />
            <path
              d="M132 146 Q180 116 228 150"
              fill="none"
              stroke="#7c3aed"
              strokeWidth="1.75"
              strokeDasharray="4 4"
              strokeOpacity="0.7"
            />
            <path
              d="M228 150 Q218 192 188 222"
              fill="none"
              stroke="#2563eb"
              strokeWidth="1.75"
              strokeDasharray="4 4"
              strokeOpacity="0.7"
            />
          </svg>

          {/* Interactive Floating Multilingual Greeting Bubbles */}
          {FLOATING_GREETINGS.map((bubble) => (
            <button
              key={bubble.code}
              type="button"
              onClick={() => onTryGreeting(bubble.text, bubble.code)}
              title={`Translate "${bubble.text}" (${bubble.lang})`}
              className={`absolute ${bubble.position} ${bubble.anim} rounded-2xl border px-3.5 py-2 text-left shadow-[0_10px_24px_-8px_rgba(124,58,237,0.18)] backdrop-blur-sm transition-transform duration-150 hover:scale-105 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500`}
            >
              <div className="text-sm font-semibold leading-snug">{bubble.text}</div>
              <div className="text-[11px] opacity-75">{bubble.lang}</div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
