
import React, { useState, useRef, useEffect } from 'react';
import { HashRouter, Routes, Route, useNavigate } from 'react-router-dom';
import { AppState, Question } from './types';
import { TypingText } from './components/TypingText';
import { AudioControl, AudioControlHandle } from './components/AudioControl';
import { saveSubmission, getSubmissions } from './utils/storage';

const QUESTIONS: Question[] = [
  { id: 'memory', text: "What's your best memory as friends?" },
  { id: 'trip', text: "Dream place for trip?" },
  { id: 'friend_rank', text: "Am I your 1st friend or 2nd friend?" },
  { id: 'status', text: "Are you single or ready to mingle?" }
];

const MainQuiz: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.WELCOME);
  const [name, setName] = useState("");
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentInput, setCurrentInput] = useState("");
  
  const audioControlRef = useRef<AudioControlHandle>(null);
  const navigate = useNavigate();

  const handleStart = () => {
    if (!name.trim()) return;
    setAppState(AppState.QUIZ);
    if (audioControlRef.current) {
      audioControlRef.current.play();
    }
  };

  const handleNext = async () => {
    const currentQuestionId = QUESTIONS[currentQuestionIndex].id;
    const newAnswers = { ...answers, [currentQuestionId]: currentInput };
    setAnswers(newAnswers);
    setCurrentInput("");

    if (currentQuestionIndex < QUESTIONS.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      // Skip loading and go directly to finished screen as requested
      setAppState(AppState.FINISHED);
      // Save in background
      saveSubmission(name, newAnswers).catch(err => console.error("Save failed:", err));
    }
  };

  const progress = ((currentQuestionIndex + (appState === AppState.FINISHED ? 1 : 0)) / QUESTIONS.length) * 100;

  return (
    <div className="h-[100vh] w-full gradient-bg relative overflow-hidden flex flex-col items-center justify-center p-6 text-white transition-all duration-500">
      
      <AudioControl ref={audioControlRef} />

      {/* Progress Bar (Story Style) */}
      {(appState === AppState.QUIZ) && (
        <div className="fixed top-6 left-6 right-6 h-1 bg-white/20 rounded-full overflow-hidden z-40">
          <div 
            className="h-full bg-white shadow-[0_0_10px_white] transition-all duration-700 ease-out" 
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {/* Screens */}
      <div className="w-full max-w-md flex flex-col items-center gap-8 z-10 animate-fade-in px-4">
        
        {appState === AppState.WELCOME && (
          <div className="text-center space-y-8 w-full">
            <div className="space-y-2">
              <h1 className="text-5xl font-extrabold tracking-tighter uppercase leading-tight drop-shadow-xl">happy valtiene's day</h1>
              <p className="text-2xl font-bold tracking-tight opacity-90">only for my gf's</p>
            </div>
            <div className="w-full space-y-4">
              <input 
                type="text" 
                placeholder="Enter Your Name"
                className="w-full bg-white/10 backdrop-blur-md border border-white/30 rounded-2xl p-5 text-xl outline-none focus:ring-2 ring-white/50 placeholder-white/50 text-center transition-all"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleStart()}
              />
              <button 
                onClick={handleStart}
                disabled={!name.trim()}
                className="w-full bg-white text-rose-500 font-bold p-5 rounded-2xl text-xl shadow-xl hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:scale-100"
              >
                Start Quiz
              </button>
            </div>
          </div>
        )}

        {appState === AppState.QUIZ && (
          <div className="w-full space-y-12" key={currentQuestionIndex}>
            <div className="min-h-[140px] flex items-center justify-center">
              <TypingText 
                text={QUESTIONS[currentQuestionIndex].text}
                className="text-4xl font-bold text-center leading-tight drop-shadow-lg"
              />
            </div>
            
            <div className="space-y-4">
              <input 
                autoFocus
                type="text" 
                placeholder="Type your answer..."
                className="w-full bg-white/10 backdrop-blur-md border border-white/30 rounded-2xl p-5 text-lg outline-none focus:ring-2 ring-white/50 placeholder-white/40 text-center transition-all"
                value={currentInput}
                onChange={(e) => setCurrentInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && currentInput.trim() && handleNext()}
              />
              <button 
                onClick={handleNext}
                disabled={!currentInput.trim()}
                className="w-full bg-white/20 backdrop-blur-md border border-white/40 text-white font-bold p-5 rounded-2xl text-xl shadow-lg hover:bg-white/30 transition-all disabled:opacity-30"
              >
                {currentQuestionIndex === QUESTIONS.length - 1 ? 'Finish' : 'Next'}
              </button>
            </div>
          </div>
        )}

        {appState === AppState.FINISHED && (
          <div className="text-center space-y-8 animate-fade-in py-10">
            <div className="text-8xl mb-6 animate-pulse">💖</div>
            <div className="space-y-6">
              <h2 className="text-3xl font-extrabold leading-snug drop-shadow-md px-2">
                Love you, miss you, thank you for the memories 💖
              </h2>
              <p className="text-xl font-medium text-white/90 leading-relaxed italic px-4 bg-black/10 py-4 rounded-3xl border border-white/10">
                Don't worry if your single because I'm with you until you get commited as single
              </p>
            </div>
            
            <div className="pt-10">
              <button 
                onClick={() => navigate('/admin')}
                className="text-xs tracking-widest uppercase font-bold text-white/40 hover:text-white transition-all underline underline-offset-8"
              >
                View Records
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Corner Design Elements */}
      <div className="absolute -top-24 -left-24 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
      <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
    </div>
  );
};

const AdminPage: React.FC = () => {
  const [submissions, setSubmissions] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    setSubmissions(getSubmissions());
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-12 font-sans text-slate-800">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
            <p className="text-slate-500">View all quiz submissions</p>
          </div>
          <button 
            onClick={() => navigate('/')}
            className="px-6 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors w-full sm:w-auto"
          >
            Back to Quiz
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 border-bottom border-slate-200">
                <tr>
                  <th className="p-5 font-semibold text-sm text-slate-600 uppercase tracking-wider">Name</th>
                  {QUESTIONS.map(q => (
                    <th key={q.id} className="p-5 font-semibold text-sm text-slate-600 uppercase tracking-wider min-w-[200px]">{q.text}</th>
                  ))}
                  <th className="p-5 font-semibold text-sm text-slate-600 uppercase tracking-wider">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {submissions.length === 0 ? (
                  <tr>
                    <td colSpan={QUESTIONS.length + 2} className="p-20 text-center text-slate-400">
                      No submissions yet. Start the quiz to see data here!
                    </td>
                  </tr>
                ) : (
                  submissions.sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).map((sub, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                      <td className="p-5 font-bold text-slate-900">{sub.name}</td>
                      {QUESTIONS.map(q => (
                        <td key={q.id} className="p-5 text-slate-700">{sub.answers[q.id] || "-"}</td>
                      ))}
                      <td className="p-5 text-slate-500 text-sm whitespace-nowrap">{sub.timestamp}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<MainQuiz />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    </HashRouter>
  );
};

export default App;
