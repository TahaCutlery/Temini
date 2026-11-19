"use client";

import React, { useState } from "react";
import SvgIcon from "./SvgIcon";

export interface CodeBlockProps {
  code: string;
  language?: string;
}

export default function CodeBlock({ code, language = "code" }: CodeBlockProps) {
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
          type="button"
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
