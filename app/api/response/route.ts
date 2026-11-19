import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Chat from "@/models/chats.model";
import User from "@/models/user.model";
import mongoose from "mongoose";

const api_key = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: api_key });

if (!api_key) {
  console.log("No GEMINI_API_KEY detected in environment");
}

export async function POST(req: Request) {
  try {
    const { prompt, userId, chatId } = await req.json();

    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
      return NextResponse.json(
        { error: "Prompt is required." },
        { status: 400 }
      );
    }

    const trimmedPrompt = prompt.trim();
    let reply = "";

    // Generate AI response
    try {
      const response = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        input: trimmedPrompt,
      });

      reply =
        response.output_text ||
        "I'm sorry, no text was returned by the model.";
    } catch (aiError: unknown) {
      console.error("Gemini Interaction Error:", aiError);
      const errMsg = (aiError as Error)?.message || "Service unavailable";
      reply = `I processed your request, but Gemini API encountered an issue: ${errMsg}`;
    }

    // If a userId is provided, persist the chat in MongoDB linked to user_id
    if (userId && mongoose.Types.ObjectId.isValid(userId)) {
      try {
        await connectDB();

        const userMessage = {
          role: "user",
          content: trimmedPrompt,
          timestamp: new Date(),
        };

        const aiMessage = {
          role: "AI",
          content: reply,
          timestamp: new Date(),
        };

        // If continuing an existing chat
        if (chatId && mongoose.Types.ObjectId.isValid(chatId)) {
          const existingChat = await Chat.findOne({
            _id: chatId,
            user_id: userId,
          });

          if (existingChat) {
            existingChat.messages.push(userMessage, aiMessage);
            existingChat.timestamp = new Date();
            await existingChat.save();

            return NextResponse.json({
              reply,
              chatId: existingChat._id.toString(),
              title: existingChat.title,
            });
          }
        }

        // Creating a new conversation for this user
        const chatTitle =
          trimmedPrompt.length > 35
            ? trimmedPrompt.slice(0, 35).trim() + "..."
            : trimmedPrompt;

        const newChat = await Chat.create({
          user_id: userId,
          title: chatTitle,
          messages: [userMessage, aiMessage],
          timestamp: new Date(),
        });

        // Add reference to User document
        await User.findByIdAndUpdate(userId, {
          $addToSet: { chats: newChat._id },
        });

        return NextResponse.json({
          reply,
          chatId: newChat._id.toString(),
          title: newChat.title,
        });
      } catch (dbError) {
        console.error("Database save error in /api/response:", dbError);
        const fallbackChatId = chatId || `chat_${Date.now()}`;
        const fallbackTitle =
          trimmedPrompt.length > 35
            ? trimmedPrompt.slice(0, 35).trim() + "..."
            : trimmedPrompt;

        return NextResponse.json({
          reply,
          chatId: fallbackChatId,
          title: fallbackTitle,
          warning: "Message delivered, but chat history could not be saved to database.",
        });
      }
    }

    // Guest response (no userId)
    const guestChatId = chatId || `chat_${Date.now()}`;
    const guestTitle =
      trimmedPrompt.length > 35
        ? trimmedPrompt.slice(0, 35).trim() + "..."
        : trimmedPrompt;

    return NextResponse.json({
      reply,
      chatId: guestChatId,
      title: guestTitle,
    });
  } catch (err: unknown) {
    console.error("POST /api/response Error:", err);
    return NextResponse.json(
      { error: (err as Error).message || "An unexpected error occurred." },
      { status: 500 }
    );
  }
}
