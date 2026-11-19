"use client";

import React, { useEffect } from "react";
import SvgIcon from "./SvgIcon";

export interface ToastProps {
  message: string | null;
  type?: "success" | "error" | "info";
  duration?: number;
  onClose: () => void;
}

export default function Toast({
  message,
  type = "success",
  duration = 3500,
  onClose,
}: ToastProps) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [message, duration, onClose]);

  if (!message) return null;

  const styles = {
    success: {
      bg: "bg-[#1e1f20] text-white border-white/10",
      iconSrc: "/check.svg",
      iconColor: "bg-emerald-400",
    },
    error: {
      bg: "bg-red-950 text-white border-red-500/30",
      iconSrc: "/alert-circle.svg",
      iconColor: "bg-red-400",
    },
    info: {
      bg: "bg-[#1e1f20] text-white border-white/10",
      iconSrc: "/sparkle.svg",
      iconColor: "bg-blue-400",
    },
  }[type];

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 px-4 py-2.5 rounded-full border shadow-2xl backdrop-blur-md animate-fadeIn text-xs sm:text-sm font-medium select-none max-w-[90vw] truncate">
      <div className={`flex items-center gap-2.5 ${styles.bg}`}>
        <SvgIcon
          src={styles.iconSrc}
          className="w-4 h-4 shrink-0"
          color={styles.iconColor}
        />
        <span className="truncate">{message}</span>
        <button
          type="button"
          onClick={onClose}
          className="ml-1 p-0.5 rounded-full hover:bg-white/10 transition-colors cursor-pointer opacity-70 hover:opacity-100"
          aria-label="Dismiss notification"
        >
          <SvgIcon src="/close.svg" className="w-3 h-3" color="bg-white" />
        </button>
      </div>
    </div>
  );
}
