"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { BrainCircuit, FileUp, LoaderCircle, ShieldCheck } from "lucide-react";
import { useExam } from "@/context/ExamContext";

export default function HomePage() {
  const router = useRouter();
  const { setExamData, resetExam } = useExam();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [durationMinutes, setDurationMinutes] = useState("180");
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const selectedFileLabel = useMemo(
    () => selectedFile?.name || "No PDF selected yet",
    [selectedFile]
  );

  const handleFileSelection = (file: File | null) => {
    if (!file) {
      return;
    }

    if (file.type !== "application/pdf") {
      setError("Please upload a valid PDF file.");
      return;
    }

    setError("");
    setSelectedFile(file);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedFile) {
      setError("Please choose a PDF before starting the exam.");
      return;
    }

    const parsedDuration = Number(durationMinutes);

    if (!Number.isFinite(parsedDuration) || parsedDuration <= 0) {
      setError("Please enter a valid exam duration in minutes.");
      return;
    }

    try {
      setIsLoading(true);
      setError("");
      resetExam();

      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch("/api/parse", {
        method: "POST",
        body: formData
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "Failed to parse the PDF.");
      }

      setExamData(payload.questions, parsedDuration);
      router.push("/exam");
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="relative overflow-hidden">
      <section className="mx-auto flex min-h-screen w-full max-w-7xl flex-col justify-center px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-[2rem] border border-white/60 bg-white/80 p-8 shadow-soft backdrop-blur md:p-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-medium text-brand">
              <BrainCircuit className="h-4 w-4" />
              AI-powered PYQ exam simulator
            </div>

            <h1 className="mt-6 max-w-3xl text-4xl font-bold tracking-tight text-ink md:text-5xl">
              Convert a PYQ PDF into a timed, exam-like test experience.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 md:text-lg">
              Upload a previous year paper, let Gemini extract the questions and answer key, then
              attempt it in a clean, local test interface with timer, palette, and analysis.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-6">
              <label
                className={[
                  "group flex min-h-64 cursor-pointer flex-col items-center justify-center rounded-[1.75rem] border-2 border-dashed px-6 py-10 text-center transition-all duration-200",
                  isDragging
                    ? "border-brand bg-sky-50"
                    : "border-sky-200 bg-gradient-to-br from-white to-sky-50 hover:border-brand hover:bg-sky-50"
                ].join(" ")}
                onDragOver={(event) => {
                  event.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(event) => {
                  event.preventDefault();
                  setIsDragging(false);
                  handleFileSelection(event.dataTransfer.files?.[0] || null);
                }}
              >
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={(event) => handleFileSelection(event.target.files?.[0] || null)}
                />
                <div className="rounded-full bg-brand/10 p-4 text-brand transition-transform group-hover:scale-105">
                  <FileUp className="h-8 w-8" />
                </div>
                <p className="mt-4 text-lg font-semibold text-ink">Drop your PYQ PDF here</p>
                <p className="mt-2 text-sm text-slate-500">or click to browse from your device</p>
                <p className="mt-6 rounded-full bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700">
                  {selectedFileLabel}
                </p>
              </label>

              <div className="grid gap-4 md:grid-cols-[1fr_auto]">
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-700">
                    Exam Duration (Minutes)
                  </span>
                  <input
                    type="number"
                    min={1}
                    value={durationMinutes}
                    onChange={(event) => setDurationMinutes(event.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base text-ink outline-none ring-0 transition focus:border-brand"
                    placeholder="180"
                  />
                </label>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="mt-6 inline-flex h-[52px] items-center justify-center gap-2 rounded-2xl bg-ink px-6 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70 md:mt-7"
                >
                  {isLoading ? (
                    <>
                      <LoaderCircle className="h-4 w-4 animate-spin" />
                      AI is analyzing the PDF...
                    </>
                  ) : (
                    "Start Exam"
                  )}
                </button>
              </div>

              {error ? (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {error}
                </div>
              ) : null}
            </form>
          </div>

          <div className="space-y-5">
            <div className="rounded-[2rem] border border-white/60 bg-white/80 p-8 shadow-soft backdrop-blur">
              <div className="flex items-start gap-4">
                <div className="rounded-2xl bg-emerald-100 p-3 text-success">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-ink">Built for realistic practice</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Subject tabs, timed progression, answer palette, negative marking, and a full
                    review dashboard after submission.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-[2rem] border border-white/60 bg-ink p-8 text-white shadow-soft">
              <p className="text-sm uppercase tracking-[0.25em] text-sky-200">What this app does</p>
              <ul className="mt-6 space-y-4 text-sm leading-6 text-slate-200">
                <li>Uploads the PDF to Gemini using Google&apos;s File API.</li>
                <li>Extracts MCQs, subject sections, options, and answer keys.</li>
                <li>Creates an exam session with auto-submit when time ends.</li>
                <li>Calculates `+4 / -1 / 0` scoring and a detailed review summary.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
