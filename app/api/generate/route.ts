import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import {
  buildDiagnosticPrompt,
  parseAndValidateWorksheet,
  validateRequest,
} from "@/lib/worksheet-schema";

const MAX_RETRIES = 2;

export async function POST(request: Request) {
  let reqData;
  try {
    const body = await request.json();
    reqData = validateRequest(body);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid request payload." },
      { status: 400 }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Server is missing GEMINI_API_KEY. Add it to .env.local and restart." },
      { status: 500 }
    );
  }

  const ai = new GoogleGenAI({ apiKey });
  const prompt = buildDiagnosticPrompt(reqData);

  let lastError = "Unknown generation error.";
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.4,
        },
      });
      const rawText = response.text ?? "";
      const worksheet = parseAndValidateWorksheet(rawText, reqData.questionCount);
      return NextResponse.json({
        worksheet,
        meta: {
          attempts: attempt + 1,
          generatedAt: new Date().toISOString(),
        },
      });
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
    }
  }

  return NextResponse.json(
    { error: `Failed to generate a valid worksheet after ${MAX_RETRIES + 1} attempts: ${lastError}` },
    { status: 502 }
  );
}
