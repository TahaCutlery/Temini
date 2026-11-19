"use client";

import React, { useState, useEffect, useRef } from "react";
import AiContentRenderer from "./AiContentRenderer";
import AiMessageToolbar from "./AiMessageToolbar";

export interface GeminiTypingMessageProps {
  content: string;
  isTyping?: boolean;
  onTypingComplete?: () => void;
  onRegenerate?: () => void;
  onScrollToBottom?: () => void;
}

export default function GeminiTypingMessage({
  content,
  isTyping = false,
  onTypingComplete,
  onRegenerate,
  onScrollToBottom,
}: GeminiTypingMessageProps) {
  const [displayedLength, setDisplayedLength] = useState(
    isTyping ? 0 : content.length
  );
  const [isFinished, setIsFinished] = useState(!isTyping);
  const scrollCounterRef = useRef<number>(0);

  useEffect(() => {
    // If typing is disabled, content is already fully displayed via initial state
    if (!isTyping) {
      return;
    }

    // Adaptive step size based on content length (short messages take ~1s, longer replies take ~2.5s)
    const stepSize = Math.max(2, Math.min(12, Math.ceil(content.length / 130)));
    let currentLength = 0;

    const interval = setInterval(() => {
      currentLength += stepSize;
      if (currentLength >= content.length) {
        setDisplayedLength(content.length);
        setIsFinished(true);
        clearInterval(interval);
        onTypingComplete?.();
      } else {
        setDisplayedLength(currentLength);
      }

      // Smooth auto-scroll down while text streams
      scrollCounterRef.current += 1;
      if (scrollCounterRef.current % 3 === 0) {
        onScrollToBottom?.();
      }
    }, 18);

    return () => {
      clearInterval(interval);
    };
  }, [content, isTyping, onTypingComplete, onScrollToBottom]);

  return (
    <div className="w-full text-[#1f1f1f] dark:text-[#e3e3e3] text-sm sm:text-base leading-relaxed space-y-3">
      <AiContentRenderer
        content={content.slice(0, displayedLength)}
        isTyping={!isFinished}
      />

      {/* AI Message Action Toolbar: Fades in once typing completes */}
      {isFinished && (
        <div className="animate-fadeIn">
          <AiMessageToolbar content={content} onRegenerate={onRegenerate} />
        </div>
      )}
    </div>
  );
}
