import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Chat from "@/models/chats.model";
import User from "@/models/user.model";
import mongoose from "mongoose";

// GET /api/chats?userId=... [&chatId=...]
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    const chatId = searchParams.get("chatId");

    if (!userId) {
      return NextResponse.json(
        { error: "User ID is required." },
        { status: 400 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return NextResponse.json(
        { error: "Invalid user ID format." },
        { status: 400 }
      );
    }

    await connectDB();

    // Fetch a single specific chat with all messages
    if (chatId) {
      if (!mongoose.Types.ObjectId.isValid(chatId)) {
        return NextResponse.json(
          { error: "Invalid chat ID format." },
          { status: 400 }
        );
      }

      const chat = await Chat.findOne({ _id: chatId, user_id: userId });
      if (!chat) {
        return NextResponse.json(
          { error: "Chat not found." },
          { status: 404 }
        );
      }

      return NextResponse.json({ chat }, { status: 200 });
    }

    // Fetch list of chats for the user (ordered newest first)
    const chats = await Chat.find({ user_id: userId })
      .sort({ timestamp: -1 })
      .select("_id title timestamp");

    return NextResponse.json({ chats }, { status: 200 });
  } catch (error) {
    console.error("GET /api/chats Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch chats from database." },
      { status: 500 }
    );
  }
}

// POST /api/chats - create or update a chat with user id
export async function POST(req: Request) {
  try {
    const { userId, title, messages, chatId } = await req.json();

    if (!userId) {
      return NextResponse.json(
        { error: "User ID is required." },
        { status: 400 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return NextResponse.json(
        { error: "Invalid user ID format." },
        { status: 400 }
      );
    }

    await connectDB();

    // If updating an existing chat
    if (chatId && mongoose.Types.ObjectId.isValid(chatId)) {
      const updateData: {
        timestamp: Date;
        messages?: unknown[];
        title?: string;
      } = { timestamp: new Date() };

      if (Array.isArray(messages)) {
        updateData.messages = messages;
      }
      if (title && typeof title === "string") {
        updateData.title = title;
      }

      const updatedChat = await Chat.findOneAndUpdate(
        { _id: chatId, user_id: userId },
        { $set: updateData },
        { new: true }
      );

      if (!updatedChat) {
        return NextResponse.json(
          { error: "Chat not found or access denied." },
          { status: 404 }
        );
      }

      return NextResponse.json({ chat: updatedChat }, { status: 200 });
    }

    // Creating a brand-new chat
    const chatTitle =
      typeof title === "string" && title.trim()
        ? title.trim()
        : "New Conversation";

    const newChat = await Chat.create({
      user_id: userId,
      title: chatTitle,
      messages: Array.isArray(messages) ? messages : [],
      timestamp: new Date(),
    });

    // Link chat to User document
    await User.findByIdAndUpdate(userId, {
      $addToSet: { chats: newChat._id },
    });

    return NextResponse.json({ chat: newChat }, { status: 201 });
  } catch (error) {
    console.error("POST /api/chats Error:", error);
    return NextResponse.json(
      { error: "Failed to save chat to database." },
      { status: 500 }
    );
  }
}

// DELETE /api/chats?chatId=...&userId=...
export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    const chatId = searchParams.get("chatId");

    if (!userId || !chatId) {
      return NextResponse.json(
        { error: "Both userId and chatId are required." },
        { status: 400 }
      );
    }

    if (
      !mongoose.Types.ObjectId.isValid(userId) ||
      !mongoose.Types.ObjectId.isValid(chatId)
    ) {
      return NextResponse.json(
        { error: "Invalid ID format." },
        { status: 400 }
      );
    }

    await connectDB();

    const deleteResult = await Chat.deleteOne({ _id: chatId, user_id: userId });

    if (deleteResult.deletedCount === 0) {
      return NextResponse.json(
        { error: "Chat not found or already deleted." },
        { status: 404 }
      );
    }

    // Remove reference from User document
    await User.findByIdAndUpdate(userId, {
      $pull: { chats: chatId },
    });

    return NextResponse.json(
      { message: "Chat deleted successfully." },
      { status: 200 }
    );
  } catch (error) {
    console.error("DELETE /api/chats Error:", error);
    return NextResponse.json(
      { error: "Failed to delete chat from database." },
      { status: 500 }
    );
  }
}
