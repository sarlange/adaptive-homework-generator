import { describe, expect, it } from "vitest";
import {
  buildDiagnosticPrompt,
  parseAndValidateWorksheet,
  validateRequest,
} from "./worksheet-schema";

describe("validateRequest", () => {
  it("accepts a valid diagnostic payload", () => {
    const req = validateRequest({
      subject: "Algebra 1",
      topic: "Linear Equations",
      difficulty: "standard",
      questionCount: 4,
      diagnosticNotes: "Student distributes negative signs incorrectly.",
    });
    expect(req.questionCount).toBe(4);
  });

  it("rejects short diagnostic notes and out-of-range counts", () => {
    expect(() =>
      validateRequest({
        subject: "Math",
        topic: "Fractions",
        difficulty: "standard",
        questionCount: 4,
        diagnosticNotes: "short",
      })
    ).toThrow(/at least 10 characters/i);

    expect(() =>
      validateRequest({
        subject: "Math",
        topic: "Fractions",
        difficulty: "standard",
        questionCount: 25,
        diagnosticNotes: "Student struggles with unlike denominators.",
      })
    ).toThrow(/between 1 and 10/i);
  });
});

describe("parseAndValidateWorksheet", () => {
  it("parses valid JSON wrapped in markdown fences", () => {
    const fenced = `\`\`\`json
{
  "title": "Distributing Negatives Practice",
  "identifiedGaps": ["Negative distribution across parentheses"],
  "scaffoldOrder": ["Distributive property", "Multi-step equations"],
  "questions": [
    {
      "id": "q1",
      "skillFocus": "Distributive property",
      "prompt": "Simplify -2(x - 3).",
      "hint": "Multiply -2 by both x and -3.",
      "answer": "-2x + 6",
      "explanation": "A negative times a negative is positive."
    }
  ]
}
\`\`\``;
    const result = parseAndValidateWorksheet(fenced, 1);
    expect(result.questions[0].answer).toBe("-2x + 6");
  });

  it("rejects malformed JSON and mismatched question counts", () => {
    expect(() => parseAndValidateWorksheet("not json", 2)).toThrow(/valid JSON/i);
    expect(() =>
      parseAndValidateWorksheet(
        JSON.stringify({
          title: "Test",
          identifiedGaps: ["Gap"],
          scaffoldOrder: ["Step 1"],
          questions: [],
        }),
        2
      )
    ).toThrow(/Expected 2 questions/i);
  });
});

describe("buildDiagnosticPrompt", () => {
  it("embeds diagnostic notes and explicit no-PII instruction", () => {
    const prompt = buildDiagnosticPrompt({
      subject: "Algebra 1",
      topic: "Equations",
      difficulty: "foundational",
      questionCount: 3,
      diagnosticNotes: "Drops negative signs during distribution.",
    });
    expect(prompt).toContain("Drops negative signs during distribution.");
    expect(prompt).toContain("Never include student names");
  });
});
