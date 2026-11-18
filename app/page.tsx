"use client";

import SideBar from "@/components/SideBar";
import { Context } from "@/components/Context";
import InputField from "@/components/InputField";
import Chats from "@/components/Chats";

export default function Home() {
  const provideValues = {};

  return (
    <Context.Provider value={provideValues}>
      <div className="flex h-screen w-full overflow-hidden bg-zinc-50 dark:bg-[#131314] text-neutral-900 dark:text-neutral-100">
        <SideBar />
        <Chats />
        <InputField />
      </div>
    </Context.Provider>
  );
}
