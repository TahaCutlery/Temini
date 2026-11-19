"use client";

import React from "react";
import SvgIcon from "./SvgIcon";

export interface AlertBannerProps {
  type?: "error" | "success" | "warning" | "info";
  message: string;
  onClose?: () => void;
  className?: string;
}

export default function AlertBanner({
  type = "error",
  message,
  onClose,
  className = "",
}: AlertBannerProps) {
  if (!message) return null;

  const styles = {
    error: {
      container:
        "bg-red-500/10 border-red-500/25 text-red-700 dark:text-red-300",
      iconBg: "bg-red-500/20 text-red-600 dark:text-red-400",
      iconSrc: "/alert-circle.svg",
      iconColor: "bg-red-600 dark:bg-red-400",
    },
    success: {
      container:
        "bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-300",
      iconBg: "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400",
      iconSrc: "/check.svg",
      iconColor: "bg-emerald-600 dark:bg-emerald-400",
    },
    warning: {
      container:
        "bg-amber-500/10 border-amber-500/25 text-amber-800 dark:text-amber-300",
      iconBg: "bg-amber-500/20 text-amber-600 dark:text-amber-400",
      iconSrc: "/alert-circle.svg",
      iconColor: "bg-amber-600 dark:bg-amber-400",
    },
    info: {
      container:
        "bg-blue-500/10 border-blue-500/25 text-blue-700 dark:text-blue-300",
      iconBg: "bg-blue-500/20 text-blue-600 dark:text-blue-400",
      iconSrc: "/help.svg",
      iconColor: "bg-blue-600 dark:bg-blue-400",
    },
  }[type];

  return (
    <div
      role="alert"
      className={`relative flex items-center gap-3 p-3 sm:p-3.5 rounded-2xl border backdrop-blur-xs transition-all animate-fadeIn ${styles.container} ${className}`}
    >
      {/* Icon Badge */}
      <div
        className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${styles.iconBg}`}
      >
        <SvgIcon
          src={styles.iconSrc}
          className="w-4 h-4"
          color={styles.iconColor}
        />
      </div>

      {/* Message Text */}
      <div className="flex-1 text-xs sm:text-sm font-medium leading-snug">
        {message}
      </div>

      {/* Optional Dismiss Button */}
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0 opacity-70 hover:opacity-100"
          aria-label="Close alert"
        >
          <SvgIcon
            src="/close.svg"
            className="w-3.5 h-3.5"
            color="bg-current"
          />
        </button>
      )}
    </div>
  );
}
