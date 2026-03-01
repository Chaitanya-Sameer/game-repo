"use client";

import { useState, useEffect, useRef } from "react";

import confetti from "canvas-confetti";
import { ChunkyButton } from "@/components/ui/ChunkyButton";
import { Loader2, Sparkles, AlertCircle } from "lucide-react";

type ViewState = "home" | "quiz" | "result";

interface QuestionData {
  question: string;
  options: string[];
  correctIndex: number;
}

export default function Home() {
  const [view, setView] = useState<ViewState>("home");
  const [loading, setLoading] = useState(false);
  const [questionData, setQuestionData] = useState<QuestionData | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const idleTimerRef = useRef<NodeJS.Timeout | null>(null);

  const [completion, setCompletion] = useState("");
  const [explanationLoading, setExplanationLoading] = useState(false);

  const resetIdleTimer = () => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    if (view === "result") {
      idleTimerRef.current = setTimeout(() => {
        handleReset();
      }, 60000); // 60 seconds idle auto-reset
    }
  };

  useEffect(() => {
    resetIdleTimer();
    return () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, [view]);

  // Touch and click events to reset idle timer while on Result screen
  useEffect(() => {
    const handleActivity = () => resetIdleTimer();
    window.addEventListener('touchstart', handleActivity, { passive: true });
    window.addEventListener('click', handleActivity, { passive: true });
    return () => {
      window.removeEventListener('touchstart', handleActivity);
      window.removeEventListener('click', handleActivity);
    };
  }, [view]);

  const handleStart = async () => {
    setLoading(true);
    setCompletion("");
    setSelectedIndex(null);
    setQuestionData(null);
    try {
      const res = await fetch("/api/question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: "Technology Myths and History" }),
      });
      if (!res.ok) throw new Error("Failed to load question");
      const data = await res.json();
      setQuestionData(data);
      setView("quiz");
    } catch (err) {
      console.error(err);
      alert("Error generating a question. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = async (index: number) => {
    if (selectedIndex !== null || !questionData) return;
    setSelectedIndex(index);
    setView("result");

    // Confetti effect if correct
    const isCorrect = index === questionData.correctIndex;
    if (isCorrect) {
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#00d2ff', '#00ff87', '#ffffff']
      });
    }

    // Stream AI Explanation
    try {
      setExplanationLoading(true);
      setCompletion("");
      const res = await fetch("/api/explanation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: questionData.question,
          options: questionData.options,
          correctIndex: questionData.correctIndex,
          selectedIndex: index
        })
      });

      if (!res.ok || !res.body) throw new Error("Explanation failed");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let done = false;

      while (!done) {
        const { value, done: doneReading } = await reader.read();
        done = doneReading;
        if (value) {
          setCompletion((prev) => prev + decoder.decode(value, { stream: true }));
        }
      }
    } catch (err) {
      console.error("Error streaming explanation:", err);
    } finally {
      setExplanationLoading(false);
    }
  };

  const handleReset = () => {
    setView("home");
    setQuestionData(null);
    setSelectedIndex(null);
    setCompletion("");
  };

  return (
    <main className="min-h-screen w-full flex items-center justify-center p-8 bg-transparent">
      <div className="w-full max-w-5xl glass-panel rounded-[2.5rem] p-12 flex flex-col items-center justify-center min-h-[700px] text-center relative overflow-hidden">

        {view === "home" && (
          <div className="space-y-16 w-full animate-in fade-in zoom-in duration-500">
            <div className="space-y-6">
              <Sparkles className="w-24 h-24 mx-auto text-[#00d2ff] mb-8 animate-[pulse_3s_ease-in-out_infinite]" />
              <h1 className="text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#00d2ff] to-[#00ff87] text-glow-blue tracking-tight">
                AI Tech Trivia
              </h1>
              <p className="text-3xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
                Test your knowledge against Gemini AI. 1 Question. 4 Options. Can you beat the machine?
              </p>
            </div>

            <div className="max-w-md mx-auto pt-8 w-full">
              <ChunkyButton variant="accent" onClick={handleStart} disabled={loading} className="text-4xl py-8 shadow-[0_4px_40px_rgba(0,210,255,0.4)] hover:shadow-[0_4px_60px_rgba(0,210,255,0.6)]">
                {loading ? <Loader2 className="w-12 h-12 animate-spin" /> : "START QUIZ"}
              </ChunkyButton>
            </div>
          </div>
        )}

        {view === "quiz" && questionData && (
          <div className="space-y-16 w-full animate-in slide-in-from-bottom-12 fade-in duration-500">
            <h2 className="text-5xl font-bold leading-[1.3] min-h-[140px] flex items-center justify-center px-4">
              {questionData.question}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl mx-auto">
              {questionData.options.map((option, idx) => (
                <ChunkyButton
                  key={idx}
                  variant="secondary"
                  onClick={() => handleAnswer(idx)}
                  className="text-3xl text-left justify-start px-8 hover:bg-[rgba(255,255,255,0.1)] active:bg-[rgba(255,255,255,0.15)]"
                >
                  <span className="mr-6 text-[#00d2ff] opacity-60 font-black w-10 shrink-0">
                    {['A', 'B', 'C', 'D'][idx]}
                  </span>
                  <span className="leading-tight">{option}</span>
                </ChunkyButton>
              ))}
            </div>
          </div>
        )}

        {view === "result" && questionData && selectedIndex !== null && (
          <div className="space-y-12 w-full animate-in zoom-in-95 fade-in duration-500 h-full flex flex-col justify-between">
            <div className="mb-4">
              {selectedIndex === questionData.correctIndex ? (
                <h2 className="text-7xl font-black text-[#00ff87] text-glow-green uppercase tracking-wider">
                  CORRECT!
                </h2>
              ) : (
                <h2 className="text-7xl font-black text-[#ff416c] uppercase tracking-wider shadow-[0_0_40px_rgba(255,65,108,0.2)]">
                  NOT QUITE!
                </h2>
              )}
            </div>

            <div className="glass-panel bg-[rgba(0,0,0,0.4)] rounded-3xl p-10 max-w-4xl mx-auto w-full min-h-[250px] flex flex-col justify-center text-left">
              <h3 className="text-2xl text-[#00d2ff] font-black tracking-widest mb-6 flex items-center gap-3 uppercase">
                <Sparkles className="w-8 h-8" /> AI EXPLANATION
              </h3>

              <p className="text-4xl leading-relaxed whitespace-pre-wrap font-medium text-gray-100">
                {completion || (explanationLoading ? (
                  <span className="flex items-center gap-4 animate-pulse text-gray-500">
                    <Loader2 className="w-10 h-10 animate-spin" /> Gemini is generating...
                  </span>
                ) : "")}
              </p>
            </div>

            <div className="pt-10 max-w-lg mx-auto w-full mt-auto">
              <ChunkyButton variant="primary" onClick={handleReset} className="text-3xl py-6 hover:shadow-[0_4px_30px_rgba(255,255,255,0.3)]">
                PLAY AGAIN
              </ChunkyButton>
            </div>
          </div>
        )}

      </div>
    </main>
  );
}
