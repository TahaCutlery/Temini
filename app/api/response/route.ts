import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

const api_key = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: api_key });

if (!api_key)
{
    console.log("no api key");
}

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();

    const response = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        input: prompt,
    });

    return NextResponse.json({ reply: response.output_text });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: (err as Error).message },
      { status: 500 }
    );
  }
}