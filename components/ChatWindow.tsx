"use client";

import React, { useState, useContext } from "react";
import Navbar from "./Navbar";
import Chats, { Message } from "./Chats";
import InputField from "./InputField";
import { Context } from "./Context";

// Helper to convert a File to a base64 Data URL string
const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (err) => reject(err);
  });

export interface ChatWindowProps {
  onToggleSidebar?: () => void;
  userName?: string;
  userEmail?: string;
  userId?: string;
  isGuest?: boolean;
  activeChatId?: string | null;
  onNewChat?: () => void;
  onChatCreated?: (chat: {
    id: string;
    title: string;
    messages?: Message[];
  }) => void;
  onDeleteChat?: (id: string) => void;
  initialMessages?: Message[];
}

export default function ChatWindow({
  onToggleSidebar,
  userName = "User",
  userEmail = "user@example.com",
  userId,
  isGuest,
  activeChatId,
  onNewChat,
  onChatCreated,
  onDeleteChat,
  initialMessages = [],
}: ChatWindowProps) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const context = useContext(Context) as any;

  // Use context if provided by parent, otherwise use local state
  const [localMessages, setLocalMessages] = useState<Message[]>(initialMessages);
  const [localLoading, setLocalLoading] = useState(false);
  const [localPrompt, setLocalPrompt] = useState("");
  const [currentModel, setCurrentModel] = useState("gemini-3.8-flash");

  const messages: Message[] = context?.messages ?? localMessages;
  const setMessages = context?.setMessages ?? setLocalMessages;

  const isLoading: boolean = context?.isLoading ?? localLoading;
  const setIsLoading = context?.setIsLoading ?? setLocalLoading;

  const prompt: string = context?.prompt ?? localPrompt;
  const setPrompt = context?.setPrompt ?? setLocalPrompt;

  // Auto-generate title from first user message
  const firstUserMessage = messages.find((m) => m.role === "user");
  const chatTitle = firstUserMessage
    ? firstUserMessage.content.slice(0, 30) + (firstUserMessage.content.length > 30 ? "..." : "")
    : undefined;

  // Handle sending a prompt
  const handleSendPrompt = async (promptText: string, attachedFile?: File | null) => {
    const trimmed = promptText.trim();
    if (!trimmed && !attachedFile) return;

    let imageBase64: string | undefined;
    if (attachedFile) {
      try {
        imageBase64 = await fileToBase64(attachedFile);
      } catch (err) {
        console.error("Failed to read image attachment:", err);
      }
    }

    const newUserMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: trimmed,
      timestamp: new Date(),
      imageUrl: imageBase64 || (attachedFile ? URL.createObjectURL(attachedFile) : undefined),
    };

    // Append user message immediately
    setMessages((prev: Message[]) => [...prev, newUserMessage]);
    setIsLoading(true);

    try {
      const currentUserId = context?.userId ?? userId;
      const currentChatId = context?.activeChatId ?? activeChatId;

      const response = await fetch("/api/response", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: trimmed,
          image: imageBase64,
          mimeType: attachedFile?.type,
          model: currentModel,
          userId: currentUserId,
          chatId: currentChatId,
        }),
      });

      const data = await response.json();

      const aiReply =
        data.reply ||
        (data.error ? `Error: ${data.error}` : "I'm sorry, no response was received.");

      const newAiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "AI",
        content: aiReply,
        modelName: data.model || currentModel,
        timestamp: new Date(),
        isTyping: true,
      };

      const updatedMessages = [...messages, newUserMessage, newAiMessage];
      setMessages(updatedMessages);

      // Notify parent to add or update chat in sidebar history
      const resolvedChatId =
        data.chatId || currentChatId || `chat_${Date.now()}`;
      const resolvedTitle =
        data.title ||
        (trimmed.length > 32 ? trimmed.slice(0, 32) + "..." : trimmed);

      const notifyChatCreated = context?.onChatCreated ?? onChatCreated;
      if (notifyChatCreated) {
        notifyChatCreated({
          id: resolvedChatId,
          title: resolvedTitle,
          messages: updatedMessages,
        });
      }
    } catch {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "AI",
        content:
          "Unable to connect to Temini services. Please check your network connection or API key.",
        modelName: currentModel,
        timestamp: new Date(),
        isTyping: true,
      };
      setMessages((prev: Message[]) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle regenerating the latest AI response without duplicating the user message
  const handleRegenerate = async () => {
    let lastUserIdx = -1;
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === "user") {
        lastUserIdx = i;
        break;
      }
    }
    if (lastUserIdx === -1) return;

    const lastUserMsg = messages[lastUserIdx];
    const historyUpToUser = messages.slice(0, lastUserIdx + 1);
    setMessages(historyUpToUser);
    setIsLoading(true);

    try {
      const currentUserId = context?.userId ?? userId;
      const currentChatId = context?.activeChatId ?? activeChatId;

      const response = await fetch("/api/response", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: lastUserMsg.content,
          image: lastUserMsg.imageUrl,
          model: currentModel,
          userId: currentUserId,
          chatId: currentChatId,
        }),
      });

      const data = await response.json();

      const aiReply =
        data.reply ||
        (data.error ? `Error: ${data.error}` : "I'm sorry, no response was received.");

      const newAiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "AI",
        content: aiReply,
        modelName: data.model || currentModel,
        timestamp: new Date(),
        isTyping: true,
      };

      const updatedMessages = [...historyUpToUser, newAiMessage];
      setMessages(updatedMessages);

      const resolvedChatId =
        data.chatId || currentChatId || `chat_${Date.now()}`;
      const resolvedTitle =
        data.title ||
        (lastUserMsg.content.length > 32
          ? lastUserMsg.content.slice(0, 32) + "..."
          : lastUserMsg.content);

      const notifyChatCreated = context?.onChatCreated ?? onChatCreated;
      if (notifyChatCreated) {
        notifyChatCreated({
          id: resolvedChatId,
          title: resolvedTitle,
          messages: updatedMessages,
        });
      }
    } catch {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "AI",
        content:
          "Unable to connect to Temini services. Please check your network connection or API key.",
        modelName: currentModel,
        timestamp: new Date(),
        isTyping: true,
      };
      setMessages((prev: Message[]) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle starting a fresh conversation
  const handleNewChat = () => {
    const notifyNewChat = context?.onNewChat ?? onNewChat;
    if (notifyNewChat) {
      notifyNewChat();
    } else {
      setMessages([]);
      setPrompt("");
    }
  };

  // Handle deleting the current active conversation
  const handleDeleteActiveChat = () => {
    const currentChatId = context?.activeChatId ?? activeChatId;
    const notifyDelete = context?.onDeleteChat ?? onDeleteChat;
    if (currentChatId && notifyDelete) {
      notifyDelete(currentChatId);
    } else {
      setMessages([]);
      setPrompt("");
    }
  };

  const hasActiveConversation = Boolean(
    (context?.activeChatId ?? activeChatId) || messages.length > 0
  );

  return (
    <main className="flex-1 flex flex-col h-screen min-w-0 overflow-hidden relative bg-white dark:bg-[#131314] text-[#1f1f1f] dark:text-[#e3e3e3]">
      {/* Top Navbar */}
      <Navbar
        onToggleSidebar={onToggleSidebar}
        chatTitle={chatTitle}
        userName={userName}
        userEmail={userEmail}
        userId={userId}
        isGuest={typeof isGuest === "boolean" ? isGuest : !userId}
        currentModel={currentModel}
        onModelChange={setCurrentModel}
        onNewChat={handleNewChat}
        onDeleteChat={handleDeleteActiveChat}
        hasActiveChat={hasActiveConversation}
      />

      {/* Main Scrollable Chat Area */}
      <div className="flex-1 overflow-y-auto flex flex-col">
        <Chats
          messages={messages}
          isLoading={isLoading}
          userName={userName}
          onPromptSelect={(selectedPrompt) => handleSendPrompt(selectedPrompt)}
          onRegenerate={handleRegenerate}
        />
      </div>

      {/* Bottom Pinned Prompt Input Field */}
      <div className="w-full shrink-0 pb-3 pt-1 bg-white/80 dark:bg-[#131314]/80 backdrop-blur-xs">
        <InputField
          prompt={prompt}
          setPrompt={setPrompt}
          onSubmit={handleSendPrompt}
          isLoading={isLoading}
        />
      </div>
    </main>
  );
}
