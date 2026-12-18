import React from 'react';
import { SUPPORTED_LANGUAGES } from '../constants/languages';

interface AboutSectionProps {
  onSelectTargetLanguage: (code: string) => void;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ onSelectTargetLanguage }) => {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-16"
    >
      <div className="rounded-3xl border border-purple-200/80 dark:border-purple-800/50 bg-gradient-to-br from-white/95 via-purple-50/60 to-blue-50/60 dark:from-[#221938] dark:via-[#201734] dark:to-[#1a2038] p-6 sm:p-10 shadow-[0_20px_50px_-22px_rgba(124,58,237,0.16)]">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-wide text-emerald-700 dark:text-emerald-300">
              Our Mission
            </p>
            <h2
              id="about-heading"
              className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#24183d] dark:text-white sm:text-3xl"
            >
              About Language Translation Tool
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#4b3c6c] dark:text-purple-100/85">
              Language Translation Tool is an AI-powered language translation platform designed to make
              communication easier across different languages. It helps students, professionals, and
              everyday users understand and communicate without language barriers.
            </p>
            <p className="mt-4 text-sm text-[#6a5a8b] dark:text-purple-300/80">
              Click any supported language on the right to immediately select it as your target language
              in the workspace.
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {SUPPORTED_LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => onSelectTargetLanguage(lang.code)}
                  className="group flex items-center justify-between gap-2 rounded-xl border border-purple-200/70 dark:border-purple-800/50 bg-white/85 dark:bg-[#19122b]/80 px-3.5 py-2.5 text-left transition-colors hover:border-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-[#24183d] dark:text-purple-50">
                      {lang.name}
                    </div>
                    <div className="truncate text-xs text-[#6e5d91] dark:text-purple-300/75">
                      {lang.nativeName}
                    </div>
                  </div>
                  <span className="font-mono-tabular text-[11px] font-medium uppercase text-purple-600 dark:text-purple-300 opacity-75 group-hover:opacity-100">
                    {lang.code}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
