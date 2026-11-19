"use client";

import React, { useEffect } from "react";
import SvgIcon from "./SvgIcon";

export interface DeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  description?: string;
  isDeleting?: boolean;
}

export default function DeleteModal({
  isOpen,
  onClose,
  onConfirm,
  title = "Delete chat?",
  description = "This will permanently delete this conversation and remove its history from your account. This action cannot be undone.",
  isDeleting = false,
}: DeleteModalProps) {
  // Close on Escape key press
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isDeleting) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isDeleting, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn select-none"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isDeleting) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-sm rounded-[28px] bg-white dark:bg-[#1e1f20] border border-black/10 dark:border-white/10 p-6 sm:p-7 shadow-2xl transition-all">
        {/* Header Icon */}
        <div className="w-12 h-12 rounded-2xl bg-red-500/10 dark:bg-red-500/15 flex items-center justify-center mb-4 text-red-600 dark:text-red-400">
          <SvgIcon
            src="/trash.svg"
            className="w-6 h-6"
            color="bg-red-600 dark:bg-red-400"
          />
        </div>

        {/* Modal Title & Description */}
        <h3
          id="delete-modal-title"
          className="text-lg font-semibold text-neutral-900 dark:text-white"
        >
          {title}
        </h3>
        <p className="mt-2 text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
          {description}
        </p>

        {/* Actions */}
        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="px-4 py-2 rounded-full border border-neutral-300 dark:border-neutral-700/80 hover:bg-black/5 dark:hover:bg-white/5 text-xs sm:text-sm font-medium text-neutral-700 dark:text-neutral-300 transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="px-5 py-2 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-medium shadow-xs transition-colors cursor-pointer flex items-center gap-2 disabled:opacity-60"
          >
            {isDeleting ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Deleting...</span>
              </>
            ) : (
              <span>Delete</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
