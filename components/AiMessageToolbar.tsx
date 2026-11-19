"use client";

import React, { useState } from "react";
import SvgIcon from "./SvgIcon";

export interface AiMessageToolbarProps {
  content: string;
  onRegenerate?: () => void;
}

export default function AiMessageToolbar({
  content,
  onRegenerate,
}: AiMessageToolbarProps) {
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
        type="button"
        onClick={copyContent}
        className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer group"
        title={copied ? "Copied!" : "Copy response"}
        aria-label="Copy response"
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
        type="button"
        onClick={() => setLiked(liked === true ? null : true)}
        className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer group"
        title="Good response"
        aria-label="Good response"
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
        type="button"
        onClick={() => setLiked(liked === false ? null : false)}
        className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer group"
        title="Bad response"
        aria-label="Bad response"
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
          type="button"
          onClick={onRegenerate}
          className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer group"
          title="Regenerate response"
          aria-label="Regenerate response"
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
