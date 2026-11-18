"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";

export interface Message {
  id?: string;
  role: "user" | "AI" | "model" | "assistant";
  content: string;
  timestamp?: Date | string;
  imageUrl?: string;
}

export interface ChatsProps {
  messages?: Message[];
  isLoading?: boolean;
  userName?: string;
  onPromptSelect?: (prompt: string) => void;
  onRegenerate?: () => void;
}

const DEFAULT_SUGGESTIONS = [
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

export default function Chats({
  messages = [],
  isLoading = false,
  userName = "User",
  onPromptSelect,
  onRegenerate,
}: ChatsProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll down whenever messages change or loading state toggles
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  return (
    <div className="flex-1 w-full overflow-y-auto px-4 py-6 scrollbar-thin">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Welcome Empty State */}
        {messages.length === 0 && (
          <div className="flex flex-col justify-center min-h-[60vh] py-8">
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
              {DEFAULT_SUGGESTIONS.map((item, index) => (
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
        )}

        {/* Message Feed */}
        {messages.map((message, idx) => {
          const isUser = message.role === "user";
          return (
            <div
              key={message.id || idx}
              className={`flex w-full gap-3 ${
                isUser ? "justify-end" : "justify-start"
              }`}
            >
              {/* AI Avatar */}
              {!isUser && (
                <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 mt-0.5 border border-black/5 dark:border-white/10 shadow-xs">
                  <Image
                    src="/icon.svg"
                    alt="Temini Avatar"
                    width={32}
                    height={32}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Message Content Container */}
              <div
                className={`flex flex-col ${
                  isUser
                    ? "items-end max-w-[85%] sm:max-w-[75%]"
                    : "items-start w-full min-w-0"
                }`}
              >
                {/* User Message Bubble */}
                {isUser ? (
                  <div className="rounded-3xl px-5 py-3 bg-[#f0f4f9] dark:bg-[#282a2c] text-[#1f1f1f] dark:text-[#e3e3e3] text-sm sm:text-base leading-relaxed break-words shadow-2xs">
                    {message.imageUrl && (
                      <div className="mb-2 rounded-xl overflow-hidden max-w-xs border border-black/10 dark:border-white/10">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={message.imageUrl}
                          alt="Sent attachment"
                          className="w-full h-auto object-cover"
                        />
                      </div>
                    )}
                    <p className="whitespace-pre-wrap">{message.content}</p>
                  </div>
                ) : (
                  /* AI Message Body */
                  <div className="w-full text-[#1f1f1f] dark:text-[#e3e3e3] text-sm sm:text-base leading-relaxed space-y-3">
                    <AiContentRenderer content={message.content} />

                    {/* AI Message Action Toolbar */}
                    <AiMessageToolbar
                      content={message.content}
                      onRegenerate={onRegenerate}
                    />
                  </div>
                )}
              </div>

              {/* User Avatar */}
              {isUser && (
                <div className="w-8 h-8 rounded-full bg-linear-to-tr from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-semibold shrink-0 mt-0.5 shadow-2xs">
                  {userName.charAt(0).toUpperCase() || "U"}
                </div>
              )}
            </div>
          );
        })}

        {/* Loading / Thinking Animation Card */}
        {isLoading && (
          <div className="flex w-full gap-3 justify-start animate-fadeIn">
            <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 mt-0.5 border border-black/5 dark:border-white/10 shadow-xs animate-pulse">
              <Image
                src="/icon.svg"
                alt="Temini Thinking"
                width={32}
                height={32}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex flex-col gap-2.5 w-full max-w-md pt-2">
              <div className="h-3 w-3/4 rounded-full bg-linear-to-r from-blue-400/30 via-indigo-400/40 to-blue-400/30 animate-pulse" />
              <div className="h-3 w-1/2 rounded-full bg-linear-to-r from-purple-400/30 via-pink-400/40 to-purple-400/30 animate-pulse delay-150" />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}

// Parses and renders AI markdown: paragraphs, code blocks, bold text, bullet points
function AiContentRenderer({ content }: { content: string }) {
  // Split on code fences (```lang ... ```)
  const parts = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-3 break-words">
      {parts.map((part, index) => {
        if (part.startsWith("```") && part.endsWith("```")) {
          // Extract language and code
          const lines = part.slice(3, -3).trim().split("\n");
          const language = lines[0].trim();
          const code = lines.slice(1).join("\n") || lines[0];

          return <CodeBlock key={index} code={code} language={language} />;
        }

        // Standard text lines
        return (
          <div key={index} className="space-y-2">
            {part.split("\n\n").map((paragraph, pIdx) => {
              if (!paragraph.trim()) return null;

              // Bullet points
              if (paragraph.trim().startsWith("* ") || paragraph.trim().startsWith("- ")) {
                const items = paragraph
                  .split("\n")
                  .filter((l) => l.trim().startsWith("* ") || l.trim().startsWith("- "))
                  .map((l) => l.trim().substring(2));

                return (
                  <ul key={pIdx} className="list-disc list-inside space-y-1 pl-1">
                    {items.map((item, iIdx) => (
                      <li key={iIdx}>
                        <InlineMarkdown text={item} />
                      </li>
                    ))}
                  </ul>
                );
              }

              return (
                <p key={pIdx} className="leading-relaxed whitespace-pre-wrap">
                  <InlineMarkdown text={paragraph} />
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

// Inline Markdown for bold and inline code spans
function InlineMarkdown({ text }: { text: string }) {
  const parts = text.split(/(\*\*.*?\*\*|`.*?`)/g);

  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong key={idx} className="font-semibold text-neutral-900 dark:text-neutral-100">
              {part.slice(2, -2)}
            </strong>
          );
        }
        if (part.startsWith("`") && part.endsWith("`")) {
          return (
            <code
              key={idx}
              className="px-1.5 py-0.5 rounded-md bg-neutral-200 dark:bg-neutral-800 text-xs font-mono text-neutral-800 dark:text-neutral-200"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        return part;
      })}
    </>
  );
}

// Interactive Code Block with copy button
function CodeBlock({ code, language }: { code: string; language: string }) {
  const [copied, setCopied] = useState(false);

  const copyCode = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-xl overflow-hidden border border-black/10 dark:border-white/10 bg-[#18181b] text-neutral-200 text-xs sm:text-sm my-3 font-mono shadow-xs">
      <div className="flex items-center justify-between px-4 py-2 bg-[#27272a] text-neutral-400 border-b border-white/5">
        <span className="text-xs lowercase">{language || "code"}</span>
        <button
          onClick={copyCode}
          className="flex items-center gap-1.5 text-xs hover:text-white transition-colors cursor-pointer"
          title="Copy code"
        >
          <SvgIcon
            src={copied ? "/check.svg" : "/copy.svg"}
            className="w-3.5 h-3.5"
            color="bg-neutral-300"
          />
          <span>{copied ? "Copied" : "Copy code"}</span>
        </button>
      </div>
      <pre className="p-4 overflow-x-auto leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}

// Action toolbar under AI message (Copy, Like, Dislike, Regenerate)
function AiMessageToolbar({
  content,
  onRegenerate,
}: {
  content: string;
  onRegenerate?: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [liked, setLiked] = useState<boolean | null>(null);

  const copyContent = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex items-center gap-1 pt-1 text-neutral-500 dark:text-neutral-400">
      {/* Copy Response Button */}
      <button
        onClick={copyContent}
        className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer group"
        title={copied ? "Copied!" : "Copy response"}
      >
        <SvgIcon
          src={copied ? "/check.svg" : "/copy.svg"}
          className="w-4 h-4"
          color={
            copied
              ? "bg-green-600 dark:bg-green-400"
              : "bg-neutral-500 dark:bg-neutral-400 group-hover:bg-neutral-800 dark:group-hover:bg-white"
          }
        />
      </button>

      {/* Thumbs Up Button */}
      <button
        onClick={() => setLiked(liked === true ? null : true)}
        className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer group"
        title="Good response"
      >
        <SvgIcon
          src="/thumbs-up.svg"
          className="w-4 h-4"
          color={
            liked === true
              ? "bg-blue-600 dark:bg-blue-400"
              : "bg-neutral-500 dark:bg-neutral-400 group-hover:bg-neutral-800 dark:group-hover:bg-white"
          }
        />
      </button>

      {/* Thumbs Down Button */}
      <button
        onClick={() => setLiked(liked === false ? null : false)}
        className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer group"
        title="Bad response"
      >
        <SvgIcon
          src="/thumbs-down.svg"
          className="w-4 h-4"
          color={
            liked === false
              ? "bg-red-600 dark:bg-red-400"
              : "bg-neutral-500 dark:bg-neutral-400 group-hover:bg-neutral-800 dark:group-hover:bg-white"
          }
        />
      </button>

      {/* Regenerate Button */}
      {onRegenerate && (
        <button
          onClick={onRegenerate}
          className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer group"
          title="Regenerate response"
        >
          <SvgIcon
            src="/refresh.svg"
            className="w-4 h-4"
            color="bg-neutral-500 dark:bg-neutral-400 group-hover:bg-neutral-800 dark:group-hover:bg-white"
          />
        </button>
      )}
    </div>
  );
}

function SvgIcon({
  src,
  className = "w-5 h-5",
  color = "bg-neutral-600 dark:bg-neutral-300",
}: {
  src: string;
  className?: string;
  color?: string;
}) {
  return (
    <span
      className={`inline-block shrink-0 ${className} ${color}`}
      style={{
        maskImage: `url("${src}")`,
        WebkitMaskImage: `url("${src}")`,
        maskSize: "contain",
        maskRepeat: "no-repeat",
        maskPosition: "center",
      }}
      aria-hidden="true"
    />
  );
}
