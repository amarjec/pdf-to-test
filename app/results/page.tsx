"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, CircleSlash2, RotateCcw, Target, Trophy, XCircle } from "lucide-react";
import { useExam } from "@/context/ExamContext";

export default function ResultsPage() {
  const router = useRouter();
  const { questions, score, isSubmitted, resetExam } = useExam();

  const metrics = useMemo(() => {
    const attempted = questions.filter((question) => question.userSelectedAnswer).length;
    const correct = questions.filter(
      (question) => question.userSelectedAnswer && question.userSelectedAnswer === question.correctAnswer
    ).length;
    const incorrect = questions.filter(
      (question) => question.userSelectedAnswer && question.userSelectedAnswer !== question.correctAnswer
    ).length;
    const accuracy = attempted ? (correct / attempted) * 100 : 0;

    return {
      attempted,
      correct,
      incorrect,
      unattempted: questions.length - attempted,
      accuracy
    };
  }, [questions]);

  useEffect(() => {
    if (!isSubmitted || !questions.length) {
      router.replace("/");
    }
  }, [isSubmitted, questions.length, router]);

  if (!isSubmitted || !questions.length) {
    return null;
  }

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <section className="rounded-[2rem] border border-white/60 bg-white/85 p-6 shadow-soft backdrop-blur sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-brand">
              Post-Exam Analysis
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Performance dashboard
            </h1>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 sm:text-base">
              Scoring logic used here is `+4` for every correct answer, `-1` for every incorrect
              answer, and `0` for every unattempted question.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              resetExam();
              router.push("/");
            }}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            <RotateCcw className="h-4 w-4" />
            Start New Exam
          </button>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-[1.5rem] border border-emerald-100 bg-emerald-50 p-5">
            <div className="flex items-center gap-3 text-success">
              <Trophy className="h-5 w-5" />
              <p className="text-sm font-semibold">Total Score</p>
            </div>
            <p className="mt-4 text-3xl font-bold text-ink">{score}</p>
          </div>

          <div className="rounded-[1.5rem] border border-sky-100 bg-sky-50 p-5">
            <div className="flex items-center gap-3 text-brand">
              <Target className="h-5 w-5" />
              <p className="text-sm font-semibold">Accuracy</p>
            </div>
            <p className="mt-4 text-3xl font-bold text-ink">{metrics.accuracy.toFixed(2)}%</p>
          </div>

          <div className="rounded-[1.5rem] border border-amber-100 bg-amber-50 p-5">
            <div className="flex items-center gap-3 text-amber-700">
              <CheckCircle2 className="h-5 w-5" />
              <p className="text-sm font-semibold">Attempted</p>
            </div>
            <p className="mt-4 text-3xl font-bold text-ink">{metrics.attempted}</p>
          </div>

          <div className="rounded-[1.5rem] border border-rose-100 bg-rose-50 p-5">
            <div className="flex items-center gap-3 text-danger">
              <XCircle className="h-5 w-5" />
              <p className="text-sm font-semibold">Incorrect</p>
            </div>
            <p className="mt-4 text-3xl font-bold text-ink">{metrics.incorrect}</p>
          </div>
        </div>

        <div className="mt-8 rounded-[1.75rem] border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="text-lg font-semibold text-ink">Detailed Question Review</h2>
            <p className="mt-1 text-sm text-slate-500">
              Scroll through every question to compare your response with the official answer.
            </p>
          </div>

          <div className="max-h-[70vh] space-y-5 overflow-y-auto px-5 py-5">
            {questions.map((question, index) => {
              const isCorrect = question.userSelectedAnswer === question.correctAnswer;

              return (
                <article
                  key={question.id}
                  className="rounded-[1.5rem] border border-slate-200 bg-slate-50/60 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-brand">{question.subject}</p>
                      <h3 className="mt-1 text-lg font-semibold text-ink">
                        Question {index + 1}
                      </h3>
                    </div>
                    {question.userSelectedAnswer ? (
                      <span
                        className={[
                          "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold",
                          isCorrect
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-rose-100 text-rose-700"
                        ].join(" ")}
                      >
                        {isCorrect ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                        {isCorrect ? "Correct" : "Incorrect"}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-2 rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-600">
                        <CircleSlash2 className="h-4 w-4" />
                        Unattempted
                      </span>
                    )}
                  </div>

                  <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-700 sm:text-base">
                    {question.questionText}
                  </p>

                  <div className="mt-5 grid gap-3">
                    {question.options.map((option, optionIndex) => {
                      const isUserChoice = question.userSelectedAnswer === option;
                      const isCorrectOption = question.correctAnswer === option;

                      return (
                        <div
                          key={`${question.id}-${optionIndex}`}
                          className={[
                            "rounded-2xl border px-4 py-3 text-sm sm:text-base",
                            isCorrectOption
                              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                              : isUserChoice && !isCorrect
                                ? "border-rose-200 bg-rose-50 text-rose-700"
                                : "border-slate-200 bg-white text-slate-700"
                          ].join(" ")}
                        >
                          <span className="mr-2 font-semibold text-ink">
                            {String.fromCharCode(65 + optionIndex)}.
                          </span>
                          {option}
                          {isUserChoice ? (
                            <span className="ml-3 rounded-full bg-black/5 px-2 py-1 text-xs font-semibold">
                              Your answer
                            </span>
                          ) : null}
                          {isCorrectOption ? (
                            <span className="ml-3 rounded-full bg-emerald-200 px-2 py-1 text-xs font-semibold text-emerald-800">
                              Correct answer
                            </span>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
