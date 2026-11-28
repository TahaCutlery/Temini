"use client";

import React, { Suspense, useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import SvgIcon from "@/components/SvgIcon";
import AlertBanner from "@/components/AlertBanner";

function AccountSkeleton() {
  return (
    <div className="space-y-6">
      {/* Profile Card Skeleton */}
      <div className="rounded-[28px] bg-white dark:bg-[#1e1f20] p-6 sm:p-8 border border-black/10 dark:border-white/10 shadow-xs flex flex-col sm:flex-row items-center gap-5 sm:gap-6 text-center sm:text-left animate-pulse">
        <div className="w-20 h-20 rounded-full bg-neutral-200 dark:bg-neutral-800 shrink-0" />
        <div className="flex-1 space-y-3 w-full sm:w-auto">
          <div className="h-6 w-36 bg-neutral-200 dark:bg-neutral-800 rounded-lg mx-auto sm:mx-0" />
          <div className="h-4 w-48 bg-neutral-200 dark:bg-neutral-800 rounded-md mx-auto sm:mx-0" />
          <div className="h-3.5 w-32 bg-neutral-200 dark:bg-neutral-800 rounded-md mx-auto sm:mx-0" />
        </div>
      </div>

      {/* Edit Profile Form Card Skeleton */}
      <div className="rounded-[28px] bg-white dark:bg-[#1e1f20] p-6 sm:p-8 border border-black/10 dark:border-white/10 shadow-xs space-y-6 animate-pulse">
        <div className="space-y-2 border-b border-black/5 dark:border-white/5 pb-4">
          <div className="h-5 w-44 bg-neutral-200 dark:bg-neutral-800 rounded-lg" />
          <div className="h-3.5 w-64 bg-neutral-200 dark:bg-neutral-800 rounded-md" />
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="h-3 w-16 bg-neutral-200 dark:bg-neutral-800 rounded-md" />
            <div className="h-10 w-full bg-neutral-100 dark:bg-[#282a2c] rounded-xl" />
          </div>
          <div className="space-y-1.5">
            <div className="h-3 w-20 bg-neutral-200 dark:bg-neutral-800 rounded-md" />
            <div className="h-10 w-full bg-neutral-100 dark:bg-[#282a2c] rounded-xl" />
          </div>
          <div className="space-y-1.5">
            <div className="h-3 w-18 bg-neutral-200 dark:bg-neutral-800 rounded-md" />
            <div className="h-9 w-full bg-neutral-100 dark:bg-[#18181b] rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

function AccountProfileContent() {
  const params = useParams();
  const router = useRouter();
  const userId = params?.id as string;

  // Form Fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("user");
  const [chatCount, setChatCount] = useState<number>(0);

  // Password Update Fields
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);

  // States
  const [isLoadingUser, setIsLoadingUser] = useState(Boolean(userId));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  // Fetch User Profile on Mount
  useEffect(() => {
    let isMounted = true;

    // Asynchronously load cached details from localStorage
    const cacheTimer = setTimeout(() => {
      try {
        const stored = localStorage.getItem("temini_user");
        if (stored && isMounted) {
          const parsed = JSON.parse(stored);
          if (parsed.id === userId || !userId) {
            setName(parsed.name || "");
            setEmail(parsed.email || "");
            setRole(parsed.role || "user");
          }
        }
      } catch (e) {
        console.error("Local storage read error", e);
      }
    }, 0);

    if (!userId) {
      return () => {
        isMounted = false;
        clearTimeout(cacheTimer);
      };
    }

    // Fetch fresh details from API
    fetch(`/api/user/${userId}`)
      .then(async (res) => {
        if (!res.ok) {
          throw new Error("User not found or access denied.");
        }
        return res.json();
      })
      .then((data) => {
        if (isMounted && data.user) {
          setName(data.user.name || "");
          setEmail(data.user.email || "");
          setRole(data.user.role || "user");
          setChatCount(data.user.chatCount || 0);
        }
      })
      .catch((err) => {
        console.error("Fetch profile error:", err);
      })
      .finally(() => {
        if (isMounted) {
          setIsLoadingUser(false);
        }
      });

    return () => {
      isMounted = false;
      clearTimeout(cacheTimer);
    };
  }, [userId]);

  // Handle Profile Update Submission
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!name.trim()) {
      setError("Please provide a name.");
      return;
    }

    if (!email.trim()) {
      setError("Please provide an email address.");
      return;
    }

    if (showPasswordSection) {
      if (!currentPassword) {
        setError("Please enter your current password to set a new password.");
        return;
      }
      if (newPassword.length < 6) {
        setError("New password must be at least 6 characters long.");
        return;
      }
      if (newPassword !== confirmPassword) {
        setError("New passwords do not match.");
        return;
      }
    }

    setIsSaving(true);

    try {
      const payload: {
        name: string;
        email: string;
        currentPassword?: string;
        newPassword?: string;
      } = {
        name: name.trim(),
        email: email.trim(),
      };

      if (showPasswordSection && newPassword) {
        payload.currentPassword = currentPassword;
        payload.newPassword = newPassword;
      }

      const res = await fetch(`/api/user/${userId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to update profile. Please try again.");
        return;
      }

      // Update localStorage & notify all components in the app
      if (typeof window !== "undefined" && data.user) {
        localStorage.setItem("temini_user", JSON.stringify(data.user));
        window.dispatchEvent(new Event("userchange"));
      }

      setSuccess("Profile updated successfully!");

      // Reset password inputs
      if (showPasswordSection) {
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setShowPasswordSection(false);
      }
    } catch {
      setError("Failed to connect to the server. Please check your connection.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopyId = () => {
    if (!userId) return;
    navigator.clipboard.writeText(userId);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleSignOut = () => {
    if (typeof window !== "undefined") {
      localStorage.clear();
      document.cookie = "user_session=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT;";
      window.dispatchEvent(new Event("userchange"));
      router.push("/login");
    }
  };

  return (
    <>
      {/* Profile Hero Header Card */}
      <div className="rounded-[28px] bg-white dark:bg-[#1e1f20] p-6 sm:p-8 border border-black/10 dark:border-white/10 shadow-xs flex flex-col sm:flex-row items-center gap-5 sm:gap-6 text-center sm:text-left transition-all">

        <div className="relative w-20 h-20 rounded-full bg-linear-to-tr from-blue-500 via-indigo-500 to-purple-600 flex items-center justify-center text-white text-3xl font-semibold shadow-md shrink-0">

          {name ? name.charAt(0).toUpperCase() : "U"}
          <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-white dark:bg-[#1e1f20] flex items-center justify-center p-0.5 shadow-xs">

            <div className="w-full h-full rounded-full bg-emerald-500 flex items-center justify-center">

              <SvgIcon src="/sparkle.svg" className="w-3 h-3" color="bg-white" />

            </div>
          </div>
        </div>

        <div className="flex-1 min-w-0">

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">

            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-white truncate">
              {name || "User Profile"}
            </h1>

            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium uppercase tracking-wider bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
              {role}
            </span>

          </div>

          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 truncate">
            {email || "user@example.com"}
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-neutral-500 dark:text-neutral-400 font-medium">

            <div className="flex items-center gap-1.5">

              <SvgIcon src="/chat.svg" className="w-3.5 h-3.5" color="bg-neutral-400" />

              <span>{chatCount} {chatCount === 1 ? "Conversation" : "Conversations"}</span>

            </div>
            <div className="flex items-center gap-1.5">

              <SvgIcon src="/sparkle.svg" className="w-3.5 h-3.5" color="bg-neutral-400" />

              <span>Free Plan</span>
            </div>
          </div>
        </div>
      </div>

      {/* Feedback Alerts */}
      {error && (
        <AlertBanner
          type="error"
          message={error}
          onClose={() => setError(null)}
        />
      )}

      {success && (
        <AlertBanner
          type="success"
          message={success}
          onClose={() => setSuccess(null)}
        />
      )}

      {/* Edit Profile Form Card */}
      <div className="rounded-[28px] bg-white dark:bg-[#1e1f20] p-6 sm:p-8 border border-black/10 dark:border-white/10 shadow-xs space-y-6">

        <div className="border-b border-black/5 dark:border-white/5 pb-4">

          <h2 className="text-base sm:text-lg font-semibold text-neutral-900 dark:text-white">
            Personal Information
          </h2>

          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
            Update your display name and email address
          </p>

        </div>

        <form onSubmit={handleSaveProfile} className="space-y-5">
          {/* Display Name */}
          <div>

            <label
              htmlFor="name"
              className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
            >
              Full Name
            </label>

            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              required
              disabled={isLoadingUser || isSaving}
              className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700/80 bg-neutral-50 dark:bg-[#282a2c] text-sm dark:text-[#e3e3e3] placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#0b57d0] dark:focus:ring-[#a8c7fa] transition-all"
            />

          </div>

          {/* Email Address */}
          <div>
            <label
              htmlFor="email"
              className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
            >
              Email Address
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              disabled={isLoadingUser || isSaving}
              className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700/80 bg-neutral-50 dark:bg-[#282a2c] text-sm dark:text-[#e3e3e3] placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#0b57d0] dark:focus:ring-[#a8c7fa] transition-all"
            />
          </div>

          {/* User ID (Read-only reference) */}
          <div>
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
              Account ID
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={userId || "Loading ID..."}
                readOnly
                className="flex-1 px-4 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-[#18181b] text-xs font-mono text-neutral-500 dark:text-neutral-400 select-all cursor-default"
              />
              <button
                type="button"
                onClick={handleCopyId}
                className="px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 hover:bg-black/5 dark:hover:bg-white/5 text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5"
                title="Copy ID"
              >
                <SvgIcon
                  src={copiedId ? "/check.svg" : "/copy.svg"}
                  className="w-3.5 h-3.5"
                  color={copiedId ? "bg-emerald-600 dark:bg-emerald-400" : "bg-neutral-600 dark:bg-neutral-300"}
                />
                <span>{copiedId ? "Copied" : "Copy"}</span>
              </button>
            </div>
          </div>

          {/* Security / Password Toggle */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setShowPasswordSection(!showPasswordSection)}
              className="text-xs font-medium text-[#0b57d0] dark:text-[#a8c7fa] hover:underline cursor-pointer flex items-center gap-1.5"
            >
              <span>{showPasswordSection ? "Cancel password change" : "Change account password"}</span>
            </button>
          </div>

          {/* Optional Password Change Fields */}
          {showPasswordSection && (
            <div className="space-y-4 pt-2 p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 animate-fadeIn">
              <h3 className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                Update Password
              </h3>

              {/* Current Password */}
              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    type={showCurrentPass ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-3.5 pr-10 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#282a2c] text-xs sm:text-sm text-[#1f1f1f] dark:text-[#e3e3e3] focus:outline-none focus:ring-2 focus:ring-[#0b57d0]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPass(!showCurrentPass)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 cursor-pointer"
                  >
                    <SvgIcon
                      src={showCurrentPass ? "/eye-off.svg" : "/eye.svg"}
                      className="w-4 h-4"
                      color="bg-neutral-500"
                    />
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  New Password (min 6 characters)
                </label>
                <div className="relative">
                  <input
                    type={showNewPass ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-3.5 pr-10 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#282a2c] text-xs sm:text-sm text-[#1f1f1f] dark:text-[#e3e3e3] focus:outline-none focus:ring-2 focus:ring-[#0b57d0]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPass(!showNewPass)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 cursor-pointer"
                  >
                    <SvgIcon
                      src={showNewPass ? "/eye-off.svg" : "/eye.svg"}
                      className="w-4 h-4"
                      color="bg-neutral-500"
                    />
                  </button>
                </div>
              </div>

              {/* Confirm New Password */}
              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#282a2c] text-xs sm:text-sm text-[#1f1f1f] dark:text-[#e3e3e3] focus:outline-none focus:ring-2 focus:ring-[#0b57d0]"
                />
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="pt-4 flex items-center justify-between border-t border-black/5 dark:border-white/5">
            <button
              type="button"
              onClick={handleSignOut}
              className="px-4 py-2 rounded-full text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
            >
              Sign out of account
            </button>

            <button
              type="submit"
              disabled={isSaving || isLoadingUser}
              className="px-6 py-2.5 rounded-full bg-[#0b57d0] hover:bg-[#0842a0] dark:bg-[#a8c7fa] dark:hover:bg-[#d3e3fd] text-white dark:text-[#041e49] text-xs sm:text-sm font-medium transition-all shadow-xs cursor-pointer disabled:opacity-60 flex items-center gap-2"
            >
              {isSaving ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white dark:border-[#041e49] border-t-transparent rounded-full animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>Save changes</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}

export default function AccountPage() {
  return (
    <div className="min-h-screen w-full bg-[#f0f4f9] dark:bg-[#131314] text-[#1f1f1f] dark:text-[#e3e3e3] py-8 px-4 sm:px-6 select-none">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Top Bar Navigation */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors"
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
            <span>Back to Temini</span>
          </Link>

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-neutral-400 dark:text-neutral-500">
              Account Management
            </span>
          </div>
        </div>

        <Suspense fallback={<AccountSkeleton />}>
          <AccountProfileContent />
        </Suspense>

        {/* Footer info */}
        <div className="text-center text-xs text-neutral-400 dark:text-neutral-500 pt-2 pb-6">
          <span>Temini AI Workspace &bull; Personal Account Settings</span>
        </div>
      </div>
    </div>
  );
}
