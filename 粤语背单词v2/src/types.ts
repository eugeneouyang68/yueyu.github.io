export interface Word {
  id: string;
  cantonese: string;
  jyutping: string;
  meaning: string;
  example?: string;
}

export interface LearningState {
  wordId: string;
  correctCount: number;
  lastAnsweredCorrectly: boolean;
}
