"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import SvgIcon from "./SvgIcon";

export interface ChatItem {
  id: string;
  title: string;
  timestamp?: string | Date;
}

export interface SideBarProps {
  chats?: ChatItem[];
  activeChatId?: string;
  onSelectChat?: (id: string) => void;
  onNewChat?: () => void;
  onDeleteChat?: (id: string) => void;
  initialCollapsed?: boolean;
  userName?: string;
}

export default function SideBar({
  chats: externalChats,
  activeChatId: externalActiveId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  initialCollapsed = false,
  userName = "User",
}: SideBarProps) {
  const [isCollapsed, setIsCollapsed] = useState(initialCollapsed);
  const [internalActiveId, setInternalActiveId] = useState<string>("1");
  const [internalChats, setInternalChats] = useState<ChatItem[]>([
    { id: "1", title: "Introduction to Temini AI" },
    { id: "2", title: "Next.js App Router Architecture" },
    { id: "3", title: "Tailwind CSS Styling Tips" },
  ]);

  const chats = externalChats ?? internalChats;
  const activeChatId = externalActiveId ?? internalActiveId;

  const handleSelectChat = (id: string) => {
    if (onSelectChat) {
      onSelectChat(id);
    } else {
      setInternalActiveId(id);
    }
  };

  const handleNewChat = () => {
    if (onNewChat) {
      onNewChat();
    } else {
      const newChat: ChatItem = {
        id: Date.now().toString(),
        title: "New chat",
      };
      setInternalChats((prev) => [newChat, ...prev]);
      setInternalActiveId(newChat.id);
    }
  };

  const handleDeleteChat = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (onDeleteChat) {
      onDeleteChat(id);
    } else {
      setInternalChats((prev) => prev.filter((c) => c.id !== id));
      if (activeChatId === id) {
        setInternalActiveId("");
      }
    }
  };

  return (
    <aside
      className={`relative flex flex-col h-screen bg-[#f0f4f9] dark:bg-[#1e1f20] text-[#1f1f1f] dark:text-[#e3e3e3] border-r border-black/5 dark:border-white/5 transition-all duration-300 ease-in-out select-none ${
        isCollapsed ? "w-18" : "w-64 sm:w-72"
      }`}
    >
      {/* Top Header / Menu Bar */}
      <div className="flex items-center justify-between px-3.5 py-3.5">
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
          title={isCollapsed ? "Expand menu" : "Collapse menu"}
          aria-label="Toggle sidebar"
        >
          <SvgIcon
            src="/menu.svg"
            className="w-5 h-5"
            color="bg-neutral-700 dark:bg-neutral-200"
          />
        </button>

        {!isCollapsed && (
          <div className="flex items-center gap-2.5 pr-1 min-w-0">
            <Image
              src="/icon.svg"
              alt="Temini Logo"
              width={26}
              height={26}
              className="w-6.5 h-6.5 rounded-lg shadow-xs shrink-0 object-contain"
              priority
            />
            <span className="text-base font-semibold tracking-tight text-neutral-800 dark:text-neutral-200 truncate">
              Temini
            </span>
          </div>
        )}
      </div>

      {/* New Chat Button */}
      <div className="px-3 py-2">
        <button
          onClick={handleNewChat}
          className={`flex items-center gap-3 w-full py-2.5 transition-all duration-200 shadow-sm cursor-pointer ${
            isCollapsed
              ? "justify-center px-0 rounded-full bg-[#dde3ea] dark:bg-[#282a2c] hover:bg-[#d0d7e0] dark:hover:bg-[#333538]"
              : "px-4 rounded-full bg-[#dde3ea] dark:bg-[#282a2c] hover:bg-[#d0d7e0] dark:hover:bg-[#333538] text-sm font-medium"
          }`}
          title="New chat"
        >
          <SvgIcon
            src="/plus.svg"
            className="w-5 h-5"
            color="bg-neutral-700 dark:bg-neutral-200"
          />
          {!isCollapsed && (
            <span className="truncate text-neutral-700 dark:text-neutral-200 font-medium">
              New chat
            </span>
          )}
        </button>
      </div>

      {/* Chat History / Recent Section */}
      <div className="flex-1 overflow-y-auto px-2 py-3 space-y-1 scrollbar-thin">
        {!isCollapsed && (
          <div className="px-3 pb-1.5 text-xs font-semibold text-neutral-500 dark:text-neutral-400">
            Recent
          </div>
        )}

        {chats.length === 0 ? (
          !isCollapsed && (
            <div className="px-3 py-4 text-xs text-neutral-400 dark:text-neutral-500">
              No recent conversations
            </div>
          )
        ) : (
          chats.map((chat) => {
            const isActive = chat.id === activeChatId;
            return (
              <div
                key={chat.id}
                onClick={() => handleSelectChat(chat.id)}
                className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-full cursor-pointer text-sm transition-colors ${
                  isCollapsed ? "justify-center" : ""
                } ${
                  isActive
                    ? "bg-[#d3e3fd] text-[#041e49] dark:bg-[#004a77] dark:text-[#c2e7ff] font-medium"
                    : "text-neutral-700 dark:text-neutral-300 hover:bg-black/5 dark:hover:bg-white/5"
                }`}
                title={chat.title}
              >
                <SvgIcon
                  src="/chat.svg"
                  className="w-4 h-4"
                  color={
                    isActive
                      ? "bg-[#041e49] dark:bg-[#c2e7ff]"
                      : "bg-neutral-600 dark:bg-neutral-300"
                  }
                />

                {!isCollapsed && (
                  <>
                    <span className="flex-1 truncate pr-6">{chat.title}</span>

                    {/* Delete chat button (shows on hover or when active) */}
                    <button
                      type="button"
                      onClick={(e) => handleDeleteChat(e, chat.id)}
                      className={`absolute right-2 p-1.5 rounded-full transition-all cursor-pointer hover:bg-red-500/10 dark:hover:bg-red-500/20 group/del ${
                        isActive
                          ? "opacity-80 hover:opacity-100"
                          : "opacity-0 group-hover:opacity-100"
                      }`}
                      title="Delete chat"
                      aria-label="Delete chat"
                    >
                      <SvgIcon
                        src="/trash.svg"
                        className="w-3.5 h-3.5"
                        color="bg-neutral-500 dark:bg-neutral-400 group-hover/del:bg-red-600 dark:group-hover/del:bg-red-400"
                      />
                    </button>
                  </>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Bottom Footer Section */}
      <div className="p-2 border-t border-black/5 dark:border-white/5 space-y-1">
        <FooterItem
          iconSrc="/help.svg"
          label="Help & FAQ"
          isCollapsed={isCollapsed}
        />
        <FooterItem
          iconSrc="/activity.svg"
          label="Activity"
          isCollapsed={isCollapsed}
        />
        <FooterItem
          iconSrc="/settings.svg"
          label="Settings"
          isCollapsed={isCollapsed}
          href="/account"
        />

        {/* User Profile item */}
        <Link
          href="/account"
          className={`flex items-center gap-3 p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-colors ${
            isCollapsed ? "justify-center" : ""
          }`}
          title="User Account Settings"
        >
          <div className="w-7 h-7 rounded-full bg-linear-to-tr from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-semibold shrink-0">
            {userName.charAt(0).toUpperCase() || "U"}
          </div>
          {!isCollapsed && (
            <div className="flex flex-col truncate">
              <span className="text-xs font-medium text-neutral-800 dark:text-neutral-200 truncate">
                {userName}
              </span>
              <span className="text-[10px] text-neutral-500 dark:text-neutral-400 truncate">
                Free Plan
              </span>
            </div>
          )}
        </Link>
      </div>
    </aside>
  );
}

function FooterItem({
  iconSrc,
  label,
  isCollapsed,
  href,
}: {
  iconSrc: string;
  label: string;
  isCollapsed: boolean;
  href?: string;
}) {
  const content = (
    <>
      <SvgIcon
        src={iconSrc}
        className="w-4 h-4"
        color="bg-neutral-600 dark:bg-neutral-300 group-hover:bg-neutral-900 dark:group-hover:bg-white"
      />
      {!isCollapsed && <span className="truncate">{label}</span>}
    </>
  );

  const className = `flex items-center gap-3 w-full p-2.5 rounded-full text-xs font-medium text-neutral-600 dark:text-neutral-300 hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer group ${
    isCollapsed ? "justify-center" : ""
  }`;

  if (href) {
    return (
      <Link href={href} className={className} title={label}>
        {content}
      </Link>
    );
  }

  return (
    <button className={className} title={label}>
      {content}
    </button>
  );
}
