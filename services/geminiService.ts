import { PRIZES } from '../constants';

// No longer using GoogleGenAI
// Generates a simple text receipt of the votes
export const generateVotingSummary = (selections: Record<string, string>, userId: string): string => {
    let summary = `User ${userId} , voted for :\n`;
    
    Object.entries(selections).forEach(([prizeId, candidateId]) => {
      const prize = PRIZES.find(p => p.id === prizeId);
      const candidate = prize?.candidates.find(c => c.id === candidateId);
      if (prize && candidate) {
        summary += `${prize.title}: ${candidate.name}\n`;
      }
    });
    
    return summary;
};