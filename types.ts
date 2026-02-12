
export interface Submission {
  id: string;
  name: string;
  answers: Record<string, string>;
  timestamp: string;
}

export interface Question {
  id: string;
  text: string;
}

export enum AppState {
  WELCOME,
  QUIZ,
  LOADING,
  FINISHED,
  ADMIN
}
