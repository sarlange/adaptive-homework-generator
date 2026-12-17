export type Difficulty = "foundational" | "standard" | "challenge";

export interface WorksheetRequest {
  subject: string;
  topic: string;
  difficulty: Difficulty;
  questionCount: number;
  diagnosticNotes: string;
}

export interface WorksheetQuestion {
  id: string;
  skillFocus: string;
  prompt: string;
  hint: string;
  answer: string;
  explanation: string;
}

export interface GeneratedWorksheet {
  title: string;
  identifiedGaps: string[];
  scaffoldOrder: string[];
  questions: WorksheetQuestion[];
}

export function validateRequest(body: unknown): WorksheetRequest {
  if (!body || typeof body !== "object") {
    throw new Error("Request body must be a JSON object.");
  }
  const data = body as Record<string, unknown>;
  const subject = String(data.subject ?? "").trim();
  const topic = String(data.topic ?? "").trim();
  const diagnosticNotes = String(data.diagnosticNotes ?? "").trim();
  const difficulty = data.difficulty as Difficulty;
  const questionCount = Number(data.questionCount ?? 4);

  if (!subject || !topic) {
    throw new Error("Both subject and topic are required.");
  }
  if (diagnosticNotes.length < 10) {
    throw new Error("Diagnostic notes must be at least 10 characters.");
  }
  if (!["foundational", "standard", "challenge"].includes(difficulty)) {
    throw new Error("Difficulty must be foundational, standard, or challenge.");
  }
  if (!Number.isInteger(questionCount) || questionCount < 1 || questionCount > 10) {
    throw new Error("Question count must be an integer between 1 and 10.");
  }

  return { subject, topic, difficulty, questionCount, diagnosticNotes };
}

export function buildDiagnosticPrompt(req: WorksheetRequest): string {
  return [
    "You are an expert curriculum designer assisting a private tutor.",
    "Convert the tutor's diagnostic observation into a scaffolded practice worksheet.",
    "Return ONLY valid JSON matching this exact shape:",
    `{
  "title": "string",
  "identifiedGaps": ["string"],
  "scaffoldOrder": ["string"],
  "questions": [
    {
      "id": "q1",
      "skillFocus": "string",
      "prompt": "string",
      "hint": "string",
      "answer": "string",
      "explanation": "string"
    }
  ]
}`,
    "",
    `Subject: ${req.subject}`,
    `Topic: ${req.topic}`,
    `Difficulty: ${req.difficulty}`,
    `Number of Questions: ${req.questionCount}`,
    `Tutor Diagnostic Notes: ${req.diagnosticNotes}`,
    "",
    "Rules:",
    "- Order questions progressively from the root misconception to mixed application.",
    "- Keep answers concise and mathematically/factually verified.",
    "- Never include student names or personally identifiable information.",
  ].join("\n");
}

export function parseAndValidateWorksheet(
  rawText: string,
  expectedCount: number
): GeneratedWorksheet {
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/, "");

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error("Model output was not valid JSON.");
  }

  if (!parsed || typeof parsed !== "object") {
    throw new Error("Parsed worksheet must be an object.");
  }
  const obj = parsed as Record<string, unknown>;
  if (typeof obj.title !== "string" || !obj.title.trim()) {
    throw new Error("Worksheet is missing a valid title.");
  }
  if (!Array.isArray(obj.identifiedGaps) || obj.identifiedGaps.length === 0) {
    throw new Error("Worksheet must include at least one identified gap.");
  }
  if (!Array.isArray(obj.scaffoldOrder) || obj.scaffoldOrder.length === 0) {
    throw new Error("Worksheet must include a scaffold order.");
  }
  if (!Array.isArray(obj.questions) || obj.questions.length !== expectedCount) {
    throw new Error(
      `Expected ${expectedCount} questions, received ${
        Array.isArray(obj.questions) ? obj.questions.length : 0
      }.`
    );
  }

  const questions: WorksheetQuestion[] = obj.questions.map((q, idx) => {
    if (!q || typeof q !== "object") {
      throw new Error(`Question ${idx + 1} is invalid.`);
    }
    const item = q as Record<string, unknown>;
    const requiredFields = [
      "skillFocus",
      "prompt",
      "hint",
      "answer",
      "explanation",
    ] as const;

    for (const field of requiredFields) {
      if (typeof item[field] !== "string" || !item[field].trim()) {
        throw new Error(`Question ${idx + 1} is missing field "${field}".`);
      }
    }
    return {
      id: typeof item.id === "string" && item.id.trim() ? item.id.trim() : `q${idx + 1}`,
      skillFocus: (item.skillFocus as string).trim(),
      prompt: (item.prompt as string).trim(),
      hint: (item.hint as string).trim(),
      answer: (item.answer as string).trim(),
      explanation: (item.explanation as string).trim(),
    };
  });

  return {
    title: obj.title.trim(),
    identifiedGaps: obj.identifiedGaps.map((g) => String(g).trim()).filter(Boolean),
    scaffoldOrder: obj.scaffoldOrder.map((s) => String(s).trim()).filter(Boolean),
    questions,
  };
}
