"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import SvgIcon from "./SvgIcon";
import GeminiTypingMessage from "./GeminiTypingMessage";
import ChatSuggestions from "./ChatSuggestions";
import { getModelDisplayName } from "./Navbar";

export interface Message {
  id?: string;
  role: "user" | "AI" | "model" | "assistant";
  content: string;
  timestamp?: Date | string;
  imageUrl?: string;
  isTyping?: boolean;
  modelName?: string;
}

export interface ChatsProps {
  messages?: Message[];
  isLoading?: boolean;
  userName?: string;
  onPromptSelect?: (prompt: string) => void;
  onRegenerate?: () => void;
}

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
          <ChatSuggestions userName={userName} onPromptSelect={onPromptSelect} />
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
                {/* AI Model Header Badge */}
                {!isUser && (
                  <div className="flex items-center gap-2 mb-1.5 select-none">
                    <span className="text-xs font-semibold tracking-tight text-neutral-800 dark:text-neutral-200">
                      Temini
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 shadow-2xs">
                      <SvgIcon
                        src="/sparkle.svg"
                        className="w-2.5 h-2.5"
                        color="bg-blue-600 dark:bg-blue-400"
                      />
                      <span>{getModelDisplayName(message.modelName)}</span>
                    </span>
                  </div>
                )}

                {/* User Message Bubble */}
                {isUser ? (
                  <div className="rounded-3xl px-5 py-3 bg-[#f0f4f9] dark:bg-[#282a2c] text-[#1f1f1f] dark:text-[#e3e3e3] text-sm sm:text-base leading-relaxed wrap-break-word shadow-2xs">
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
                  /* AI Message Body with Gemini Typing Effect for newly generated replies */
                  <GeminiTypingMessage
                    content={message.content}
                    isTyping={Boolean(message.isTyping)}
                    onTypingComplete={() => {
                      message.isTyping = false;
                    }}
                    onRegenerate={onRegenerate}
                    onScrollToBottom={() => {
                      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
                    }}
                  />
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
