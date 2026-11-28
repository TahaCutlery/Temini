import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import User from "@/models/user.model";
import bcrypt from "bcrypt";

export async function POST(req: Request) {
  try {
    const { email, password, rememberMe } = await req.json();

    // Basic Validation
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    if (typeof email !== "string" || typeof password !== "string") {
      return NextResponse.json(
        { error: "Invalid email or password format." },
        { status: 400 }
      );
    }

    // Connect to database
    await connectDB();

    // Query user by email
    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    // Check password match with bcrypt, supporting legacy accounts and auto-upgrading them
    let isMatch = false;
    try {
      isMatch = await bcrypt.compare(password, user.password);
    } catch {
      isMatch = false;
    }

    // Seamless migration for legacy accounts created with plain-text passwords
    if (!isMatch && user.password === password) {
      isMatch = true;
      user.password = password; // triggers pre('save') bcrypt hash
      await user.save();
    }

    if (!isMatch) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    // Prepare response data
    const safeUser = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    };

    const response = NextResponse.json(
      {
        message: "Signed in successfully!",
        user: safeUser,
      },
      { status: 200 }
    );

    // Set cookie for session persistence (30 days if rememberMe, otherwise 7 days)
    const maxAge = rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 24 * 7;
    response.cookies.set("user_session", JSON.stringify(safeUser), {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge,
    });

    return response;
  } catch (error) {
    console.error("Login API Error:", error);
    return NextResponse.json(
      { error: "Failed to authenticate. Please try again later." },
      { status: 500 }
    );
  }
}
