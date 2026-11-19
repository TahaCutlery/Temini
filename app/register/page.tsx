"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import SvgIcon from "@/components/SvgIcon";
import AlertBanner from "@/components/AlertBanner";

export default function RegisterPage() {
  const router = useRouter();

  // Form Fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Status & Feedback
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // Validations
    if (!name.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
      setError("Please fill in all fields.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!agreeTerms) {
      setError("Please agree to the Terms and Privacy Policy.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Registration failed. Please try again.");
        return;
      }

      setSuccess("Account created successfully! Redirecting to sign in...");
      setTimeout(() => {
        router.push("/login");
      }, 1200);
    } catch {
      setError("Unable to connect to the server. Please check your network connection.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleOAuthRegister = (provider: "google" | "github") => {
    setIsLoading(true);
    setError(null);
    setTimeout(() => {
      setSuccess(`Signed up with ${provider === "google" ? "Google" : "GitHub"}! Redirecting...`);
      setTimeout(() => {
        router.push("/");
      }, 800);
    }, 600);
  };

  return (
    <div className="h-screen w-full overflow-hidden flex flex-col justify-between items-center px-4 py-4 sm:py-6 bg-[#f0f4f9] dark:bg-[#131314] text-[#1f1f1f] dark:text-[#e3e3e3] select-none">
      {/* Top Bar: Back to App Link */}
      <div className="w-full max-w-4xl flex items-center justify-between px-2">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors"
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

      {/* Main Registration Card - Landscape with Taller Vertical Height */}
      <div className="w-full max-w-4xl rounded-4xl bg-white dark:bg-[#1e1f20] p-8 sm:p-11 border border-black/10 dark:border-white/10 shadow-xl my-auto grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Column: Brand, Title, Value Prop (~5 Cols) */}
        <div className="md:col-span-5 flex flex-col justify-between h-full pr-0 md:pr-8 border-b md:border-b-0 md:border-r border-black/10 dark:border-white/10 pb-6 md:pb-0">
          <div>
            <div className="w-14 h-14 rounded-2xl overflow-hidden shadow-xs mb-4 flex items-center justify-center border border-black/5 dark:border-white/10 bg-[#f0f4f9] dark:bg-[#282a2c]">
              <Image
                src="/icon.svg"
                alt="Temini Logo"
                width={56}
                height={56}
                className="w-full h-full object-contain"
                priority
              />
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-900 dark:text-white">
              Create your account
            </h1>
            <p className="mt-2 text-sm sm:text-base text-neutral-500 dark:text-neutral-400 leading-relaxed">
              to continue to your intelligent AI assistant
            </p>

            {/* Feature Highlights */}
            <div className="mt-7 space-y-3 hidden sm:block">
              <div className="flex items-center gap-3 text-xs sm:text-sm text-neutral-600 dark:text-neutral-300">
                <span className="w-5 h-5 rounded-full bg-blue-500/10 text-[#0b57d0] dark:text-[#a8c7fa] flex items-center justify-center text-xs font-bold">
                  ✓
                </span>
                <span>Fast, contextual AI reasoning</span>
              </div>
              <div className="flex items-center gap-3 text-xs sm:text-sm text-neutral-600 dark:text-neutral-300">
                <span className="w-5 h-5 rounded-full bg-blue-500/10 text-[#0b57d0] dark:text-[#a8c7fa] flex items-center justify-center text-xs font-bold">
                  ✓
                </span>
                <span>Code debugging & markdown rendering</span>
              </div>
              <div className="flex items-center gap-3 text-xs sm:text-sm text-neutral-600 dark:text-neutral-300">
                <span className="w-5 h-5 rounded-full bg-blue-500/10 text-[#0b57d0] dark:text-[#a8c7fa] flex items-center justify-center text-xs font-bold">
                  ✓
                </span>
                <span>Access all Temini AI models</span>
              </div>
            </div>
          </div>

          <div className="mt-8 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-[#0b57d0] dark:text-[#a8c7fa] hover:underline"
            >
              Sign in
            </Link>
          </div>
        </div>

        {/* Right Column: Form Inputs & OAuth (~7 Cols) */}
        <div className="md:col-span-7 flex flex-col justify-center">
          {/* Feedback / Alert Banners */}
          {error && (
            <div className="mb-4">
              <AlertBanner
                type="error"
                message={error}
                onClose={() => setError(null)}
              />
            </div>
          )}

          {success && (
            <div className="mb-4">
              <AlertBanner
                type="success"
                message={success}
                onClose={() => setSuccess(null)}
              />
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Row 1: Full Name & Email Address */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="name"
                  className="block text-xs sm:text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
                >
                  Full Name
                </label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  required
                  className="w-full px-4 py-3 rounded-xl border border-neutral-300 dark:border-neutral-700/80 bg-neutral-50 dark:bg-[#282a2c] text-sm dark:text-[#e3e3e3] placeholder-neutral-400 hover:border-neutral-400 dark:hover:border-neutral-600 focus:outline-none focus:ring-2 focus:ring-[#0b57d0] dark:focus:ring-[#a8c7fa] transition-all"
                  disabled={isLoading}
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-xs sm:text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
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
                  className="w-full px-4 py-3 rounded-xl border border-neutral-300 dark:border-neutral-700/80 bg-neutral-50 dark:bg-[#282a2c] text-sm dark:text-[#e3e3e3] placeholder-neutral-400 hover:border-neutral-400 dark:hover:border-neutral-600 focus:outline-none focus:ring-2 focus:ring-[#0b57d0] dark:focus:ring-[#a8c7fa] transition-all"
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Row 2: Password & Confirm Password */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="password"
                  className="block text-xs sm:text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="w-full pl-4 pr-10 py-3 rounded-xl border border-neutral-300 dark:border-neutral-700/80 bg-neutral-50 dark:bg-[#282a2c] text-sm dark:text-[#e3e3e3] placeholder-neutral-400 hover:border-neutral-400 dark:hover:border-neutral-600 focus:outline-none focus:ring-2 focus:ring-[#0b57d0] dark:focus:ring-[#a8c7fa] transition-all"
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 transition-colors cursor-pointer"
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

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-xs sm:text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
                >
                  Confirm Password
                </label>
                <input
                  id="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full px-4 py-3 rounded-xl border border-neutral-300 dark:border-neutral-700/80 bg-neutral-50 dark:bg-[#282a2c] text-sm dark:text-[#e3e3e3] placeholder-neutral-400 hover:border-neutral-400 dark:hover:border-neutral-600 focus:outline-none focus:ring-2 focus:ring-[#0b57d0] dark:focus:ring-[#a8c7fa] transition-all"
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Terms Agreement Checkbox */}
            <div className="flex items-center gap-2.5 pt-1">
              <input
                id="terms"
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="w-4 h-4 rounded text-[#0b57d0] focus:ring-[#0b57d0] border-neutral-300 dark:border-neutral-700 cursor-pointer"
              />
              <label
                htmlFor="terms"
                className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 cursor-pointer truncate"
              >
                I agree to the{" "}
                <span className="text-[#0b57d0] dark:text-[#a8c7fa] hover:underline font-medium">Terms</span>{" "}
                and <span className="text-[#0b57d0] dark:text-[#a8c7fa] hover:underline font-medium">Privacy Policy</span>.
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 mt-1.5 rounded-full bg-[#0b57d0] hover:bg-[#0842a0] dark:bg-[#a8c7fa] dark:hover:bg-[#d3e3fd] text-white dark:text-[#041e49] text-sm sm:text-base font-semibold transition-all shadow-xs disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white dark:border-[#041e49] border-t-transparent rounded-full animate-spin" />
              ) : (
                "Create account"
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-4.5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-black/10 dark:border-white/10" />
            </div>
            <div className="relative flex justify-center text-xs sm:text-sm">
              <span className="bg-white dark:bg-[#1e1f20] px-3.5 text-neutral-400">
                or continue with
              </span>
            </div>
          </div>

          {/* OAuth Buttons */}
          <div className="grid grid-cols-2 gap-3.5">
            <button
              type="button"
              onClick={() => handleOAuthRegister("google")}
              disabled={isLoading}
              className="flex items-center justify-center gap-2.5 py-3 px-4 rounded-full border border-neutral-300 dark:border-neutral-700/80 bg-neutral-50 dark:bg-[#282a2c] hover:bg-neutral-100 dark:hover:bg-[#333538] transition-colors cursor-pointer text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200"
            >
              <Image
                src="/google.svg"
                alt="Google"
                width={20}
                height={20}
                className="w-5 h-5"
              />
              <span>Google</span>
            </button>

            <button
              type="button"
              onClick={() => handleOAuthRegister("github")}
              disabled={isLoading}
              className="flex items-center justify-center gap-2.5 py-3 px-4 rounded-full border border-neutral-300 dark:border-neutral-700/80 bg-neutral-50 dark:bg-[#282a2c] hover:bg-neutral-100 dark:hover:bg-[#333538] transition-colors cursor-pointer text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200"
            >
              <SvgIcon
                src="/github.svg"
                className="w-5 h-5"
                color="bg-neutral-800 dark:bg-white"
              />
              <span>GitHub</span>
            </button>
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <footer className="flex items-center justify-center gap-6 text-xs text-neutral-500 dark:text-neutral-400 pb-1">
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
