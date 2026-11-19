"use client";

import React from "react";
import SvgIcon from "./SvgIcon";

export interface SuggestionItem {
  title: string;
  description: string;
  prompt: string;
}

export interface ChatSuggestionsProps {
  userName?: string;
  onPromptSelect?: (prompt: string) => void;
  suggestions?: SuggestionItem[];
}

export const DEFAULT_SUGGESTIONS: SuggestionItem[] = [
  {
    title: "Help me debug",
    description: "Find issues in a React or Next.js component",
    prompt: "Can you help me review and debug this React component?",
  },
  {
    title: "Explain a concept",
    description: "Understand complex algorithms simply",
    prompt: "Explain how large language models work in simple terms.",
  },
  {
    title: "Write clean code",
    description: "Generate optimized TypeScript functions",
    prompt: "Write a reusable TypeScript hook for debouncing search input.",
  },
  {
    title: "Brainstorm ideas",
    description: "Creative project concepts and features",
    prompt: "Give me 5 unique fullstack project ideas to build next.",
  },
];

export default function ChatSuggestions({
  userName = "User",
  onPromptSelect,
  suggestions = DEFAULT_SUGGESTIONS,
}: ChatSuggestionsProps) {
  return (
    <div className="flex flex-col justify-center min-h-[60vh] py-8 select-none">
      {/* Header Greeting */}
      <div className="mb-10 text-left">
        <h1 className="text-4xl sm:text-5xl font-medium tracking-tight bg-linear-to-r from-[#4285f4] via-[#9b72cb] to-[#d96570] bg-clip-text text-transparent">
          Hello, {userName}
        </h1>
        <p className="mt-2 text-2xl sm:text-3xl font-medium text-neutral-400 dark:text-neutral-500">
          How can I help you today?
        </p>
      </div>

      {/* Prompt Suggestion Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {suggestions.map((item, index) => (
          <button
            key={index}
            type="button"
            onClick={() => onPromptSelect?.(item.prompt)}
            className="flex flex-col justify-between p-4 h-32 rounded-2xl bg-[#f0f4f9] dark:bg-[#1e1f20] hover:bg-[#dde3ea] dark:hover:bg-[#282a2c] text-left transition-colors duration-200 cursor-pointer group border border-black/5 dark:border-white/5"
          >
            <span className="text-sm font-medium text-neutral-800 dark:text-neutral-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              {item.title}
            </span>
            <span className="text-xs text-neutral-500 dark:text-neutral-400 line-clamp-2">
              {item.description}
            </span>
            <div className="self-end p-1.5 rounded-full bg-white dark:bg-black/40 group-hover:bg-blue-600 text-neutral-600 dark:text-neutral-300 group-hover:text-white transition-colors">
              <SvgIcon src="/sparkle.svg" className="w-3.5 h-3.5" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
