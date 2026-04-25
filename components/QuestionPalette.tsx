"use client";

import type { Question } from "@/types/exam";

interface QuestionPaletteProps {
  questions: Question[];
  currentQuestionId: string;
  onSelectQuestion: (questionId: string) => void;
}

const paletteStyles: Record<Question["status"], string> = {
  unvisited: "border-slate-200 bg-slate-100 text-slate-600",
  visited: "border-rose-200 bg-rose-50 text-rose-600",
  answered: "border-emerald-200 bg-emerald-50 text-emerald-700"
};

export default function QuestionPalette({
  questions,
  currentQuestionId,
  onSelectQuestion
}: QuestionPaletteProps) {
  return (
    <aside className="rounded-3xl border border-white/60 bg-white/85 p-5 shadow-soft backdrop-blur">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-ink">Question Palette</h2>
          <p className="text-sm text-slate-500">Jump to any question instantly.</p>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-3 sm:grid-cols-6 lg:grid-cols-4 xl:grid-cols-5">
        {questions.map((question, index) => {
          const isActive = question.id === currentQuestionId;

          return (
            <button
              key={question.id}
              type="button"
              onClick={() => onSelectQuestion(question.id)}
              className={[
                "flex h-11 w-11 items-center justify-center rounded-2xl border text-sm font-semibold transition-all duration-200",
                paletteStyles[question.status],
                isActive ? "ring-2 ring-brand ring-offset-2" : "hover:-translate-y-0.5 hover:shadow-md"
              ].join(" ")}
            >
              {index + 1}
            </button>
          );
        })}
      </div>

      <div className="mt-5 space-y-2 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-slate-300" />
          <span>Unvisited</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-rose-400" />
          <span>Visited, not answered</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-emerald-500" />
          <span>Answered</span>
        </div>
      </div>
    </aside>
  );
}
