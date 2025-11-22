export type Score = {
  grammar: number;
  relevance: number;
  technical: number;
};

export type QAPair = {
  question: string;
  answer: string;
  correctedAnswer: string;
  keywords: string[];
  scores: Score;
};
