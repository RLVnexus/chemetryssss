import React, { useState } from 'react';
import { LAB_EXPERIMENTS } from '../data/experiments';
import { LabExperiment } from '../types';
import { Sparkles, CheckCircle2, Play, Award, HelpCircle, ArrowRight, RotateCcw } from 'lucide-react';

interface GuidedExperimentsProps {
  onLoadExperiment: (experiment: LabExperiment) => void;
  hinglishMode: boolean;
}

export const GuidedExperiments: React.FC<GuidedExperimentsProps> = ({
  onLoadExperiment,
  hinglishMode,
}) => {
  const [activeExp, setActiveExp] = useState<LabExperiment | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);

  const handleStartExperiment = (exp: LabExperiment) => {
    setActiveExp(exp);
    setQuizAnswers({});
    setQuizSubmitted(false);
    onLoadExperiment(exp);
  };

  const handleAnswerSelect = (qIdx: number, oIdx: number) => {
    setQuizAnswers((prev) => ({ ...prev, [qIdx]: oIdx }));
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl space-y-5">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-5 h-5 text-amber-400" />
          <h2 className="text-base font-bold text-white uppercase tracking-wider">
            {hinglishMode ? 'Guided Chemistry Lab Challenges' : 'Guided Lab Experiments'}
          </h2>
        </div>
        <span className="text-xs bg-amber-950 text-amber-300 border border-amber-800 px-3 py-1 rounded-full font-bold">
          {LAB_EXPERIMENTS.length} Interactive Modules
        </span>
      </div>

      {/* EXPERIMENTS LIST GRID */}
      {!activeExp ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {LAB_EXPERIMENTS.map((exp) => (
            <div
              key={exp.id}
              className="bg-slate-950 border border-slate-800 hover:border-amber-500/50 p-4 rounded-2xl shadow-lg transition-all space-y-3 flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-bold mb-1">
                  <span className="text-amber-400 uppercase tracking-wide">{exp.category}</span>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] uppercase font-bold ${
                      exp.difficulty === 'Easy'
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                        : exp.difficulty === 'Medium'
                        ? 'bg-amber-950 text-amber-300 border border-amber-800'
                        : 'bg-rose-950 text-rose-300 border border-rose-800'
                    }`}
                  >
                    {exp.difficulty}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-white group-hover:text-amber-300 transition-colors">
                  {hinglishMode ? exp.titleHindi : exp.title}
                </h3>

                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  {hinglishMode ? exp.objectiveHindi : exp.objective}
                </p>
              </div>

              <button
                onClick={() => handleStartExperiment(exp)}
                className="w-full py-2.5 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs rounded-xl flex items-center justify-center space-x-2 shadow-lg shadow-amber-600/20 active:scale-98 transition-all"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{hinglishMode ? 'Experiment Shuru Karein' : 'Start Experiment Lab'}</span>
              </button>
            </div>
          ))}
        </div>
      ) : (
        /* ACTIVE EXPERIMENT DETAILED STEP VIEW */
        <div className="space-y-5 animate-in fade-in">
          <div className="flex items-center justify-between bg-slate-950 p-4 rounded-2xl border border-slate-800">
            <div>
              <span className="text-xs font-bold text-amber-400 uppercase">{activeExp.category}</span>
              <h3 className="text-base font-bold text-white">
                {hinglishMode ? activeExp.titleHindi : activeExp.title}
              </h3>
            </div>

            <button
              onClick={() => setActiveExp(null)}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold"
            >
              ← {hinglishMode ? 'Wapas Lab Grid' : 'Back to Challenges'}
            </button>
          </div>

          {/* Steps List */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              {hinglishMode ? 'Anusaran Karein (Step-by-Step Instructions):' : 'Step-by-Step Instructions:'}
            </h4>

            {activeExp.steps.map((step) => (
              <div key={step.stepNumber} className="flex items-start space-x-3 bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
                <div className="w-7 h-7 rounded-xl bg-amber-950 text-amber-400 border border-amber-800 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                  {step.stepNumber}
                </div>
                <div className="text-xs text-slate-200">
                  {hinglishMode ? step.instructionHindi : step.instruction}
                </div>
              </div>
            ))}
          </div>

          {/* Quiz Section */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-4">
            <h4 className="text-xs font-bold text-purple-400 uppercase tracking-wider flex items-center space-x-2">
              <HelpCircle className="w-4 h-4 text-purple-400" />
              <span>{hinglishMode ? 'Experiment Knowledge Quiz' : 'Concept Check Quiz'}</span>
            </h4>

            {activeExp.quiz.map((q, qIdx) => (
              <div key={qIdx} className="space-y-2 border-b border-slate-800/80 pb-3">
                <p className="text-xs font-bold text-slate-200">
                  Q{qIdx + 1}: {q.question}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, oIdx) => {
                    const isSelected = quizAnswers[qIdx] === oIdx;
                    const isCorrect = q.correctIndex === oIdx;

                    let btnStyle = 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800';
                    if (quizSubmitted) {
                      if (isCorrect) btnStyle = 'bg-emerald-950 border-emerald-500 text-emerald-200 font-bold';
                      else if (isSelected && !isCorrect) btnStyle = 'bg-rose-950 border-rose-500 text-rose-200';
                    } else if (isSelected) {
                      btnStyle = 'bg-purple-950 border-purple-500 text-purple-200 font-bold';
                    }

                    return (
                      <button
                        key={oIdx}
                        onClick={() => handleAnswerSelect(qIdx, oIdx)}
                        disabled={quizSubmitted}
                        className={`p-2.5 rounded-xl border text-xs text-left transition-all ${btnStyle}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {quizSubmitted && (
                  <p className="text-[11px] text-emerald-400 pt-1">
                    ✓ {q.explanation}
                  </p>
                )}
              </div>
            ))}

            {!quizSubmitted ? (
              <button
                onClick={() => setQuizSubmitted(true)}
                disabled={Object.keys(quizAnswers).length < activeExp.quiz.length}
                className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl disabled:opacity-40"
              >
                {hinglishMode ? 'Quiz Answers Check Karein' : 'Submit Quiz Answers'}
              </button>
            ) : (
              <div className="p-3 bg-emerald-950/80 border border-emerald-700 rounded-xl text-center text-xs font-bold text-emerald-200">
                🎉 Great job! You completed this chemistry challenge module!
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
