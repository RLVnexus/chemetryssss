import React from 'react';
import { JournalEntry } from '../types';
import { BookOpen, Download, Sparkles, CheckCircle, Flame, Clock, Copy } from 'lucide-react';

interface LabJournalProps {
  entries: JournalEntry[];
  hinglishMode: boolean;
  onClearJournal: () => void;
}

export const LabJournal: React.FC<LabJournalProps> = ({
  entries,
  hinglishMode,
  onClearJournal,
}) => {
  const handleCopyReport = () => {
    const reportText = entries
      .map(
        (e, idx) =>
          `[Experiment #${idx + 1} - ${e.timestamp}]\n` +
          `Added: ${e.inputs.map((i) => `${i.amount} of ${i.name} (${i.formula})`).join(', ')}\n` +
          `Conditions: Temp ${e.temperature.toFixed(1)}°C, pH ${e.pH.toFixed(1)}\n` +
          (e.reaction?.occurs
            ? `Equation: ${e.reaction.balancedEquation}\n` +
              `Type: ${e.reaction.reactionType}\n` +
              `Explanation: ${e.reaction.explanation}\n`
            : 'No Reaction Observed.\n') +
          '--------------------------------------------------'
      )
      .join('\n\n');

    navigator.clipboard.writeText(reportText);
    alert(hinglishMode ? 'Lab Report Clipboard par copy ho gaya!' : 'Lab Report copied to clipboard!');
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center space-x-2">
          <BookOpen className="w-5 h-5 text-emerald-400" />
          <h2 className="text-base font-bold text-white uppercase tracking-wider">
            {hinglishMode ? 'Lab Journal & Reaction Logs' : 'Laboratory Journal & Reaction Logs'}
          </h2>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleCopyReport}
            disabled={entries.length === 0}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-950 hover:bg-emerald-900 border border-emerald-700 text-emerald-300 rounded-xl text-xs font-semibold transition-all disabled:opacity-40"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>{hinglishMode ? 'Copy Report' : 'Export Report'}</span>
          </button>

          <button
            onClick={onClearJournal}
            disabled={entries.length === 0}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 rounded-xl text-xs font-semibold transition-all disabled:opacity-40"
          >
            {hinglishMode ? 'Journal Saaf Karein' : 'Clear History'}
          </button>
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="text-center py-12 text-slate-500 text-xs">
          <BookOpen className="w-10 h-10 mx-auto mb-3 opacity-30 text-emerald-400" />
          <p className="font-semibold">{hinglishMode ? 'Abhi tak koi reaction record nahi hui hai.' : 'No lab entries recorded yet.'}</p>
          <p className="text-[11px] opacity-70 mt-1">
            {hinglishMode ? 'Lab Beaker me chemicals milaayein aur reactions dekhein!' : 'Mix chemicals in the lab beaker to generate reaction logs!'}
          </p>
        </div>
      ) : (
        <div className="space-y-3 max-h-[460px] overflow-y-auto pr-2">
          {entries.map((entry, idx) => (
            <div
              key={entry.id}
              className="bg-slate-950 border border-slate-800 rounded-2xl p-4 shadow-lg space-y-2 hover:border-emerald-500/40 transition-all"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-slate-400 border-b border-slate-800/80 pb-2">
                <span className="text-emerald-400 font-bold flex items-center space-x-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Entry #{entries.length - idx} • {entry.timestamp}</span>
                </span>
                <div className="flex items-center space-x-3 text-[11px]">
                  <span>Temp: {entry.temperature.toFixed(1)}°C</span>
                  <span>pH: {entry.pH.toFixed(1)}</span>
                </div>
              </div>

              {/* Added Reagents list */}
              <div className="text-xs text-slate-300">
                <span className="font-bold text-slate-400 mr-2">{hinglishMode ? 'Inputs:' : 'Components:'}</span>
                {entry.inputs.map((inp, i) => (
                  <span key={i} className="inline-block bg-slate-900 border border-slate-800 rounded-lg px-2 py-0.5 mr-1 font-mono text-[11px]">
                    {inp.amount} {inp.name} ({inp.formula})
                  </span>
                ))}
              </div>

              {/* Reaction Info */}
              {entry.reaction && entry.reaction.occurs ? (
                <div className="bg-emerald-950/40 border border-emerald-800/50 rounded-xl p-3 text-xs space-y-1">
                  <div className="font-bold text-emerald-300 flex items-center space-x-2">
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    <span>{entry.reaction.reactionType}</span>
                  </div>
                  <div className="font-mono text-xs text-slate-100 font-bold bg-slate-900 px-2 py-1 rounded border border-slate-800">
                    {entry.reaction.balancedEquation}
                  </div>
                  <p className="text-slate-300 text-[11px] pt-1">
                    {hinglishMode ? entry.reaction.hinglishExplanation : entry.reaction.explanation}
                  </p>
                </div>
              ) : (
                <div className="text-[11px] text-slate-500 italic bg-slate-900/50 p-2 rounded-xl">
                  {hinglishMode ? 'Koi rasayanik abhikriya (reaction) nahi hui.' : 'No chemical reaction occurred between components.'}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
