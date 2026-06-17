import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export async function POST(req: Request) {
  try {
    const { subject, topic, grade, difficulty } = await req.json();

    const prompt = `
You are an expert private tutor creating real homework.

Create a complete homework assignment for a ${grade} student.

Subject: ${subject}
Topic: ${topic}
Difficulty: ${difficulty}/5

Requirements:
- Create 10 original practice problems.
- Include worked solutions.
- Include answer key.
- Include common mistakes.
- Include tutor notes.
- Make the assignment realistic and usable.
- Use Markdown and LaTeX when needed.

Format:
# Homework Assignment
## Student Practice
## Step-by-Step Solutions
## Answer Key
## Common Mistakes
## Tutor Notes
`;

    const response = await ai.models.generateContent({
      model: "gemini-1.5-flash-8b",
      contents: prompt,
    });

    return Response.json({
      assignment: response.text,
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      {
        error:
          "The AI model is temporarily busy. Please wait a moment and try again.",
      },
      { status: 500 }
    );
  }
}