"use client";

import { useState, useEffect } from "react";
import SideBar, { ChatItem } from "@/components/SideBar";
import { Context } from "@/components/Context";
import ChatWindow from "@/components/ChatWindow";
import { Message } from "@/components/Chats";
import DeleteModal from "@/components/DeleteModal";
import Toast from "@/components/Toast";

export default function Home() {
  // Current Authenticated User state
  const [user, setUser] = useState<{
    id?: string;
    name?: string;
    email?: string;
  } | null>(null);

  // Chats list and Active conversation state
  const [chats, setChats] = useState<ChatItem[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [prompt, setPrompt] = useState("");

  // Alert and Modal states
  const [deleteModalState, setDeleteModalState] = useState<{
    isOpen: boolean;
    chatId: string | null;
    isDeleting: boolean;
  }>({
    isOpen: false,
    chatId: null,
    isDeleting: false,
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Synchronize user authentication state
  useEffect(() => {
    const syncUser = () => {
      try {
        const stored = localStorage.getItem("temini_user");
        if (stored) {
          setUser(JSON.parse(stored));
        } else {
          setUser(null);
        }
      } catch {
        setUser(null);
      }
    };

    const timer = setTimeout(syncUser, 0);

    window.addEventListener("userchange", syncUser);
    window.addEventListener("storage", syncUser);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("userchange", syncUser);
      window.removeEventListener("storage", syncUser);
    };
  }, []);

  // Load chat history from Database or local storage
  useEffect(() => {
    // Asynchronously load cached or guest chats
    const cacheTimer = setTimeout(() => {
      try {
        const key = user?.id
          ? `temini_chats_${user.id}`
          : "temini_guest_chats";
        const stored = localStorage.getItem(key);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setChats(parsed);
          }
        }
      } catch (e) {
        console.error("Local chat cache error:", e);
      }
    }, 0);

    if (user?.id) {
      let isMounted = true;
      fetch(`/api/chats?userId=${user.id}`)
        .then((res) => res.json())
        .then((data) => {
          if (isMounted && Array.isArray(data.chats)) {
            const formatted: ChatItem[] = data.chats.map(
              (c: { _id: string; title: string; timestamp?: string }) => ({
                id: c._id,
                title: c.title,
                timestamp: c.timestamp,
              })
            );
            setChats(formatted);
            localStorage.setItem(
              `temini_chats_${user.id}`,
              JSON.stringify(formatted)
            );
          }
        })
        .catch((err) =>
          console.error("Error fetching chats from database:", err)
        );

      return () => {
        isMounted = false;
        clearTimeout(cacheTimer);
      };
    }

    return () => {
      clearTimeout(cacheTimer);
    };
  }, [user?.id]);

  // Select a chat from sidebar: load its messages from local cache and DB
  const handleSelectChat = async (id: string) => {
    setActiveChatId(id);

    // 1. Instantly check if messages are cached in localStorage
    try {
      const cached = localStorage.getItem(`temini_messages_${id}`);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const mapped: Message[] = parsed.map(
            (m: {
              id?: string;
              role: "user" | "AI";
              content: string;
              imageUrl?: string;
              modelName?: string;
              timestamp?: string;
            }) => ({
              id: m.id || String(Date.now()),
              role: m.role,
              content: m.content,
              imageUrl: m.imageUrl,
              modelName: m.modelName,
              timestamp: m.timestamp ? new Date(m.timestamp) : new Date(),
            })
          );
          setMessages(mapped);
        }
      }
    } catch (e) {
      console.error("Failed to read cached messages:", e);
    }

    // 2. If logged in, fetch full thread from database
    if (user?.id) {
      try {
        setIsLoading(true);
        const res = await fetch(`/api/chats?chatId=${id}&userId=${user.id}`);
        const data = await res.json();

        if (data.chat && Array.isArray(data.chat.messages)) {
          const loadedMessages: Message[] = data.chat.messages.map(
            (
              m: {
                _id?: string;
                role: "user" | "AI";
                content: string;
                imageUrl?: string;
                modelName?: string;
                timestamp?: string;
              },
              idx: number
            ) => ({
              id: m._id || `${id}-${idx}`,
              role: m.role,
              content: m.content,
              imageUrl: m.imageUrl,
              modelName: m.modelName,
              timestamp: m.timestamp ? new Date(m.timestamp) : new Date(),
            })
          );
          setMessages(loadedMessages);
          localStorage.setItem(
            `temini_messages_${id}`,
            JSON.stringify(loadedMessages)
          );
        }
      } catch (err) {
        console.error("Failed to load chat messages from database:", err);
      } finally {
        setIsLoading(false);
      }
    }
  };

  // Start a fresh conversation
  const handleNewChat = () => {
    setActiveChatId(null);
    setMessages([]);
    setPrompt("");
  };

  // Open sleek confirmation modal for deleting a chat
  const handleRequestDeleteChat = (id: string) => {
    setDeleteModalState({
      isOpen: true,
      chatId: id,
      isDeleting: false,
    });
  };

  // Perform the actual deletion after user confirms in the modal
  const handleConfirmDelete = async () => {
    const id = deleteModalState.chatId;
    if (!id) return;

    setDeleteModalState((prev) => ({ ...prev, isDeleting: true }));

    // Optimistic UI removal
    setChats((prev) => {
      const updated = prev.filter((c) => c.id !== id);
      try {
        if (user?.id) {
          localStorage.setItem(
            `temini_chats_${user.id}`,
            JSON.stringify(updated)
          );
        } else {
          localStorage.setItem("temini_guest_chats", JSON.stringify(updated));
        }
        localStorage.removeItem(`temini_messages_${id}`);
      } catch (e) {
        console.error("Storage delete error:", e);
      }
      return updated;
    });

    if (activeChatId === id) {
      setActiveChatId(null);
      setMessages([]);
    }

    if (user?.id) {
      try {
        await fetch(`/api/chats?chatId=${id}&userId=${user.id}`, {
          method: "DELETE",
        });
      } catch (err) {
        console.error("Failed to delete chat from database:", err);
      }
    }

    setDeleteModalState({
      isOpen: false,
      chatId: null,
      isDeleting: false,
    });
    setToastMessage("Conversation deleted successfully");
  };

  // Callback when a chat message is sent (creates or updates chat in history)
  const handleChatCreated = (newChat: {
    id: string;
    title: string;
    messages?: Message[];
  }) => {
    setActiveChatId(newChat.id);

    // Save messages locally so they can be reloaded when switching chats
    if (newChat.messages && newChat.messages.length > 0) {
      try {
        localStorage.setItem(
          `temini_messages_${newChat.id}`,
          JSON.stringify(newChat.messages)
        );
      } catch (e) {
        console.error("Failed to cache messages:", e);
      }
    }

    setChats((prev) => {
      const exists = prev.some((c) => c.id === newChat.id);
      let updated: ChatItem[];
      if (exists) {
        updated = prev.map((c) =>
          c.id === newChat.id ? { ...c, title: newChat.title } : c
        );
      } else {
        updated = [
          { id: newChat.id, title: newChat.title, timestamp: new Date() },
          ...prev,
        ];
      }

      // Persist to storage
      try {
        if (user?.id) {
          localStorage.setItem(
            `temini_chats_${user.id}`,
            JSON.stringify(updated)
          );
        } else {
          localStorage.setItem("temini_guest_chats", JSON.stringify(updated));
        }
      } catch (e) {
        console.error("Failed to save chats to storage:", e);
      }

      return updated;
    });
  };

  const provideValues = {
    user,
    userId: user?.id,
    chats,
    setChats,
    activeChatId,
    setActiveChatId,
    messages,
    setMessages,
    isLoading,
    setIsLoading,
    prompt,
    setPrompt,
    onSelectChat: handleSelectChat,
    onNewChat: handleNewChat,
    onDeleteChat: handleRequestDeleteChat,
    onChatCreated: handleChatCreated,
  };

  return (
    <Context.Provider value={provideValues}>
      <div className="flex h-screen w-full overflow-hidden bg-zinc-50 dark:bg-[#131314] text-neutral-900 dark:text-neutral-100">
        <SideBar
          chats={chats}
          activeChatId={activeChatId || undefined}
          onSelectChat={handleSelectChat}
          onNewChat={handleNewChat}
          onDeleteChat={handleRequestDeleteChat}
          userName={user?.name || "Guest"}
        />
        <ChatWindow
          userName={user?.name || "Guest"}
          userEmail={user?.email || "guest@temini.ai"}
          userId={user?.id}
          isGuest={!user?.id}
          activeChatId={activeChatId}
          onNewChat={handleNewChat}
          onChatCreated={handleChatCreated}
          onDeleteChat={handleRequestDeleteChat}
        />
      </div>

      {/* Modern Delete Chat Confirmation Modal */}
      <DeleteModal
        isOpen={deleteModalState.isOpen}
        onClose={() =>
          setDeleteModalState({
            isOpen: false,
            chatId: null,
            isDeleting: false,
          })
        }
        onConfirm={handleConfirmDelete}
        isDeleting={deleteModalState.isDeleting}
      />

      {/* Modern Floating Toast Notification */}
      <Toast
        message={toastMessage}
        onClose={() => setToastMessage(null)}
      />
    </Context.Provider>
  );
}
