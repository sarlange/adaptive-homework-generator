"use client";

import { useEffect, useState } from "react";
import type {
  Difficulty,
  GeneratedWorksheet,
  WorksheetQuestion,
} from "@/lib/worksheet-schema";

interface HistoryEntry {
  id: string;
  createdAt: string;
  subject: string;
  topic: string;
  difficulty: Difficulty;
  worksheet: GeneratedWorksheet;
}

const HISTORY_KEY = "ahg_anonymized_history_v1";

export default function HomePage() {
  const [subject, setSubject] = useState("Algebra 1");
  const [topic, setTopic] = useState("Multi-Step Linear Equations");
  const [difficulty, setDifficulty] = useState<Difficulty>("standard");
  const [questionCount, setQuestionCount] = useState(4);
  const [diagnosticNotes, setDiagnosticNotes] = useState("");
  const [worksheet, setWorksheet] = useState<GeneratedWorksheet | null>(null);
  const [showAnswerKey, setShowAnswerKey] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(HISTORY_KEY);
      if (saved) setHistory(JSON.parse(saved));
    } catch {
      // Ignore storage read errors
    }
  }, []);

  function loadSampleCase() {
    setSubject("Algebra 1");
    setTopic("Multi-Step Linear Equations");
    setDifficulty("standard");
    setQuestionCount(4);
    setDiagnosticNotes(
      "Student correctly solves one-step equations but distributes negative signs incorrectly across parentheses (e.g., turns -2(x - 3) into -2x - 6)."
    );
  }

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject,
          topic,
          difficulty,
          questionCount,
          diagnosticNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate worksheet.");
      }
      setWorksheet(data.worksheet);
      setIsEditing(false);

      const newEntry: HistoryEntry = {
        id: `WS-${Date.now().toString(36).toUpperCase()}`,
        createdAt: new Date().toLocaleDateString(),
        subject,
        topic,
        difficulty,
        worksheet: data.worksheet,
      };
      const updatedHistory = [newEntry, ...history].slice(0, 8);
      setHistory(updatedHistory);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  function updateQuestion(index: number, field: keyof WorksheetQuestion, value: string) {
    if (!worksheet) return;
    const updated = [...worksheet.questions];
    updated[index] = { ...updated[index], [field]: value };
    setWorksheet({ ...worksheet, questions: updated });
  }

  function removeQuestion(index: number) {
    if (!worksheet) return;
    setWorksheet({
      ...worksheet,
      questions: worksheet.questions.filter((_, i) => i !== index),
    });
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-10 text-slate-900">
      <header className="mb-8 border-b pb-5 print:hidden">
        <h1 className="text-3xl font-bold tracking-tight">Adaptive Homework Generator</h1>
        <p className="mt-1 text-slate-600">
          Convert tutor diagnostic notes into scaffolded, human-reviewed practice worksheets.
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Column: Diagnostic Input + Anonymized History */}
        <section className="space-y-6 lg:col-span-5 print:hidden">
          <form onSubmit={handleGenerate} className="space-y-4 rounded-xl border bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Diagnostic Input</h2>
              <button
                type="button"
                onClick={loadSampleCase}
                className="text-xs font-medium text-blue-600 hover:underline"
              >
                Load sample case
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm">
                <span className="font-medium">Subject</span>
                <input
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="mt-1 w-full rounded-md border px-3 py-1.5"
                  required
                />
              </label>
              <label className="block text-sm">
                <span className="font-medium">Topic</span>
                <input
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="mt-1 w-full rounded-md border px-3 py-1.5"
                  required
                />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm">
                <span className="font-medium">Difficulty</span>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                  className="mt-1 w-full rounded-md border px-3 py-1.5"
                >
                  <option value="foundational">Foundational</option>
                  <option value="standard">Standard</option>
                  <option value="challenge">Challenge</option>
                </select>
              </label>
              <label className="block text-sm">
                <span className="font-medium">Questions (1–10)</span>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border px-3 py-1.5"
                />
              </label>
            </div>
            <label className="block text-sm">
              <span className="font-medium">Tutor Diagnostic Notes (no student names)</span>
              <textarea
                rows={4}
                value={diagnosticNotes}
                onChange={(e) => setDiagnosticNotes(e.target.value)}
                placeholder="Describe specific strengths, recurring errors, or concepts to target..."
                className="mt-1 w-full rounded-md border px-3 py-2"
                required
              />
            </label>
            {error && (
              <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {loading ? "Generating Worksheet..." : "Generate Worksheet"}
            </button>
          </form>

          {history.length > 0 && (
            <div className="rounded-xl border bg-white p-5 shadow-sm">
              <h3 className="mb-3 text-sm font-semibold">Anonymized Recent History</h3>
              <ul className="space-y-2 text-sm">
                {history.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => setWorksheet(item.worksheet)}
                      className="flex w-full items-center justify-between rounded-md border px-3 py-2 text-left hover:bg-slate-50"
                    >
                      <span>
                        <strong>{item.id}</strong> · {item.topic}
                      </span>
                      <span className="text-xs text-slate-500">{item.createdAt}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* Right Column: Tutor Review & Printable Worksheet */}
        <section className="lg:col-span-7">
          {!worksheet ? (
            <div className="rounded-xl border border-dashed p-10 text-center text-slate-500 print:hidden">
              Enter diagnostic notes (or click <strong>Load sample case</strong>) to generate a
              scaffolded worksheet for tutor review.
            </div>
          ) : (
            <div className="rounded-xl border bg-white p-6 shadow-sm print:border-none print:shadow-none">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b pb-4 print:hidden">
                <span className="text-xs font-semibold uppercase tracking-wide text-amber-700">
                  Tutor Review Stage
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditing((v) => !v)}
                    className="rounded-md border px-3 py-1 text-xs font-medium hover:bg-slate-50"
                  >
                    {isEditing ? "Done Editing" : "Edit Questions"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAnswerKey((v) => !v)}
                    className="rounded-md border px-3 py-1 text-xs font-medium hover:bg-slate-50"
                  >
                    {showAnswerKey ? "Hide Answer Key" : "Show Answer Key"}
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="rounded-md bg-slate-900 px-3 py-1 text-xs font-medium text-white hover:bg-slate-800"
                  >
                    Print / Save PDF
                  </button>
                </div>
              </div>

              <h2 className="text-2xl font-bold">{worksheet.title}</h2>
              <div className="mt-3 rounded-lg bg-slate-50 p-3 text-sm print:hidden">
                <p>
                  <strong>Targeted Gaps:</strong> {worksheet.identifiedGaps.join("; ")}
                </p>
                <p className="mt-1">
                  <strong>Scaffold Sequence:</strong> {worksheet.scaffoldOrder.join(" → ")}
                </p>
              </div>

              <ol className="mt-6 space-y-6">
                {worksheet.questions.map((q, idx) => (
                  <li key={q.id} className="rounded-lg border p-4">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="font-semibold uppercase">
                        Problem {idx + 1} · {q.skillFocus}
                      </span>
                      {isEditing && (
                        <button
                          type="button"
                          onClick={() => removeQuestion(idx)}
                          className="text-red-600 hover:underline"
                        >
                          Remove
                        </button>
                      )}
                    </div>

                    {isEditing ? (
                      <div className="mt-2 space-y-2 text-sm">
                        <textarea
                          value={q.prompt}
                          onChange={(e) => updateQuestion(idx, "prompt", e.target.value)}
                          className="w-full rounded border p-2"
                          rows={2}
                        />
                        <input
                          value={q.hint}
                          onChange={(e) => updateQuestion(idx, "hint", e.target.value)}
                          className="w-full rounded border p-2"
                          placeholder="Hint"
                        />
                        <input
                          value={q.answer}
                          onChange={(e) => updateQuestion(idx, "answer", e.target.value)}
                          className="w-full rounded border p-2"
                          placeholder="Answer"
                        />
                      </div>
                    ) : (
                      <>
                        <p className="mt-2 font-medium">{q.prompt}</p>
                        <p className="mt-1 text-sm text-slate-600">
                          <strong>Hint:</strong> {q.hint}
                        </p>
                        {showAnswerKey && (
                          <div className="mt-3 rounded bg-emerald-50 p-3 text-sm text-emerald-950">
                            <p>
                              <strong>Answer:</strong> {q.answer}
                            </p>
                            <p className="mt-1 text-emerald-900">{q.explanation}</p>
                          </div>
                        )}
                      </>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
