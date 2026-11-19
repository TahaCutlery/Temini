"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import SvgIcon from "@/components/SvgIcon";
import AlertBanner from "@/components/AlertBanner";

export default function LoginPage() {
  const router = useRouter();

  // Form Fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Status & Feedback
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!email.trim() || !password.trim()) {
      setError("Please fill in both email and password.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
          rememberMe,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Invalid email or password. Please try again.");
        return;
      }

      // Store in localStorage for client components to access user details
      if (typeof window !== "undefined" && data.user) {
        localStorage.setItem("temini_user", JSON.stringify(data.user));
        window.dispatchEvent(new Event("userchange"));
      }

      setSuccess("Signed in successfully! Redirecting...");
      setTimeout(() => {
        router.push("/");
      }, 900);
    } catch {
      setError("Unable to connect to the server. Please check your network connection.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleOAuthLogin = (provider: "google" | "github") => {
    setIsLoading(true);
    setError(null);
    setTimeout(() => {
      setSuccess(`Signed in with ${provider === "google" ? "Google" : "GitHub"}! Redirecting...`);
      setTimeout(() => {
        router.push("/");
      }, 800);
    }, 600);
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4 bg-[#f0f4f9] dark:bg-[#131314] text-[#1f1f1f] dark:text-[#e3e3e3] select-none">
      {/* Back to App Link */}
      <div className="w-full max-w-md mb-3 flex items-center justify-between px-2">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-medium text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors"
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

        <span className="text-xs text-neutral-400 dark:text-neutral-500 font-mono">v0.1.0</span>
      </div>

      {/* Main Authentication Card */}
      <div className="w-full max-w-md rounded-[28px] bg-white dark:bg-[#1e1f20] p-8 sm:p-10 border border-black/10 dark:border-white/10 shadow-sm transition-all">
        {/* Top Logo & Branding - Centered */}
        <div className="flex flex-col items-center text-center mb-7">
          <div className="w-12 h-12 rounded-2xl overflow-hidden shadow-xs mb-3 flex items-center justify-center border border-black/5 dark:border-white/10 bg-[#f0f4f9] dark:bg-[#282a2c]">
            <Image
              src="/icon.svg"
              alt="Temini Logo"
              width={48}
              height={48}
              className="w-full h-full object-contain"
              priority
            />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-white">
            Sign in to Temini
          </h1>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            to continue to your intelligent AI assistant
          </p>
        </div>

        {/* Feedback / Error / Success Alerts */}
        {error && (
          <div className="mb-5">
            <AlertBanner
              type="error"
              message={error}
              onClose={() => setError(null)}
            />
          </div>
        )}

        {success && (
          <div className="mb-5">
            <AlertBanner
              type="success"
              message={success}
              onClose={() => setSuccess(null)}
            />
          </div>
        )}

        {/* Credentials Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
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
              className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700/80 bg-neutral-50 dark:bg-[#282a2c] text-sm dark:text-[#e3e3e3] placeholder-neutral-400 hover:border-neutral-400 dark:hover:border-neutral-600 focus:outline-none focus:ring-2 focus:ring-[#0b57d0] dark:focus:ring-[#a8c7fa] transition-all"
              disabled={isLoading}
            />
          </div>

          {/* Password */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="password"
                className="block text-xs font-medium text-neutral-700 dark:text-neutral-300"
              >
                Password
              </label>
              <button
                type="button"
                onClick={() => alert("Password reset link will be sent to your email.")}
                className="text-xs text-[#0b57d0] dark:text-[#a8c7fa] hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full pl-4 pr-10 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700/80 bg-neutral-50 dark:bg-[#282a2c] text-sm dark:text-[#e3e3e3] placeholder-neutral-400 hover:border-neutral-400 dark:hover:border-neutral-600 focus:outline-none focus:ring-2 focus:ring-[#0b57d0] dark:focus:ring-[#a8c7fa] transition-all"
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 transition-colors cursor-pointer"
                title={showPassword ? "Hide password" : "Show password"}
              >
                <SvgIcon
                  src={showPassword ? "/eye-off.svg" : "/eye.svg"}
                  className="w-4 h-4"
                  color="bg-neutral-500 dark:bg-neutral-400"
                />
              </button>
            </div>
          </div>

          {/* Remember Me */}
          <div className="flex items-center gap-2 pt-0.5">
            <input
              id="remember"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded text-[#0b57d0] focus:ring-[#0b57d0] border-neutral-300 dark:border-neutral-700 cursor-pointer"
            />
            <label
              htmlFor="remember"
              className="text-xs text-neutral-600 dark:text-neutral-400 cursor-pointer"
            >
              Remember me on this device
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 mt-2 rounded-full bg-[#0b57d0] hover:bg-[#0842a0] dark:bg-[#a8c7fa] dark:hover:bg-[#d3e3fd] text-white dark:text-[#041e49] text-sm font-medium transition-all shadow-xs disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-white dark:border-[#041e49] border-t-transparent rounded-full animate-spin" />
            ) : (
              "Sign in"
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-black/10 dark:border-white/10" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-white dark:bg-[#1e1f20] px-3 text-neutral-400">
              or continue with
            </span>
          </div>
        </div>

        {/* OAuth Buttons */}
        <div className="grid grid-cols-2 gap-3">
          {/* Google Sign In */}
          <button
            type="button"
            onClick={() => handleOAuthLogin("google")}
            disabled={isLoading}
            className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-full border border-neutral-300 dark:border-neutral-700 hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer text-xs font-medium"
          >
            <Image
              src="/google.svg"
              alt="Google"
              width={18}
              height={18}
              className="w-4.5 h-4.5"
            />
            <span>Google</span>
          </button>

          {/* GitHub Sign In */}
          <button
            type="button"
            onClick={() => handleOAuthLogin("github")}
            disabled={isLoading}
            className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-full border border-neutral-300 dark:border-neutral-700 hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer text-xs font-medium"
          >
            <SvgIcon
              src="/github.svg"
              className="w-4.5 h-4.5"
              color="bg-neutral-800 dark:bg-white"
            />
            <span>GitHub</span>
          </button>
        </div>

        {/* Link to Register */}
        <div className="mt-7 text-center text-xs text-neutral-600 dark:text-neutral-400">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="font-medium text-[#0b57d0] dark:text-[#a8c7fa] hover:underline"
          >
            Create an account
          </Link>
        </div>
      </div>

      {/* Footer Info */}
      <footer className="mt-8 flex items-center justify-center gap-6 text-[11px] text-neutral-500 dark:text-neutral-400">
        <a href="#" className="hover:underline">
          Help
        </a>
        <a href="#" className="hover:underline">
          Privacy
        </a>
        <a href="#" className="hover:underline">
          Terms
        </a>
      </footer>
    </div>
  );
}
