"use client";

import React, { useState, useRef, useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import SvgIcon from "./SvgIcon";

export interface ModelOption {
  id: string;
  name: string;
  description: string;
  badge?: string;
}

export interface NavbarProps {
  onToggleSidebar?: () => void;
  chatTitle?: string;
  userName?: string;
  userEmail?: string;
  userId?: string;
  isGuest?: boolean;
  currentModel?: string;
  onModelChange?: (modelId: string) => void;
  onNewChat?: () => void;
  onDeleteChat?: () => void;
  hasActiveChat?: boolean;
}

export const AVAILABLE_MODELS: ModelOption[] = [
  {
    id: "gemini-3.8-flash",
    name: "Temini 3.8 Flash",
    description: "Fast, intelligent, everyday reasoning",
    badge: "Default",
  },
  {
    id: "gemini-3.1-pro-preview",
    name: "Temini 3.1 Pro",
    description: "Complex reasoning, coding & analysis",
    badge: "Pro",
  },
  {
    id: "gemini-3.5-flash",
    name: "Temini 3.5 Flash",
    description: "Ultra-fast response with high efficiency",
    badge: "Speed",
  },
];

export function getModelDisplayName(modelId?: string): string {
  if (!modelId) return "Temini 3.8 Flash";

  const found = AVAILABLE_MODELS.find((m) => m.id === modelId);

  if (found) return found.name;

  if (modelId === "gemini-3.1-pro-preview" || modelId === "gemini-3.1-pro") {
    return "Temini 3.1 Pro";
  }

  if (modelId === "gemini-3.5-flash") {
    return "Temini 3.5 Flash";
  }

  if (modelId === "gemini-3.5-flash-lite") {
    return "Temini 3.5 Lite";
  }

  if (modelId.startsWith("gemini-")) {
    return modelId
      .replace("gemini-", "Temini ")
      .replace(/-/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
  }
  return modelId;
}

function applyTheme(isDark: boolean) {
  const root = document.documentElement;
  if (isDark) {
    root.classList.add("dark");
    root.setAttribute("data-theme", "dark");
  } else {
    root.classList.remove("dark");
    root.setAttribute("data-theme", "light");
  }
}

function useIsDarkMode() {
  return useSyncExternalStore(
    (callback) => {
      if (typeof window === "undefined") return () => { };
      window.addEventListener("themechange", callback);
      window.addEventListener("storage", callback);
      const media = window.matchMedia("(prefers-color-scheme: dark)");
      media.addEventListener("change", callback);
      return () => {
        window.removeEventListener("themechange", callback);
        window.removeEventListener("storage", callback);
        media.removeEventListener("change", callback);
      };
    },
    () => {
      if (typeof window === "undefined") return false;
      const root = document.documentElement;
      return root.classList.contains("dark") || root.getAttribute("data-theme") === "dark";
    },
    () => false
  );
}

export default function Navbar({
  onToggleSidebar,
  chatTitle,
  userName = "User",
  userEmail = "user@example.com",
  userId,
  isGuest,
  currentModel = "gemini-3.8-flash",
  onModelChange,
  onNewChat,
  onDeleteChat,
  hasActiveChat = false,
}: NavbarProps) {
  const router = useRouter();
  const [isModelDropdownOpen, setIsModelDropdownOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [internalModelId, setInternalModelId] = useState(currentModel);
  const [isGuestUser, setIsGuestUser] = useState<boolean>(() => {
    if (typeof isGuest === "boolean") return isGuest;
    if (userId) return false;
    return true;
  });

  const isDarkMode = useIsDarkMode();
  const selectedModelId = onModelChange ? currentModel : internalModelId;

  const modelDropdownRef = useRef<HTMLDivElement>(null);
  const profileDropdownRef = useRef<HTMLDivElement>(null);

  // Sync guest authentication state
  useEffect(() => {
    const checkGuestStatus = () => {
      if (typeof isGuest === "boolean") {
        setIsGuestUser(isGuest);
        return;
      }
      if (userId) {
        setIsGuestUser(false);
        return;
      }
      try {
        const stored = localStorage.getItem("temini_user");
        if (stored) {
          const parsed = JSON.parse(stored);
          const hasValidUser = Boolean(
            parsed && (parsed.id || parsed._id) && parsed.role !== "guest"
          );
          setIsGuestUser(!hasValidUser);
        } else {
          setIsGuestUser(true);
        }
      } catch {
        setIsGuestUser(true);
      }
    };

    checkGuestStatus();

    window.addEventListener("userchange", checkGuestStatus);
    window.addEventListener("storage", checkGuestStatus);
    return () => {
      window.removeEventListener("userchange", checkGuestStatus);
      window.removeEventListener("storage", checkGuestStatus);
    };
  }, [isGuest, userId]);

  // Initialize and synchronize theme preference with system and storage
  useEffect(() => {
    try {
      const storedTheme = localStorage.getItem("theme");
      const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      const isDark = storedTheme === "dark" || (!storedTheme && systemDark);
      applyTheme(isDark);
      window.dispatchEvent(new Event("themechange"));
    } catch {}
  }, []);

  // Toggle Dark Mode
  const toggleDarkMode = () => {
    const root = document.documentElement;
    const isCurrentlyDark =
      root.classList.contains("dark") || root.getAttribute("data-theme") === "dark";
    const nextTheme = isCurrentlyDark ? "light" : "dark";
    applyTheme(nextTheme === "dark");
    try {
      localStorage.setItem("theme", nextTheme);
    } catch {}
    window.dispatchEvent(new Event("themechange"));
  };

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        modelDropdownRef.current &&
        !modelDropdownRef.current.contains(event.target as Node)
      ) {
        setIsModelDropdownOpen(false);
      }
      if (
        profileDropdownRef.current &&
        !profileDropdownRef.current.contains(event.target as Node)
      ) {
        setIsProfileDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedModel =
    AVAILABLE_MODELS.find((m) => m.id === selectedModelId) || AVAILABLE_MODELS[0];

  const handleSelectModel = (id: string) => {
    if (onModelChange) {
      onModelChange(id);
    } else {
      setInternalModelId(id);
    }
    setIsModelDropdownOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between w-full h-14 px-3 sm:px-4 bg-white/80 dark:bg-[#131314]/80 backdrop-blur-md border-b border-black/5 dark:border-white/5 select-none">
      {/* Left Section: Mobile Menu + Model Selector */}
      <div className="flex items-center gap-2">
        {/* Mobile menu toggle (shows on smaller screens) */}
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer md:hidden"
            title="Toggle sidebar"
            aria-label="Toggle sidebar"
          >
            <SvgIcon src="/menu.svg" className="w-5 h-5" />
          </button>
        )}

        {/* Model Selector Dropdown */}
        <div className="relative" ref={modelDropdownRef}>
          <button
            type="button"
            onClick={() => setIsModelDropdownOpen(!isModelDropdownOpen)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer group"
          >
            <span className="text-sm font-semibold tracking-tight text-neutral-800 dark:text-neutral-200">
              {selectedModel.name}
            </span>
            <SvgIcon
              src="/chevron-down.svg"
              className={`w-3.5 h-3.5 transition-transform duration-200 ${isModelDropdownOpen ? "rotate-180" : ""
                }`}
              color="bg-neutral-500 dark:bg-neutral-400 group-hover:bg-neutral-800 dark:group-hover:bg-white"
            />
          </button>

          {/* Model Options Menu */}
          {isModelDropdownOpen && (
            <div className="absolute left-0 mt-2 w-72 p-1.5 rounded-2xl bg-white dark:bg-[#1e1f20] border border-black/10 dark:border-white/10 shadow-xl z-50 animate-fadeIn">
              <div className="px-3 py-2 text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                Select Model
              </div>
              <div className="space-y-1">
                {AVAILABLE_MODELS.map((model) => {
                  const isCurrent = model.id === selectedModelId;
                  return (
                    <button
                      key={model.id}
                      type="button"
                      onClick={() => handleSelectModel(model.id)}
                      className={`flex flex-col w-full p-2.5 rounded-xl text-left transition-colors cursor-pointer ${isCurrent
                          ? "bg-[#e8f0fe] dark:bg-[#004a77] text-blue-900 dark:text-[#c2e7ff]"
                          : "hover:bg-black/5 dark:hover:bg-white/5 text-neutral-800 dark:text-neutral-200"
                        }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="text-sm font-medium">{model.name}</span>
                        {model.badge && (
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${isCurrent
                                ? "bg-blue-600 text-white"
                                : "bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400"
                              }`}
                          >
                            {model.badge}
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                        {model.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Center Section: Optional Chat Title */}
      {chatTitle && (
        <div className="hidden md:flex items-center max-w-xs truncate text-xs font-medium text-neutral-500 dark:text-neutral-400">
          <span className="truncate">{chatTitle}</span>
        </div>
      )}

      {/* Right Section: Upgrade + Theme + Profile */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Upgrade / Advanced Badge */}
        <button
          type="button"
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-linear-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 hover:from-blue-500/20 hover:to-pink-500/20 text-blue-600 dark:text-blue-400 border border-blue-500/20 transition-all cursor-pointer shadow-2xs"
        >
          <SvgIcon
            src="/sparkle.svg"
            className="w-3.5 h-3.5"
            color="bg-blue-600 dark:bg-blue-400"
          />
          <span>Advanced</span>
        </button>

        {/* Delete Chat Button (visible when an active conversation exists) */}
        {hasActiveChat && onDeleteChat && (
          <button
            type="button"
            onClick={onDeleteChat}
            className="p-2 rounded-full hover:bg-red-500/10 dark:hover:bg-red-500/20 text-neutral-600 dark:text-neutral-300 hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer group"
            title="Delete this conversation"
            aria-label="Delete this conversation"
          >
            <SvgIcon
              src="/trash.svg"
              className="w-4.5 h-4.5"
              color="bg-neutral-600 dark:bg-neutral-300 group-hover:bg-red-600 dark:group-hover:bg-red-400"
            />
          </button>
        )}

        {/* Theme Toggle Button (Sun / Moon) */}
        <button
          type="button"
          onClick={toggleDarkMode}
          className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer text-neutral-600 dark:text-neutral-300"
          title={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
          aria-label="Toggle dark mode"
        >
          <SvgIcon
            src={isDarkMode ? "/sun.svg" : "/moon.svg"}
            className="w-4.5 h-4.5"
            color="bg-neutral-600 dark:bg-neutral-300"
          />
        </button>

        {/* Auth Buttons for Guest OR User Profile Avatar for Authenticated */}
        {isGuestUser ? (
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Link
              href="/login"
              className="px-3 sm:px-3.5 py-1.5 rounded-full text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:text-neutral-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="px-3.5 sm:px-4 py-1.5 rounded-full text-xs font-medium bg-[#0b57d0] hover:bg-[#0842a0] dark:bg-[#a8c7fa] dark:hover:bg-[#d3e3fd] text-white dark:text-[#041e49] shadow-xs hover:shadow-sm transition-all cursor-pointer whitespace-nowrap"
            >
              Sign up
            </Link>
          </div>
        ) : (
          <div className="relative" ref={profileDropdownRef}>
            <button
              type="button"
              onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
              className="flex items-center justify-center p-0.5 rounded-full ring-2 ring-transparent hover:ring-black/10 dark:hover:ring-white/20 transition-all cursor-pointer"
              title="Google Account"
              aria-label="User account menu"
            >
              <div className="w-8 h-8 rounded-full bg-linear-to-tr from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-semibold shadow-xs">
                {userName.charAt(0).toUpperCase() || "U"}
              </div>
            </button>

            {/* Profile Menu Dropdown */}
            {isProfileDropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 p-3 rounded-2xl bg-white dark:bg-[#1e1f20] border border-black/10 dark:border-white/10 shadow-xl z-50 animate-fadeIn text-[#1f1f1f] dark:text-[#e3e3e3]">
                {/* User Header */}
                <div className="flex items-center gap-3 pb-3 border-b border-black/5 dark:border-white/5">
                  <div className="w-10 h-10 rounded-full bg-linear-to-tr from-blue-500 to-indigo-600 flex items-center justify-center text-white text-sm font-semibold shrink-0">
                    {userName.charAt(0).toUpperCase() || "U"}
                  </div>
                  <div className="flex flex-col truncate">
                    <span className="text-sm font-semibold truncate">{userName}</span>
                    <span className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                      {userEmail}
                    </span>
                  </div>
                </div>

                {/* Menu Links */}
                <div className="py-2 space-y-1">
                  {onNewChat && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsProfileDropdownOpen(false);
                        onNewChat();
                      }}
                      className="flex items-center gap-2.5 w-full px-2.5 py-2 rounded-xl text-xs font-medium hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer text-left"
                    >
                      <SvgIcon src="/plus.svg" className="w-4 h-4" />
                      <span>New Chat</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setIsProfileDropdownOpen(false);
                      router.push("/account");
                    }}
                    className="flex items-center gap-2.5 w-full px-2.5 py-2 rounded-xl text-xs font-medium hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer text-left"
                  >
                    <SvgIcon src="/settings.svg" className="w-4 h-4" />
                    <span>Account Settings</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsProfileDropdownOpen(false)}
                    className="flex items-center gap-2.5 w-full px-2.5 py-2 rounded-xl text-xs font-medium hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer text-left"
                  >
                    <SvgIcon src="/help.svg" className="w-4 h-4" />
                    <span>Help & Feedback</span>
                  </button>
                </div>

                {/* Sign out */}
                <div className="pt-2 border-t border-black/5 dark:border-white/5">
                  <button
                    type="button"
                    onClick={() => {
                      if (typeof window !== "undefined") {
                        localStorage.clear();
                        document.cookie = "user_session=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT";
                        window.dispatchEvent(new Event("userchange"));
                        router.push("/login");
                      }
                    }}
                    className="w-full py-1.5 rounded-xl text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors text-center cursor-pointer"
                  >
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}

