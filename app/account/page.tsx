"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AccountRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    try {
      const stored = localStorage.getItem("temini_user");
      if (stored) {
        const user = JSON.parse(stored);
        if (user.id) {
          router.replace(`/account/${user.id}`);
          return;
        }
      }
      router.replace("/login");
    } catch {
      router.replace("/login");
    }
  }, [router]);

  return (
    <div className="h-screen w-full flex items-center justify-center bg-[#f0f4f9] dark:bg-[#131314]">
      <div className="w-6 h-6 border-2 border-[#0b57d0] border-t-transparent rounded-full animate-spin" />
    </div>
  );
}
