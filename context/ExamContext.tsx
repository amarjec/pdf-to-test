"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import type { ExamState, Question } from "@/types/exam";

interface ExamContextValue extends ExamState {
  setExamData: (questions: Omit<Question, "userSelectedAnswer" | "status">[], duration: number) => void;
  answerQuestion: (questionId: string, answer: string | null) => void;
  markVisited: (questionId: string) => void;
  tickTimer: () => void;
  submitExam: () => void;
  resetExam: () => void;
}

const EXAM_STORAGE_KEY = "pyq-exam-simulator-state";

const initialState: ExamState = {
  questions: [],
  durationMinutes: 60,
  timeRemaining: 60 * 60,
  isExamActive: false,
  isSubmitted: false,
  score: 0
};

const ExamContext = createContext<ExamContextValue | undefined>(undefined);

const calculateScore = (questions: Question[]) =>
  questions.reduce((total, question) => {
    if (!question.userSelectedAnswer) {
      return total;
    }

    return total + (question.userSelectedAnswer === question.correctAnswer ? 4 : -1);
  }, 0);

const finalizeQuestionStatuses = (questions: Question[]): Question[] =>
  questions.map((question) => ({
    ...question,
    status: question.userSelectedAnswer ? "answered" : question.status
  }));

export function ExamProvider({ children }: { children: React.ReactNode }) {
  const [examState, setExamState] = useState<ExamState>(initialState);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(EXAM_STORAGE_KEY);

      if (stored) {
        const parsed = JSON.parse(stored) as ExamState;
        setExamState(parsed);
      }
    } catch (error) {
      console.error("Failed to restore exam state", error);
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    window.localStorage.setItem(EXAM_STORAGE_KEY, JSON.stringify(examState));
  }, [examState, isHydrated]);

  useEffect(() => {
    if (!examState.isExamActive || examState.isSubmitted) {
      return;
    }

    const interval = window.setInterval(() => {
      setExamState((current) => {
        if (!current.isExamActive || current.isSubmitted) {
          return current;
        }

        if (current.timeRemaining <= 1) {
          const finalizedQuestions = finalizeQuestionStatuses(current.questions);

          return {
            ...current,
            questions: finalizedQuestions,
            timeRemaining: 0,
            isExamActive: false,
            isSubmitted: true,
            score: calculateScore(finalizedQuestions)
          };
        }

        return {
          ...current,
          timeRemaining: current.timeRemaining - 1
        };
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [examState.isExamActive, examState.isSubmitted]);

  const setExamData = useCallback(
    (questions: Omit<Question, "userSelectedAnswer" | "status">[], duration: number) => {
      const normalizedQuestions: Question[] = questions.map((question, index) => ({
        ...question,
        id: question.id?.trim() || `q-${index + 1}`,
        subject: question.subject?.trim() || "General",
        questionText: question.questionText?.trim() || `Question ${index + 1}`,
        options: question.options.slice(0, 4),
        correctAnswer: question.correctAnswer,
        userSelectedAnswer: null,
        status: "unvisited"
      }));

      const safeDuration = Number.isFinite(duration) && duration > 0 ? duration : 60;

      setExamState({
        questions: normalizedQuestions,
        durationMinutes: safeDuration,
        timeRemaining: safeDuration * 60,
        isExamActive: true,
        isSubmitted: false,
        score: 0
      });
    },
    []
  );

  const answerQuestion = useCallback((questionId: string, answer: string | null) => {
    setExamState((current) => {
      const questions: Question[] = current.questions.map((question) =>
        question.id === questionId
          ? {
              ...question,
              userSelectedAnswer: answer,
              status: answer ? "answered" : "visited"
            }
          : question
      );

      return {
        ...current,
        questions
      };
    });
  }, []);

  const markVisited = useCallback((questionId: string) => {
    setExamState((current) => ({
      ...current,
      questions: current.questions.map((question) =>
        question.id === questionId && question.status === "unvisited"
          ? { ...question, status: "visited" }
          : question
      )
    }));
  }, []);

  const tickTimer = useCallback(() => {
    setExamState((current) => ({
      ...current,
      timeRemaining: Math.max(current.timeRemaining - 1, 0)
    }));
  }, []);

  const submitExam = useCallback(() => {
    setExamState((current) => {
      const questions = finalizeQuestionStatuses(current.questions);

      return {
        ...current,
        questions,
        isExamActive: false,
        isSubmitted: true,
        score: calculateScore(questions)
      };
    });
  }, []);

  const resetExam = useCallback(() => {
    setExamState(initialState);
    window.localStorage.removeItem(EXAM_STORAGE_KEY);
  }, []);

  const value = useMemo<ExamContextValue>(
    () => ({
      ...examState,
      setExamData,
      answerQuestion,
      markVisited,
      tickTimer,
      submitExam,
      resetExam
    }),
    [answerQuestion, examState, markVisited, resetExam, setExamData, submitExam, tickTimer]
  );

  return <ExamContext.Provider value={value}>{children}</ExamContext.Provider>;
}

export function useExam() {
  const context = useContext(ExamContext);

  if (!context) {
    throw new Error("useExam must be used within ExamProvider");
  }

  return context;
}
