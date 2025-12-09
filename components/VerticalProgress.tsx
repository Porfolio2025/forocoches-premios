import React from 'react';
import { Prize, Candidate } from '../types';

interface VerticalProgressProps {
  prizes: Prize[];
  currentPrizeIndex: number;
  selections: Record<string, string>;
}

export const VerticalProgress: React.FC<VerticalProgressProps> = ({ 
  prizes, 
  currentPrizeIndex, 
  selections 
}) => {
  return (
    <div className="flex flex-col h-full py-8 pr-6 border-r border-white/10 relative">
      {/* Connecting Line */}
      <div className="absolute left-[27px] top-12 bottom-12 w-0.5 bg-white/10 -z-10" />

      {prizes.map((prize, index) => {
        const isCompleted = index < currentPrizeIndex;
        const isCurrent = index === currentPrizeIndex;
        const selectedCandidateId = selections[prize.id];
        
        // Find selected candidate info if available
        let selectedCandidate: Candidate | undefined;
        if (selectedCandidateId) {
          selectedCandidate = prize.candidates.find(c => c.id === selectedCandidateId);
        }

        return (
          <div key={prize.id} className="flex items-start mb-12 last:mb-0 relative group">
            {/* Dot/Checkpoint */}
            <div 
              className={`
                w-14 h-14 rounded-full flex items-center justify-center shrink-0 border-2 transition-all duration-300 z-10
                ${isCompleted ? 'bg-gold-500 border-gold-500 text-black' : 
                  isCurrent ? 'bg-gold-500/20 border-gold-500 text-gold-500 shadow-[0_0_15px_rgba(234,179,8,0.5)]' : 
                  'bg-black border-white/20 text-gray-500'}
              `}
            >
              {isCompleted && selectedCandidate ? (
                <img 
                  src={selectedCandidate.imageUrl} 
                  alt="Selected" 
                  className="w-full h-full object-cover rounded-full"
                />
              ) : (
                <span className="font-bold text-lg">{index + 1}</span>
              )}
            </div>

            {/* Label */}
            <div className={`ml-4 pt-1 transition-all duration-300 ${isCurrent ? 'opacity-100 translate-x-0' : 'opacity-60'}`}>
              <h3 className={`text-sm font-bold uppercase tracking-wider ${isCurrent ? 'text-gold-400' : 'text-gray-400'}`}>
                {prize.title}
              </h3>
              {selectedCandidate && (
                <p className="text-xs text-white mt-1 font-medium bg-white/10 px-2 py-0.5 rounded-full inline-block">
                  Voto: {selectedCandidate.name}
                </p>
              )}
              {!selectedCandidate && isCurrent && (
                <p className="text-xs text-gray-500 mt-1 animate-pulse">
                  Votando ahora...
                </p>
              )}
            </div>
          </div>
        );
      })}
      
      {/* Finish Flag */}
      <div className="flex items-start mt-auto pt-8">
         <div 
            className={`
              w-14 h-14 rounded-full flex items-center justify-center shrink-0 border-2 transition-all duration-300 z-10
              ${currentPrizeIndex === prizes.length ? 'bg-green-500 border-green-500 text-white' : 'bg-black border-white/20 text-gray-500'}
            `}
          >
             <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 3v1.5M3 21v-6m0 0 2.77-.693a9 9 0 0 1 6.208.682l.108.054a9 9 0 0 0 6.086.71l3.114-.732a48.524 48.524 0 0 1-.005-10.499l-3.11.732a9 9 0 0 1-6.085-.711l-.108-.054a9 9 0 0 0-6.208-.682L3 4.5M3 15V4.5" />
            </svg>
          </div>
           <div className="ml-4 pt-4">
              <h3 className="text-sm font-bold uppercase text-gray-400 tracking-wider">Finalizar</h3>
           </div>
      </div>
    </div>
  );
};