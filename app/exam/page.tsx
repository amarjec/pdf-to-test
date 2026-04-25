"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Clock3, Eraser, Send } from "lucide-react";
import QuestionPalette from "@/components/QuestionPalette";
import { useExam } from "@/context/ExamContext";

function formatTime(timeRemaining: number) {
  const minutes = Math.floor(timeRemaining / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (timeRemaining % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export default function ExamPage() {
  const router = useRouter();
  const {
    questions,
    isExamActive,
    isSubmitted,
    timeRemaining,
    answerQuestion,
    markVisited,
    submitExam
  } = useExam();

  const subjects = useMemo(
    () => Array.from(new Set(questions.map((question) => question.subject))),
    [questions]
  );

  const [activeSubject, setActiveSubject] = useState<string>("All");
  const [currentQuestionId, setCurrentQuestionId] = useState<string>("");

  const filteredQuestions = useMemo(() => {
    if (activeSubject === "All") {
      return questions;
    }

    return questions.filter((question) => question.subject === activeSubject);
  }, [activeSubject, questions]);

  const currentQuestion =
    filteredQuestions.find((question) => question.id === currentQuestionId) || filteredQuestions[0];

  useEffect(() => {
    if (!questions.length) {
      router.replace("/");
      return;
    }

    if (!currentQuestionId || !filteredQuestions.some((question) => question.id === currentQuestionId)) {
      setCurrentQuestionId(filteredQuestions[0]?.id || questions[0].id);
    }
  }, [currentQuestionId, filteredQuestions, questions, router]);

  useEffect(() => {
    if (currentQuestion?.id) {
      markVisited(currentQuestion.id);
    }
  }, [currentQuestion?.id, markVisited]);

  useEffect(() => {
    if (isSubmitted || (!isExamActive && timeRemaining === 0)) {
      router.replace("/results");
    }
  }, [isExamActive, isSubmitted, router, timeRemaining]);

  const overallIndex = currentQuestion
    ? questions.findIndex((question) => question.id === currentQuestion.id)
    : -1;

  const currentIndexInFiltered = currentQuestion
    ? filteredQuestions.findIndex((question) => question.id === currentQuestion.id)
    : -1;

  const goToQuestion = (questionId: string) => {
    setCurrentQuestionId(questionId);
  };

  const goToNext = () => {
    if (!filteredQuestions.length || currentIndexInFiltered < 0) {
      return;
    }

    const nextQuestion = filteredQuestions[currentIndexInFiltered + 1];

    if (nextQuestion) {
      setCurrentQuestionId(nextQuestion.id);
      return;
    }

    const nextOverall = questions[overallIndex + 1];
    if (nextOverall) {
      setActiveSubject(nextOverall.subject);
      setCurrentQuestionId(nextOverall.id);
    }
  };

  const goToPrevious = () => {
    if (!filteredQuestions.length || currentIndexInFiltered < 0) {
      return;
    }

    const previousQuestion = filteredQuestions[currentIndexInFiltered - 1];

    if (previousQuestion) {
      setCurrentQuestionId(previousQuestion.id);
      return;
    }

    const previousOverall = questions[overallIndex - 1];
    if (previousOverall) {
      setActiveSubject(previousOverall.subject);
      setCurrentQuestionId(previousOverall.id);
    }
  };

  if (!currentQuestion) {
    return null;
  }

  return (
    <main className="mx-auto min-h-screen max-w-[1600px] px-4 py-24 sm:px-6 lg:px-8">
      <header className="fixed inset-x-0 top-0 z-30 border-b border-white/60 bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
              Live Exam
            </p>
            <h1 className="text-lg font-semibold text-ink md:text-xl">PYQ Timed Environment</h1>
          </div>

          <div className="flex items-center gap-3">
            <div
              className={[
                "inline-flex items-center gap-2 rounded-2xl border px-4 py-2 text-sm font-semibold",
                timeRemaining < 300
                  ? "border-rose-200 bg-rose-50 text-danger"
                  : "border-sky-200 bg-sky-50 text-brand"
              ].join(" ")}
            >
              <Clock3 className="h-4 w-4" />
              {formatTime(timeRemaining)}
            </div>
            <button
              type="button"
              onClick={() => {
                submitExam();
                router.push("/results");
              }}
              className="inline-flex items-center gap-2 rounded-2xl bg-danger px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700"
            >
              <Send className="h-4 w-4" />
              Submit Exam
            </button>
          </div>
        </div>
      </header>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section className="rounded-[2rem] border border-white/60 bg-white/85 p-5 shadow-soft backdrop-blur sm:p-6">
          <div className="flex flex-wrap gap-3">
            {["All", ...subjects].map((subject) => (
              <button
                key={subject}
                type="button"
                onClick={() => setActiveSubject(subject)}
                className={[
                  "rounded-full px-4 py-2 text-sm font-medium transition",
                  activeSubject === subject
                    ? "bg-ink text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                ].join(" ")}
              >
                {subject}
              </button>
            ))}
          </div>

          <div className="mt-6 rounded-[1.75rem] bg-gradient-to-br from-slate-50 to-white p-6 ring-1 ring-slate-100">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-brand">{currentQuestion.subject}</p>
                <h2 className="mt-2 text-lg font-semibold text-ink sm:text-xl">
                  Question {overallIndex + 1}
                </h2>
              </div>
              <div className="rounded-full bg-slate-100 px-4 py-2 text-sm font-medium text-slate-600">
                {questions.length} questions total
              </div>
            </div>

            <p className="mt-6 whitespace-pre-line text-base leading-8 text-slate-700">
              {currentQuestion.questionText}
            </p>

            <div className="mt-8 grid gap-4">
              {currentQuestion.options.map((option, index) => {
                const isSelected = currentQuestion.userSelectedAnswer === option;

                return (
                  <label
                    key={`${currentQuestion.id}-${index}`}
                    className={[
                      "flex cursor-pointer items-start gap-4 rounded-2xl border px-4 py-4 transition",
                      isSelected
                        ? "border-brand bg-sky-50 shadow-sm"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                    ].join(" ")}
                  >
                    <input
                      type="radio"
                      name={currentQuestion.id}
                      checked={isSelected}
                      onChange={() => answerQuestion(currentQuestion.id, option)}
                      className="mt-1 h-4 w-4 border-slate-300 text-brand focus:ring-brand"
                    />
                    <span className="flex-1 text-sm leading-7 text-slate-700 sm:text-base">
                      <span className="mr-2 font-semibold text-ink">{String.fromCharCode(65 + index)}.</span>
                      {option}
                    </span>
                  </label>
                );
              })}
            </div>

            <div className="mt-8 flex flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={goToPrevious}
                disabled={overallIndex <= 0}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>

              <button
                type="button"
                onClick={() => answerQuestion(currentQuestion.id, null)}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-700 transition hover:bg-amber-100"
              >
                <Eraser className="h-4 w-4" />
                Clear Response
              </button>

              <button
                type="button"
                onClick={goToNext}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-ink px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Save & Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>

        <div className="xl:sticky xl:top-24 xl:self-start">
          <QuestionPalette
            questions={questions}
            currentQuestionId={currentQuestion.id}
            onSelectQuestion={goToQuestion}
          />
        </div>
      </div>
    </main>
  );
}
