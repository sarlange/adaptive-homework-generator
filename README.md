# Adaptive Homework Generator

An AI-assisted tutoring tool built with Next.js, TypeScript, and the Gemini API that converts a tutor's diagnostic observations into scaffolded, personalized practice worksheets with a required human review stage before assignment.

## The Problem
Creating individualized homework after a 1-on-1 tutoring session takes significant manual prep time, while generic worksheet banks rarely isolate a student's exact misconception. This system translates brief tutor observations into targeted, progressively scaffolded practice sets without removing the tutor from the quality-control loop.

## How It Works
```text
Tutor diagnostic observations (subject, topic, difficulty, error pattern)
  -> Request validation & structured prompt builder
  -> Gemini API (JSON response mode + automatic retry & schema validation)
  -> Scaffolded worksheet + answer key
  -> Tutor review & inline edit stage (edit/remove questions, toggle key, print/PDF)
```

## Example Workflow
**Diagnostic Observation (fictional student):**
> Student correctly solves one-step equations but distributes negative signs incorrectly across parentheses (e.g., turns `-2(x - 3)` into `-2x - 6`).

**Generated Scaffold Progression:**
1. Isolated distributive property with positive and negative terms
2. Negative coefficients outside parentheses
3. Full multi-step linear equations combining distribution and like terms
4. Mixed diagnostic check problem

## Key Features
* **Structured Gemini Pipeline:** Enforces strict JSON output matching a validated TypeScript schema, with automatic retry handling for malformed responses.
* **Human-in-the-Loop Review:** Tutors can edit prompts, hints, and answers inline, remove questions, and toggle the answer key before printing or exporting to PDF.
* **Privacy by Design:** Prompts explicitly prohibit student PII, and local generation history stores anonymized worksheet IDs only.
* **Unit-Tested Validation:** Deterministic Vitest suite covering input sanitization, schema parsing, and error handling.

## Tech Stack
* **Framework:** Next.js (App Router), React, TypeScript, Tailwind CSS
* **AI Integration:** Google Gemini API (`@google/genai`)
* **Testing:** Vitest

## How to Run Locally
```bash
git clone https://github.com/sarlange/adaptive-homework-generator.git
cd adaptive-homework-generator
npm install
cp .env.example .env.local
# Add your GEMINI_API_KEY to .env.local
npm run dev
```

Run the validation test suite:
```bash
npm test
```
