import React from 'react';
import {
  Download,
  Globe2,
  History,
  Sparkles,
  Zap,
} from 'lucide-react';

const FEATURES = [
  {
    title: 'Instant Translation',
    description:
      'Translate sentences, documents, and conversational phrases in seconds with natural phrasing and preserved punctuation.',
    icon: Zap,
    cardBg:
      'bg-gradient-to-br from-purple-50 via-white to-purple-100/50 dark:from-[#261c41] dark:to-[#1e1633] border-purple-200/80 dark:border-purple-800/50',
    iconBg: 'bg-purple-500/15 text-purple-700 dark:bg-purple-500/25 dark:text-purple-200',
  },
  {
    title: '20+ Languages',
    description:
      'Bridge Indian regional languages like Telugu, Hindi, Tamil, and Kannada alongside global languages from Spanish to Japanese.',
    icon: Globe2,
    cardBg:
      'bg-gradient-to-br from-blue-50 via-white to-blue-100/50 dark:from-[#1b223e] dark:to-[#1c1835] border-blue-200/80 dark:border-purple-800/50',
    iconBg: 'bg-blue-500/15 text-blue-700 dark:bg-blue-500/25 dark:text-blue-200',
  },
  {
    title: 'Smart Language Detection',
    description:
      'Paste text in any script and let Language Translation Tool automatically identify the source language before translating.',
    icon: Sparkles,
    cardBg:
      'bg-gradient-to-br from-pink-50 via-white to-pink-100/50 dark:from-[#2e1a36] dark:to-[#201633] border-pink-200/80 dark:border-pink-800/40',
    iconBg: 'bg-pink-500/15 text-pink-700 dark:bg-pink-500/25 dark:text-pink-200',
  },
  {
    title: 'Copy and Download',
    description:
      'Copy translated output to your clipboard in one click or export the full source-and-translation pair as a clean .txt file.',
    icon: Download,
    cardBg:
      'bg-gradient-to-br from-violet-50 via-white to-blue-50/70 dark:from-[#241b3d] dark:to-[#1c213a] border-purple-200/80 dark:border-purple-800/50',
    iconBg: 'bg-violet-500/15 text-violet-700 dark:bg-violet-500/25 dark:text-violet-200',
  },
  {
    title: 'Translation History',
    description:
      'Keep an organized, searchable record of your previous translations locally in your browser for instant reuse anytime.',
    icon: History,
    cardBg:
      'bg-gradient-to-br from-fuchsia-50/70 via-white to-emerald-50/50 dark:from-[#291b38] dark:to-[#192529] border-purple-200/80 dark:border-purple-800/50',
    iconBg: 'bg-fuchsia-500/15 text-fuchsia-700 dark:bg-fuchsia-500/25 dark:text-fuchsia-200',
  },
];

export const FeaturesSection: React.FC = () => {
  return (
    <section
      id="features"
      aria-labelledby="features-heading"
      className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-16"
    >
      <div className="max-w-2xl">
        <p className="text-xs font-semibold tracking-wide text-blue-700 dark:text-blue-300">
          Built for Daily Multilingual Workflows
        </p>
        <h2
          id="features-heading"
          className="mt-1 font-display text-2xl font-bold tracking-tight text-[#24183d] dark:text-white sm:text-3xl"
        >
          Everything You Need to Translate Effortlessly
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#5b4b7b] dark:text-purple-200/80 sm:text-base">
          Designed with clarity, speed, and practical output tools for students, travelers, and teams.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature) => {
          const Icon = feature.icon;
          return (
            <div
              key={feature.title}
              className={`rounded-2xl border p-6 shadow-[0_12px_32px_-18px_rgba(124,58,237,0.14)] transition-transform duration-150 hover:-translate-y-0.5 ${feature.cardBg}`}
            >
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${feature.iconBg}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-[#24183d] dark:text-white">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#574778] dark:text-purple-200/80">
                {feature.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
};
