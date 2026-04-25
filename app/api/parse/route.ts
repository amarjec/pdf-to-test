export const maxDuration = 60;
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { GoogleGenerativeAI, SchemaType } from "@google/generative-ai";
import { GoogleAIFileManager } from "@google/generative-ai/server";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PROMPT =
  "You are an expert data extractor. Read this exam PDF. Find every multiple-choice question. Extract the question text, the 4 options, the subject/section it belongs to, and find the correct answer from the answer key at the end of the document. Return ONLY a raw, valid JSON array matching this exact schema: [{id: string, subject: string, questionText: string, options: string[], correctAnswer: string}]. Do not include markdown formatting or the word 'json'.";

function sanitizeGeminiJson(rawText: string) {
  const trimmed = rawText.trim();

  if (trimmed.startsWith("[")) {
    return trimmed;
  }

  const unwrapped = trimmed.replace(/^```(?:json)?/i, "").replace(/```$/i, "").trim();
  const firstBracket = unwrapped.indexOf("[");
  const lastBracket = unwrapped.lastIndexOf("]");

  if (firstBracket !== -1 && lastBracket !== -1 && lastBracket > firstBracket) {
    return unwrapped.slice(firstBracket, lastBracket + 1);
  }

  return unwrapped;
}

function normalizeOptionText(value: string) {
  return value
    .replace(/^[A-D][).:\-]\s*/i, "")
    .replace(/^Option\s+[A-D][).:\-]?\s*/i, "")
    .trim();
}

function resolveCorrectAnswer(correctAnswer: string, options: string[]) {
  const normalizedAnswer = normalizeOptionText(correctAnswer);
  const directMatch = options.find((option) => option === correctAnswer || option === normalizedAnswer);

  if (directMatch) {
    return directMatch;
  }

  const letterMatch = correctAnswer.trim().match(/\b([A-D])\b/i);
  if (letterMatch) {
    const optionIndex = letterMatch[1].toUpperCase().charCodeAt(0) - 65;
    if (options[optionIndex]) {
      return options[optionIndex];
    }
  }

  const normalizedMatch = options.find((option) => normalizeOptionText(option) === normalizedAnswer);
  if (normalizedMatch) {
    return normalizedMatch;
  }

  const partialMatch = options.find(
    (option) =>
      normalizedAnswer.includes(normalizeOptionText(option)) ||
      normalizeOptionText(option).includes(normalizedAnswer)
  );

  return partialMatch || "";
}

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "Missing GEMINI_API_KEY or GOOGLE_API_KEY in the environment." },
      { status: 500 }
    );
  }

  let tempFilePath = "";

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "A PDF file is required." }, { status: 400 });
    }

    if (file.type !== "application/pdf") {
      return NextResponse.json({ error: "Only PDF uploads are supported." }, { status: 400 });
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
    tempFilePath = path.join("/tmp", `${randomUUID()}-${safeName}`);
    await fs.writeFile(tempFilePath, bytes);

    const fileManager = new GoogleAIFileManager(apiKey);
    const uploaded = await fileManager.uploadFile(tempFilePath, {
      mimeType: "application/pdf",
      displayName: file.name
    });

    if (!uploaded.file?.uri) {
      throw new Error("Gemini file upload did not return a usable file URI.");
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      generationConfig: {
        temperature: 0,
        maxOutputTokens: 65536,
        responseMimeType: "application/json",
        responseSchema: {
          type: SchemaType.ARRAY,
          items: {
            type: SchemaType.OBJECT,
            properties: {
              id: { type: SchemaType.STRING },
              subject: { type: SchemaType.STRING },
              questionText: { type: SchemaType.STRING },
              options: {
                type: SchemaType.ARRAY,
                items: { type: SchemaType.STRING }
              },
              correctAnswer: { type: SchemaType.STRING }
            },
            required: ["id", "subject", "questionText", "options", "correctAnswer"]
          }
        }
      }
    });

    const result = await model.generateContent([
      {
        fileData: {
          fileUri: uploaded.file.uri,
          mimeType: uploaded.file.mimeType || "application/pdf"
        }
      },
      {
        text: PROMPT
      }
    ]);

    const responseText = result.response.text();
    const parsedPayload = JSON.parse(sanitizeGeminiJson(responseText));
    const parsed = Array.isArray(parsedPayload) ? parsedPayload : parsedPayload?.questions;

    if (!Array.isArray(parsed)) {
      throw new Error("Gemini response was not an array.");
    }

    const normalizedQuestions = parsed.map((item, index) => ({
      id: typeof item.id === "string" && item.id.trim() ? item.id.trim() : `q-${index + 1}`,
      subject:
        typeof item.subject === "string" && item.subject.trim() ? item.subject.trim() : "General",
      questionText:
        typeof item.questionText === "string" ? item.questionText.trim() : `Question ${index + 1}`,
      options: Array.isArray(item.options)
        ? item.options.map((option: unknown) => normalizeOptionText(String(option))).slice(0, 4)
        : [],
      correctAnswer: typeof item.correctAnswer === "string" ? item.correctAnswer.trim() : ""
    })).filter((question) => question.options.length === 4);

    const hydratedQuestions = normalizedQuestions.map((question) => ({
      ...question,
      correctAnswer: resolveCorrectAnswer(question.correctAnswer, question.options)
    }));

    const invalidQuestion = hydratedQuestions.find(
      (question) =>
        question.options.length !== 4 || !question.correctAnswer || !question.options.includes(question.correctAnswer)
    );

    if (invalidQuestion) {
      console.error("Invalid parsed question:", invalidQuestion);
      throw new Error("Gemini returned incomplete question data. Try a cleaner PDF or shorter paper.");
    }

    return NextResponse.json({ questions: hydratedQuestions });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to parse the PDF.";
    console.error("PDF parse route failed:", error);

    return NextResponse.json({ error: message }, { status: 500 });
  } finally {
    if (tempFilePath) {
      await fs.unlink(tempFilePath).catch(() => undefined);
    }
  }
}
