"use client";

import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";
import SvgIcon from "./SvgIcon";

export interface AiContentRendererProps {
  content: string;
  isTyping?: boolean;
}

// Helper to extract raw text content from React children for clipboard copy
function extractText(node: React.ReactNode): string {
  if (typeof node === "string") return node;
  if (typeof node === "number") return String(node);
  if (!node) return "";
  if (Array.isArray(node)) return node.map(extractText).join("");
  if (
    React.isValidElement(node) &&
    node.props &&
    (node.props as { children?: React.ReactNode }).children
  ) {
    return extractText((node.props as { children?: React.ReactNode }).children);
  }
  return "";
}

// Custom Pre wrapper for code blocks with language badge and copy-to-clipboard button
function PreBlock({
  children,
  ...props
}: React.ComponentPropsWithoutRef<"pre">) {
  const [copied, setCopied] = useState(false);

  const rawCode = extractText(children).trim();

  // Detect language tag from child code element className
  let language = "code";
  if (React.isValidElement(children) && children.props) {
    const childProps = children.props as { className?: string };
    const match = /language-([a-zA-Z0-9_-]+)/.exec(
      childProps.className || ""
    );
    if (match) {
      language = match[1];
    }
  }

  const handleCopy = () => {
    if (!rawCode) return;
    navigator.clipboard.writeText(rawCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-xl overflow-hidden border border-black/10 dark:border-white/10 bg-[#18181b] text-neutral-200 text-xs sm:text-sm my-3 font-mono shadow-xs">
      <div className="flex items-center justify-between px-4 py-2 bg-[#27272a] text-neutral-400 border-b border-white/5 select-none">
        <span className="text-xs font-sans font-medium uppercase tracking-wider text-neutral-400">
          {language}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-xs hover:text-white transition-colors cursor-pointer"
          title="Copy code"
        >
          <SvgIcon
            src={copied ? "/check.svg" : "/copy.svg"}
            className="w-3.5 h-3.5"
            color="bg-neutral-300"
          />
          <span className="font-sans">{copied ? "Copied" : "Copy code"}</span>
        </button>
      </div>
      <pre
        className="p-4 overflow-x-auto leading-relaxed bg-transparent! m-0! font-mono"
        {...props}
      >
        {children}
      </pre>
    </div>
  );
}

export default function AiContentRenderer({
  content,
  isTyping = false,
}: AiContentRendererProps) {
  return (
    <div className="ai-markdown-content space-y-3 wrap-break-word text-[#1f1f1f] dark:text-[#e3e3e3] text-sm sm:text-base leading-relaxed">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={{
          pre: PreBlock,
          code({ className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || "");
            const isBlock =
              Boolean(match) || Boolean(className?.includes("hljs"));

            // Inline code
            if (!isBlock) {
              return (
                <code
                  className="px-1.5 py-0.5 rounded-md bg-neutral-200 dark:bg-[#282a2c] text-xs font-mono text-neutral-800 dark:text-neutral-200 border border-black/5 dark:border-white/5"
                  {...props}
                >
                  {children}
                </code>
              );
            }

            // Block code inside pre
            return (
              <code className={className} {...props}>
                {children}
              </code>
            );
          },
          p({ children }) {
            return (
              <p className="leading-relaxed last:mb-0">{children}</p>
            );
          },
          h1({ children }) {
            return (
              <h1 className="text-xl sm:text-2xl font-bold mt-4 mb-2 text-neutral-900 dark:text-white">
                {children}
              </h1>
            );
          },
          h2({ children }) {
            return (
              <h2 className="text-lg sm:text-xl font-semibold mt-3.5 mb-2 text-neutral-900 dark:text-white">
                {children}
              </h2>
            );
          },
          h3({ children }) {
            return (
              <h3 className="text-base sm:text-lg font-medium mt-3 mb-1.5 text-neutral-900 dark:text-white">
                {children}
              </h3>
            );
          },
          ul({ children }) {
            return (
              <ul className="list-disc list-outside ml-5 space-y-1 mb-3">
                {children}
              </ul>
            );
          },
          ol({ children }) {
            return (
              <ol className="list-decimal list-outside ml-5 space-y-1 mb-3">
                {children}
              </ol>
            );
          },
          li({ children }) {
            return <li className="leading-relaxed">{children}</li>;
          },
          blockquote({ children }) {
            return (
              <blockquote className="border-l-4 border-[#0b57d0] dark:border-[#a8c7fa] pl-4 py-1.5 my-3 italic text-neutral-600 dark:text-neutral-400 bg-black/5 dark:bg-white/5 rounded-r-lg">
                {children}
              </blockquote>
            );
          },
          table({ children }) {
            return (
              <div className="overflow-x-auto my-3 rounded-xl border border-black/10 dark:border-white/10 shadow-2xs">
                <table className="min-w-full divide-y divide-black/10 dark:divide-white/10 text-sm">
                  {children}
                </table>
              </div>
            );
          },
          thead({ children }) {
            return (
              <thead className="bg-neutral-100 dark:bg-neutral-800/60 font-semibold text-neutral-900 dark:text-white">
                {children}
              </thead>
            );
          },
          tbody({ children }) {
            return (
              <tbody className="divide-y divide-black/5 dark:divide-white/5">
                {children}
              </tbody>
            );
          },
          th({ children }) {
            return (
              <th className="px-3.5 py-2.5 text-left text-xs font-semibold uppercase tracking-wider">
                {children}
              </th>
            );
          },
          td({ children }) {
            return (
              <td className="px-3.5 py-2.5 text-xs sm:text-sm text-neutral-700 dark:text-neutral-300">
                {children}
              </td>
            );
          },
          a({ href, children }) {
            return (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#0b57d0] dark:text-[#a8c7fa] underline underline-offset-2 hover:opacity-80 transition-opacity"
              >
                {children}
              </a>
            );
          },
          hr() {
            return (
              <hr className="my-4 border-black/10 dark:border-white/10" />
            );
          },
          strong({ children }) {
            return (
              <strong className="font-semibold text-neutral-900 dark:text-white">
                {children}
              </strong>
            );
          },
          em({ children }) {
            return <em className="italic">{children}</em>;
          },
        }}
      >
        {content}
      </ReactMarkdown>

      {/* Gemini Pulsing Streaming Cursor */}
      {isTyping && (
        <span
          className="inline-block w-2.5 h-4 ml-1 rounded-xs bg-linear-to-tr from-[#0b57d0] to-[#4285f4] dark:from-[#a8c7fa] dark:to-[#d3e3fd] animate-pulse align-middle shadow-[0_0_8px_rgba(11,87,208,0.5)] dark:shadow-[0_0_8px_rgba(168,199,250,0.6)]"
          aria-hidden="true"
        />
      )}
    </div>
  );
}
