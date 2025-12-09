import React, { useState, useEffect } from 'react';
import { PRIZES, ACCESS_CODES } from './constants';
import { User, VotingState } from './types';
import { VerticalProgress } from './components/VerticalProgress';
import { generateVotingSummary } from './services/geminiService';
import { sendVotesViaEmail } from './services/emailService';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<'welcome' | 'voting' | 'results'>('welcome');
  
  // Auth state
  const [accessCode, setAccessCode] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [votingState, setVotingState] = useState<VotingState>({
    currentPrizeIndex: 0,
    selections: {},
    isSubmitting: false,
    isComplete: false
  });

  const handleAccessCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Only allow numbers and max 4 digits
    const value = e.target.value.replace(/[^0-9]/g, '').slice(0, 4);
    setAccessCode(value);
    setLoginError('');
  };

  const handleLogin = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsLoggingIn(true);
    setLoginError('');

    // Simulate network delay for effect
    setTimeout(() => {
      // 1. Check if code is in the valid list
      if (!ACCESS_CODES.includes(accessCode)) {
        setLoginError('Código de acceso no válido.');
        setIsLoggingIn(false);
        return;
      }

      // 2. Check if code has already been used (Mocking backend with localStorage)
      const usedCodes = JSON.parse(localStorage.getItem('fc_used_codes') || '[]');
      if (usedCodes.includes(accessCode)) {
        setLoginError('Este código ya ha sido utilizado para votar.');
        setIsLoggingIn(false);
        return;
      }

      // 3. Login Successful
      const newUser: User = {
        id: accessCode,
        name: `Shur ${accessCode}`,
        email: `${accessCode}@forocochers.com`,
        avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${accessCode}`
      };
      
      setUser(newUser);
      setIsLoggingIn(false);
    }, 600);
  };

  const startVoting = () => {
    setView('voting');
  };

  const handleSelectCandidate = (candidateId: string) => {
    const currentPrize = PRIZES[votingState.currentPrizeIndex];
    
    // Record selection
    const newSelections = {
      ...votingState.selections,
      [currentPrize.id]: candidateId
    };

    setVotingState(prev => ({
      ...prev,
      selections: newSelections,
      currentPrizeIndex: prev.currentPrizeIndex + 1
    }));
  };

  const submitVotes = async () => {
    if (!user) return;
    setVotingState(prev => ({ ...prev, isSubmitting: true }));
    
    try {
      // 1. Mark code as used in local storage (Mock persistence)
      const usedCodes = JSON.parse(localStorage.getItem('fc_used_codes') || '[]');
      if (!usedCodes.includes(user.id)) {
          usedCodes.push(user.id);
          localStorage.setItem('fc_used_codes', JSON.stringify(usedCodes));
      }

      // 2. Generate Receipt (Sync)
      const summary = generateVotingSummary(votingState.selections, user.id);

      // 3. Send Votes via Email
      await sendVotesViaEmail(user, votingState.selections);
      
      setVotingState(prev => ({
        ...prev,
        isSubmitting: false,
        isComplete: true,
        generatedSummary: summary
      }));
      setView('results');
    } catch (error) {
      console.error("Error submitting votes:", error);
      // Generate summary even if email fails so user sees something
      const summary = generateVotingSummary(votingState.selections, user.id);
      
      setVotingState(prev => ({
        ...prev,
        isSubmitting: false,
        isComplete: true,
        generatedSummary: summary
      }));
      setView('results');
    }
  };

  // --- VIEWS ---

  // 1. WELCOME SCREEN
  if (view === 'welcome') {
    return (
      <div className="min-h-screen relative flex items-center justify-center overflow-hidden bg-[#0f0f0f]">
        {/* Background */}
        <div className="absolute inset-0 z-0">
          <img 
            src="https://picsum.photos/1920/1080?blur=4" 
            alt="Awards Background" 
            className="w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f0f] via-[#0f0f0f]/80 to-transparent"></div>
        </div>

        <div className="relative z-10 text-center max-w-2xl px-6 w-full">
          <h1 className="font-serif text-6xl md:text-8xl mb-6 text-gold-400 drop-shadow-lg tracking-tighter">
            Premios <br/> <span className="text-white">Forocochers</span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-300 mb-10 font-light">
            Bienvenido a la gala más importante de internet.
          </p>

          {!user ? (
            <div className="max-w-xs mx-auto animate-fade-in-up">
              <form onSubmit={handleLogin} className="glass-panel p-6 rounded-2xl border border-white/10 shadow-2xl">
                <label className="block text-gold-400 text-sm font-bold mb-2 tracking-wider uppercase">
                  Código de Invitación
                </label>
                <input 
                  type="text" 
                  value={accessCode}
                  onChange={handleAccessCodeChange}
                  placeholder="####"
                  maxLength={4}
                  className="w-full bg-black/50 border border-white/20 rounded-lg py-3 px-4 text-center text-2xl tracking-[0.5em] text-white placeholder-white/20 focus:outline-none focus:border-gold-500 transition-colors mb-4 font-mono"
                />
                
                {loginError && (
                   <div className="text-red-400 text-sm mb-4 font-medium bg-red-900/20 py-2 rounded">
                     {loginError}
                   </div>
                )}

                <button 
                  type="submit"
                  disabled={accessCode.length !== 4 || isLoggingIn}
                  className="w-full bg-gold-500 text-black py-3 rounded-lg font-bold text-lg hover:bg-gold-400 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-[0_0_15px_rgba(234,179,8,0.3)]"
                >
                  {isLoggingIn ? (
                    <span className="flex items-center justify-center">
                       <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                         <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                         <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                       </svg>
                       Validando...
                    </span>
                  ) : 'Entrar'}
                </button>
              </form>
              <p className="mt-4 text-xs text-gray-500">
                Introduce el código de 4 dígitos proporcionado.
              </p>
            </div>
          ) : (
            <div className="animate-fade-in-up">
               <div className="flex items-center justify-center mb-8 space-x-4 bg-white/5 p-4 rounded-full inline-flex border border-white/10">
                  <img src={user.avatar} className="w-10 h-10 rounded-full bg-white/10" alt="Avatar"/>
                  <span className="text-xl text-white pr-4">Identificado: <span className="text-gold-400 font-mono">{user.id}</span></span>
               </div>
               
               <div className="block">
                <button 
                  onClick={startVoting}
                  className="bg-gold-500 text-black px-12 py-4 rounded-full font-bold text-xl hover:bg-gold-400 hover:scale-105 transition-all shadow-[0_0_20px_rgba(234,179,8,0.5)]"
                >
                  Haz tu Votación
                </button>
               </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 2. VOTING SCREEN
  if (view === 'voting') {
    const isFinished = votingState.currentPrizeIndex >= PRIZES.length;

    return (
      <div className="min-h-screen bg-[#0f0f0f] flex flex-col md:flex-row">
        {/* Left Sidebar - Progress */}
        <div className="w-full md:w-1/4 min-w-[280px] bg-black/50 backdrop-blur-lg border-r border-white/10 hidden md:block pl-8 sticky top-0 h-screen overflow-y-auto">
          <div className="py-8">
            <h2 className="text-gold-500 font-serif text-2xl mb-2">Tu Progreso</h2>
            <p className="text-sm text-gray-500">Código: {user?.id}</p>
          </div>
          <VerticalProgress 
            prizes={PRIZES} 
            currentPrizeIndex={votingState.currentPrizeIndex} 
            selections={votingState.selections}
          />
        </div>

        {/* Right Content - Voting Area */}
        <div className="flex-1 p-6 md:p-12 overflow-y-auto">
           {/* Mobile Progress Header */}
           <div className="md:hidden mb-6 flex justify-between items-center bg-white/5 p-4 rounded-lg">
              <span className="text-gold-400 font-bold">
                {isFinished ? 'Resumen' : `Categoría ${votingState.currentPrizeIndex + 1} de ${PRIZES.length}`}
              </span>
              <div className="w-24 h-2 bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gold-500 transition-all duration-500" 
                  style={{ width: `${(votingState.currentPrizeIndex / PRIZES.length) * 100}%` }}
                />
              </div>
           </div>

           {!isFinished ? (
             <div className="max-w-4xl mx-auto animate-fade-in">
               <div className="mb-12 text-center">
                 <h2 className="text-4xl md:text-5xl font-serif text-white mb-4">
                   {PRIZES[votingState.currentPrizeIndex].title}
                 </h2>
                 <p className="text-xl text-gray-400">
                   {PRIZES[votingState.currentPrizeIndex].description}
                 </p>
               </div>

               <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                 {PRIZES[votingState.currentPrizeIndex].candidates.map((candidate) => (
                   <button
                     key={candidate.id}
                     onClick={() => handleSelectCandidate(candidate.id)}
                     className="glass-panel group p-6 rounded-2xl text-left hover:bg-white/10 hover:border-gold-500/50 transition-all duration-300 flex items-center space-x-6 relative overflow-hidden"
                   >
                     <div className="absolute inset-0 bg-gradient-to-r from-gold-500/0 to-gold-500/0 group-hover:from-gold-500/5 group-hover:to-transparent transition-all duration-500" />
                     
                     <img 
                        src={candidate.imageUrl} 
                        alt={candidate.name}
                        className="w-20 h-20 rounded-full object-cover border-2 border-white/20 group-hover:border-gold-500 transition-colors"
                     />
                     <div>
                       <h3 className="text-xl font-bold text-white group-hover:text-gold-400 transition-colors">
                         {candidate.name}
                       </h3>
                       <p className="text-gray-400 text-sm mt-1">
                         {candidate.description}
                       </p>
                     </div>
                   </button>
                 ))}
               </div>
             </div>
           ) : (
             <div className="flex flex-col items-center justify-center h-full min-h-[50vh] text-center max-w-2xl mx-auto">
               <h2 className="text-4xl font-serif text-white mb-8">Votación Completa</h2>
               <div className="space-y-4 w-full mb-10">
                 {PRIZES.map(prize => {
                   const choice = prize.candidates.find(c => c.id === votingState.selections[prize.id]);
                   return (
                     <div key={prize.id} className="flex justify-between items-center border-b border-white/10 pb-4">
                       <span className="text-gray-400">{prize.title}</span>
                       <span className="text-gold-400 font-bold">{choice?.name}</span>
                     </div>
                   )
                 })}
               </div>
               
               <button
                 onClick={submitVotes}
                 disabled={votingState.isSubmitting}
                 className="bg-gold-500 text-black px-12 py-5 rounded-full font-bold text-xl hover:bg-gold-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-[0_0_30px_rgba(234,179,8,0.4)] flex items-center"
               >
                 {votingState.isSubmitting ? (
                   <>
                     <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                       <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                       <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                     </svg>
                     Enviando votos...
                   </>
                 ) : (
                   'Enviar Votación Definitiva'
                 )}
               </button>
               <p className="mt-4 text-sm text-gray-500">
                 Atención: Una vez enviada, tu código {user?.id} quedará inhabilitado para futuros votos.
               </p>
             </div>
           )}
        </div>
      </div>
    );
  }

  // 3. RESULTS VIEW
  if (view === 'results') {
    return (
      <div className="min-h-screen flex items-center justify-center relative overflow-hidden p-6 bg-[#0f0f0f]">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-black z-0" />
        {/* Confetti effect simulated with dots */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(20)].map((_, i) => (
             <div key={i} className="absolute rounded-full bg-gold-500 opacity-20" 
                  style={{
                    top: `${Math.random() * 100}%`, 
                    left: `${Math.random() * 100}%`,
                    width: `${Math.random() * 10 + 5}px`,
                    height: `${Math.random() * 10 + 5}px`,
                    animation: `pulse ${Math.random() * 2 + 1}s infinite`
                  }} 
             />
          ))}
        </div>

        <div className="relative z-10 glass-panel max-w-3xl w-full p-10 md:p-16 rounded-3xl text-center border-t border-white/20 shadow-2xl">
           <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-8 shadow-[0_0_20px_rgba(34,197,94,0.5)]">
             <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-12 h-12 text-white">
               <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
             </svg>
           </div>
           
           <h2 className="text-5xl font-serif text-white mb-6">¡Voto Registrado!</h2>
           <p className="text-gray-400 mb-8">Código {user?.id} marcado como utilizado.</p>
           
           <div className="bg-white/5 p-6 rounded-xl border border-white/10 mb-8 max-h-[40vh] overflow-y-auto">
             <h3 className="text-gold-400 font-bold uppercase tracking-widest text-sm mb-4">Comprobante de Votos</h3>
             <div className="text-left bg-black/30 p-4 rounded-lg">
                <pre className="text-sm md:text-base text-gray-300 font-mono whitespace-pre-wrap leading-relaxed">
                   {votingState.generatedSummary}
                </pre>
             </div>
           </div>

           <button 
             onClick={() => {
                setView('welcome');
                setUser(null);
                setAccessCode('');
                // Reset internal state
                setVotingState({
                  currentPrizeIndex: 0,
                  selections: {},
                  isSubmitting: false,
                  isComplete: false
                });
             }}
             className="text-gray-400 hover:text-white underline transition-colors"
           >
             Volver al inicio
           </button>
        </div>
      </div>
    );
  }

  return null;
}

export default App;