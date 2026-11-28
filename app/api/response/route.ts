import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Chat from "@/models/chats.model";
import User from "@/models/user.model";
import mongoose from "mongoose";

const api_key = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: api_key, apiVersion: "v1beta" });

if (!api_key) {
  console.log("No GEMINI_API_KEY detected in environment");
}

export async function POST(req: Request) {
  try {
    const { prompt, image, mimeType, model, userId, chatId } = await req.json();

    const hasPrompt = Boolean(prompt && typeof prompt === "string" && prompt.trim());
    const hasImage = Boolean(image && typeof image === "string" && image.trim());

    if (!hasPrompt && !hasImage) {
      return NextResponse.json(
        { error: "A prompt or image is required." },
        { status: 400 }
      );
    }

    const trimmedPrompt = hasPrompt
      ? (prompt as string).trim()
      : (hasImage ? "Describe or analyze this image." : "");

    // Prepare multimodal input for Gemini if an image is attached
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let input: any = trimmedPrompt;

    if (hasImage) {
      // Strip base64 prefix if present (e.g. "data:image/png;base64,...")
      const base64Data = image.includes(",") ? image.split(",")[1] : image;
      input = [
        {
          type: "text",
          text: trimmedPrompt || "Describe or analyze this image.",
        },
        {
          type: "image",
          data: base64Data,
          mime_type: (mimeType as string) || "image/jpeg",
        },
      ];
    }

    let reply = "";
    let actualModel = model || "gemini-3.8-flash";

    // Generate AI response with Gemini
    try {
      const response = await ai.interactions.create({
        model: actualModel,
        input,
      });

      reply =
        response.output_text ||
        "I'm sorry, no text was returned by the model.";
    } catch (aiError: unknown) {
      console.error("Gemini Interaction Error with model", actualModel, aiError);
      const isRateOrModelError =
        (aiError as Error)?.message?.includes("429") ||
        (aiError as Error)?.message?.includes("404") ||
        (aiError as Error)?.message?.includes("limit: 0");

      if (isRateOrModelError && actualModel !== "gemini-3.8-flash") {
        try {
          const fallbackModel = "gemini-3.8-flash";
          const fallbackRes = await ai.interactions.create({
            model: fallbackModel,
            input,
          });
          reply =
            fallbackRes.output_text ||
            "I'm sorry, no text was returned by the model.";
          actualModel = fallbackModel;
        } catch (fallbackErr) {
          const errMsg =
            (fallbackErr as Error)?.message ||
            (aiError as Error)?.message ||
            "Service unavailable";
          reply = `I processed your request, but Gemini API encountered an issue: ${errMsg}`;
        }
      } else {
        const errMsg = (aiError as Error)?.message || "Service unavailable";
        reply = `I processed your request, but Gemini API encountered an issue: ${errMsg}`;
      }
    }

    // Format full data URL for persisting and previewing
    const imagePreviewUrl = hasImage
      ? (image.startsWith("data:")
          ? image
          : `data:${mimeType || "image/jpeg"};base64,${image}`)
      : undefined;

    // If a userId is provided, persist the chat in MongoDB linked to user_id
    if (userId && mongoose.Types.ObjectId.isValid(userId)) {
      try {
        await connectDB();

        const userMessage: {
          role: string;
          content: string;
          imageUrl?: string;
          timestamp: Date;
        } = {
          role: "user",
          content: trimmedPrompt,
          timestamp: new Date(),
        };

        if (imagePreviewUrl) {
          userMessage.imageUrl = imagePreviewUrl;
        }

        const aiMessage = {
          role: "AI",
          content: reply,
          modelName: actualModel,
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
              model: actualModel,
              chatId: existingChat._id.toString(),
              title: existingChat.title,
            });
          }
        }

        // Creating a new conversation for this user
        const chatTitle =
          trimmedPrompt.length > 35
            ? trimmedPrompt.slice(0, 35).trim() + "..."
            : (trimmedPrompt || "Image Analysis");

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
          model: actualModel,
          chatId: newChat._id.toString(),
          title: newChat.title,
        });
      } catch (dbError) {
        console.error("Database save error in /api/response:", dbError);
        const fallbackChatId = chatId || `chat_${Date.now()}`;
        const fallbackTitle =
          trimmedPrompt.length > 35
            ? trimmedPrompt.slice(0, 35).trim() + "..."
            : (trimmedPrompt || "Image Analysis");

        return NextResponse.json({
          reply,
          model: actualModel,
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
        : (trimmedPrompt || "Image Analysis");

    return NextResponse.json({
      reply,
      model: actualModel,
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
