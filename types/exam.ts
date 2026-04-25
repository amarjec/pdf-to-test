export interface Question {
  id: string;
  subject: string;
  questionText: string;
  options: string[];
  correctAnswer: string;
  userSelectedAnswer: string | null;
  status: "unvisited" | "visited" | "answered";
}

export interface ExamState {
  questions: Question[];
  durationMinutes: number;
  timeRemaining: number;
  isExamActive: boolean;
  isSubmitted: boolean;
  score: number;
}
