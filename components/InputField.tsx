"use client";

import React, { useState, useRef, useEffect } from "react";

export interface InputFieldProps {
  prompt?: string;
  setPrompt?: (value: string) => void;
  onSubmit?: (prompt: string, attachedImage?: File | null) => void;
  isLoading?: boolean;
  placeholder?: string;
  disabled?: boolean;
}

export default function InputField({
  prompt: externalPrompt,
  setPrompt: externalSetPrompt,
  onSubmit,
  isLoading = false,
  placeholder = "Ask Temini...",
  disabled = false,
}: InputFieldProps) {
  const [internalPrompt, setInternalPrompt] = useState("");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const promptValue = externalPrompt !== undefined ? externalPrompt : internalPrompt;
  const updatePrompt = (val: string) => {
    if (externalSetPrompt) {
      externalSetPrompt(val);
    } else {
      setInternalPrompt(val);
    }
  };

  // Auto-resize textarea height as user types
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      const nextHeight = Math.min(textarea.scrollHeight, 180);
      textarea.style.height = `${nextHeight}px`;
    }
  }, [promptValue]);

  // Handle image attachment
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith("image/")) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onload = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeSelectedImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Submit handling
  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isLoading || disabled) return;
    if (!promptValue.trim() && !selectedImage) return;

    if (onSubmit) {
      onSubmit(promptValue, selectedImage);
    }

    // Reset internal state if controlled or uncontrolled
    updatePrompt("");
    removeSelectedImage();

    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  // Handle Enter key (Enter = submit, Shift+Enter = newline)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  // Toggle voice dictation using Web Speech API if supported
  const toggleVoiceInput = () => {
    const SpeechRecognition =
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Voice input is not supported in this browser.");
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = "en-US";

      recognition.onstart = () => {
        setIsListening(true);
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        updatePrompt(promptValue ? `${promptValue} ${transcript}` : transcript);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  const hasContent = promptValue.trim().length > 0 || selectedImage !== null;

  return (
    <div className="w-full max-w-3xl mx-auto px-4">
      {/* Hidden file input for image uploads */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Main Input Capsule */}
      <div className="relative flex flex-col w-full rounded-[28px] dark:bg-[#1e1f20] hover:bg-[#e9eef6] dark:hover:bg-[#282a2c] focus-within:bg-white dark:focus-within:bg-[#1e1f20] focus-within:ring-1 focus-within:ring-black/10 dark:focus-within:ring-white/15 border border-black/5 dark:border-white/5 shadow-xs transition-all duration-200">
        {/* Image Attachment Preview */}
        {imagePreview && (
          <div className="relative inline-block m-3 mb-0 w-fit">
            <div className="relative group rounded-xl overflow-hidden border border-black/10 dark:border-white/10 shadow-xs">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imagePreview}
                alt="Upload preview"
                className="w-16 h-16 object-cover"
              />
              <button
                type="button"
                onClick={removeSelectedImage}
                className="absolute top-1 right-1 p-1 rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors cursor-pointer"
                title="Remove image"
              >
                <svg
                  className="w-3 h-3"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Text Input Area */}
        <div className="px-5 pt-4 pb-2">
          <textarea
            ref={textareaRef}
            rows={1}
            value={promptValue}
            onChange={(e) => updatePrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={disabled || isLoading}
            className="w-full bg-transparent resize-none border-none outline-none dark:text-[#e3e3e3] placeholder-neutral-500 dark:placeholder-neutral-400 text-base leading-relaxed max-h-48 overflow-y-auto scrollbar-thin"
          />
        </div>

        {/* Action Controls Bar */}
        <div className="flex items-center justify-between px-3.5 pb-2.5 pt-1">
          {/* Left actions: Attach image */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={disabled || isLoading}
              className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer group disabled:opacity-40"
              title="Attach image"
            >
              <SvgIcon
                src="/image-upload.svg"
                className="w-5 h-5"
                color="bg-neutral-600 dark:bg-neutral-300 group-hover:bg-neutral-900 dark:group-hover:bg-white"
              />
            </button>
          </div>

          {/* Right actions: Voice & Send */}
          <div className="flex items-center gap-1.5">
            {/* Microphone button */}
            <button
              type="button"
              onClick={toggleVoiceInput}
              disabled={disabled || isLoading}
              className={`p-2 rounded-full transition-colors cursor-pointer group disabled:opacity-40 ${
                isListening
                  ? "bg-red-500/10 text-red-500 animate-pulse"
                  : "hover:bg-black/5 dark:hover:bg-white/10"
              }`}
              title={isListening ? "Listening..." : "Use microphone"}
            >
              <SvgIcon
                src="/mic.svg"
                className="w-5 h-5"
                color={
                  isListening
                    ? "bg-red-500"
                    : "bg-neutral-600 dark:bg-neutral-300 group-hover:bg-neutral-900 dark:group-hover:bg-white"
                }
              />
            </button>

            {/* Send / Submit button */}
            <button
              type="button"
              onClick={() => handleSubmit()}
              disabled={!hasContent || isLoading || disabled}
              className={`p-2 rounded-full transition-all duration-200 cursor-pointer flex items-center justify-center shrink-0 ${
                hasContent && !isLoading && !disabled
                  ? "bg-[#0b57d0] hover:bg-[#0842a0] dark:bg-[#a8c7fa] dark:hover:bg-[#d3e3fd]"
                  : "bg-transparent opacity-40 cursor-not-allowed"
              }`}
              title="Send prompt"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-neutral-400 border-t-transparent rounded-full animate-spin" />
              ) : (
                <SvgIcon
                  src="/send.svg"
                  className="w-5 h-5"
                  color={
                    hasContent && !disabled
                      ? "bg-white dark:bg-[#041e49]"
                      : "bg-neutral-500 dark:bg-neutral-400"
                  }
                />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Gemini footer disclaimer */}
      <p className="mt-2.5 text-center text-[11px] text-neutral-500 dark:text-neutral-400">
        Temini may display inaccurate info, including about people, so double-check its responses.
      </p>
    </div>
  );
}

function SvgIcon({
  src,
  className = "w-5 h-5",
  color = "bg-neutral-700 dark:bg-neutral-200",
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
