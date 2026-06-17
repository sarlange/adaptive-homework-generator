"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";

export default function GeneratePage() {
  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [grade, setGrade] = useState("");
  const [difficulty, setDifficulty] = useState(3);
  const [assignment, setAssignment] = useState("");
  const [loading, setLoading] = useState(false);

  async function generateAssignment() {
    setLoading(true);
    setAssignment("");

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        body: JSON.stringify({
          subject,
          topic,
          grade,
          difficulty,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setAssignment(
          data.error ||
            "The AI model is temporarily unavailable. Please try again."
        );
        return;
      }

      setAssignment(data.assignment);
    } catch (error) {
      console.error(error);
      setAssignment(
        "Something went wrong while generating the assignment. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-950 text-gray-100 p-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold mb-2">Generate Assignment</h1>

        <p className="text-gray-400 mb-8">
          Create personalized practice based on subject, topic, grade level, and difficulty.
        </p>

        <div className="space-y-4 bg-gray-900 border border-gray-800 rounded-xl p-6">
          <input
            className="border border-gray-700 bg-gray-950 text-white rounded-lg p-3 w-full"
            placeholder="Subject (Algebra, Biology, SAT Math)"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />

          <input
            className="border border-gray-700 bg-gray-950 text-white rounded-lg p-3 w-full"
            placeholder="Topic (Quadratic Equations)"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          />

          <input
            className="border border-gray-700 bg-gray-950 text-white rounded-lg p-3 w-full"
            placeholder="Grade Level (9th Grade)"
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
          />

          <div>
            <label className="block mb-2 font-medium">
              Difficulty: {difficulty}
            </label>

            <input
              type="range"
              min="1"
              max="5"
              value={difficulty}
              onChange={(e) => setDifficulty(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <button
            onClick={generateAssignment}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white px-6 py-3 rounded-lg font-semibold transition"
          >
            {loading ? "Generating..." : "Generate Assignment"}
          </button>

          {loading && (
            <div className="mt-6 border border-blue-800 bg-blue-950 rounded-lg p-4 text-blue-100">
              Get your notebook ready. Your personalized assignment is being created.
            </div>
          )}
        </div>

        {assignment && (
          <div className="mt-8">
            <h2 className="text-2xl font-bold mb-4">Generated Assignment</h2>

            <div className="prose prose-invert max-w-none border border-gray-700 rounded-lg p-6 bg-gray-900 text-gray-100">
              <ReactMarkdown
                remarkPlugins={[remarkMath]}
                rehypePlugins={[rehypeKatex]}
              >
                {assignment}
              </ReactMarkdown>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}