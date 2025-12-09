export interface Candidate {
  id: string;
  name: string;
  imageUrl: string;
  description: string;
}

export interface Prize {
  id: string;
  title: string;
  description: string;
  candidates: Candidate[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
}

export interface VoteSelection {
  prizeId: string;
  candidateId: string;
}

export interface VotingState {
  currentPrizeIndex: number;
  selections: Record<string, string>; // prizeId -> candidateId
  isSubmitting: boolean;
  isComplete: boolean;
  generatedSummary?: string;
}