import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import connectDB from "@/lib/mongodb";
import User from "@/models/user.model";
import Chat from "@/models/chats.model";
import mongoose from "mongoose";
import bcrypt from "bcrypt";

// GET /api/user/[id] - Fetch user profile
export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "Invalid user ID." },
        { status: 400 }
      );
    }

    // Security Authorization Check: Verify caller session matches target user
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("user_session")?.value;
    let sessionUser: { id?: string; role?: string } | null = null;
    if (sessionCookie) {
      try {
        sessionUser = JSON.parse(decodeURIComponent(sessionCookie));
      } catch {
        sessionUser = null;
      }
    }

    if (!sessionUser?.id) {
      return NextResponse.json(
        { error: "Authentication required. Please sign in." },
        { status: 401 }
      );
    }

    if (sessionUser.id !== id && sessionUser.role !== "admin") {
      return NextResponse.json(
        { error: "Access denied. You can only view your own profile." },
        { status: 403 }
      );
    }

    await connectDB();

    const user = await User.findById(id).select("-password");
    if (!user) {
      return NextResponse.json(
        { error: "User not found." },
        { status: 404 }
      );
    }

    // Get count of conversations for this user
    const chatCount = await Chat.countDocuments({ user_id: id });

    return NextResponse.json(
      {
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          chatCount,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/user/[id] Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch user profile." },
      { status: 500 }
    );
  }
}

// PUT /api/user/[id] - Update user profile
export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "Invalid user ID." },
        { status: 400 }
      );
    }

    // Security Authorization Check: Verify caller session matches target user
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("user_session")?.value;
    let sessionUser: { id?: string; role?: string } | null = null;
    if (sessionCookie) {
      try {
        sessionUser = JSON.parse(decodeURIComponent(sessionCookie));
      } catch {
        sessionUser = null;
      }
    }

    if (!sessionUser?.id) {
      return NextResponse.json(
        { error: "Authentication required. Please sign in." },
        { status: 401 }
      );
    }

    if (sessionUser.id !== id && sessionUser.role !== "admin") {
      return NextResponse.json(
        { error: "Access denied. You can only update your own profile." },
        { status: 403 }
      );
    }

    const { name, email, currentPassword, newPassword } = await req.json();

    if (!name || typeof name !== "string" || !name.trim()) {
      return NextResponse.json(
        { error: "Name is required." },
        { status: 400 }
      );
    }

    if (!email || typeof email !== "string" || !email.trim()) {
      return NextResponse.json(
        { error: "Email is required." },
        { status: 400 }
      );
    }

    await connectDB();

    const user = await User.findById(id);
    if (!user) {
      return NextResponse.json(
        { error: "User not found." },
        { status: 404 }
      );
    }

    // Check if new email is already taken by another user
    const normalizedEmail = email.toLowerCase().trim();
    if (normalizedEmail !== user.email.toLowerCase()) {
      const emailConflict = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: id },
      });
      if (emailConflict) {
        return NextResponse.json(
          { error: "Email is already in use by another account." },
          { status: 409 }
        );
      }
      user.email = normalizedEmail;
    }

    user.name = name.trim();

    // If updating password
    if (newPassword) {
      if (!currentPassword) {
        return NextResponse.json(
          { error: "Please enter your current password to set a new password." },
          { status: 400 }
        );
      }

      let isCurrentMatch = false;
      try {
        isCurrentMatch = await bcrypt.compare(currentPassword, user.password);
      } catch {
        isCurrentMatch = false;
      }

      // Fallback for legacy plain-text password
      if (!isCurrentMatch && user.password === currentPassword) {
        isCurrentMatch = true;
      }

      if (!isCurrentMatch) {
        return NextResponse.json(
          { error: "Current password is incorrect." },
          { status: 400 }
        );
      }

      if (typeof newPassword !== "string" || newPassword.length < 6) {
        return NextResponse.json(
          { error: "New password must be at least 6 characters long." },
          { status: 400 }
        );
      }

      user.password = newPassword;
    }

    await user.save();

    const safeUser = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    };

    const response = NextResponse.json(
      {
        message: "Profile updated successfully!",
        user: safeUser,
      },
      { status: 200 }
    );

    // Keep session cookie updated
    response.cookies.set("user_session", JSON.stringify(safeUser), {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("PUT /api/user/[id] Error:", error);
    return NextResponse.json(
      { error: "Failed to update profile. Please try again." },
      { status: 500 }
    );
  }
}
