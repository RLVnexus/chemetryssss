import React from 'react';
import { FlaskConical, Atom, BookOpen, Sparkles, Volume2, VolumeX, Globe, AlertTriangle, RefreshCw } from 'lucide-react';

interface NavbarProps {
  activeTab: 'workbench' | 'experiments' | 'periodic_table' | 'journal' | 'tutor';
  setActiveTab: (tab: 'workbench' | 'experiments' | 'periodic_table' | 'journal' | 'tutor') => void;
  hinglishMode: boolean;
  setHinglishMode: (val: boolean) => void;
  soundEnabled: boolean;
  setSoundEnabled: (val: boolean) => void;
  onResetLab: () => void;
  hasReactionOccurred: boolean;
  isExplosive: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  hinglishMode,
  setHinglishMode,
  soundEnabled,
  setSoundEnabled,
  onResetLab,
  hasReactionOccurred,
  isExplosive,
}) => {
  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-40 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Title */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('workbench')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <FlaskConical className="w-6 h-6 text-white animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-lg bg-gradient-to-r from-cyan-400 via-teal-300 to-indigo-300 bg-clip-text text-transparent">
                  ChemStudio 3D
                </span>
                <span className="text-[10px] font-semibold tracking-wide bg-cyan-950 text-cyan-400 border border-cyan-800 px-2 py-0.5 rounded-full uppercase">
                  Virtual Lab
                </span>
              </div>
              <p className="text-[11px] text-amber-400 font-semibold hidden sm:block">
                RLV NEXUS BY LOVE VAIDYA
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2 bg-slate-950/80 p-1.5 rounded-2xl border border-slate-800/80">
            <button
              id="nav-workbench"
              onClick={() => setActiveTab('workbench')}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-medium transition-all ${
                activeTab === 'workbench'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <FlaskConical className="w-4 h-4 text-cyan-400" />
              <span>{hinglishMode ? 'Lab Workbench' : 'Workbench'}</span>
              {hasReactionOccurred && (
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              )}
            </button>

            <button
              id="nav-experiments"
              onClick={() => setActiveTab('experiments')}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-medium transition-all ${
                activeTab === 'experiments'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>{hinglishMode ? 'Lab Challenges' : 'Guided Labs'}</span>
            </button>

            <button
              id="nav-periodic"
              onClick={() => setActiveTab('periodic_table')}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-medium transition-all ${
                activeTab === 'periodic_table'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Atom className="w-4 h-4 text-purple-400" />
              <span>{hinglishMode ? 'Periodic Table' : 'Periodic Table'}</span>
            </button>

            <button
              id="nav-journal"
              onClick={() => setActiveTab('journal')}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-medium transition-all ${
                activeTab === 'journal'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <BookOpen className="w-4 h-4 text-emerald-400" />
              <span>{hinglishMode ? 'Lab Journal' : 'Journal'}</span>
            </button>

            <button
              id="nav-tutor"
              onClick={() => setActiveTab('tutor')}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-medium transition-all ${
                activeTab === 'tutor'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-purple-600/30 font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Sparkles className="w-4 h-4 text-cyan-300 animate-spin" />
              <span>{hinglishMode ? 'AI Chemistry Prof.' : 'AI Tutor'}</span>
            </button>
          </nav>

          {/* Action Buttons & Switches */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Warning Indicator */}
            {isExplosive && (
              <div className="flex items-center space-x-1.5 bg-rose-950/80 border border-rose-600 text-rose-300 px-2.5 py-1 rounded-lg text-xs font-semibold animate-bounce">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                <span className="hidden sm:inline">HAZARD!</span>
              </div>
            )}

            {/* Reset Lab Button */}
            <button
              id="btn-reset-lab"
              onClick={onResetLab}
              title="Clean & Reset Lab Beaker"
              className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 px-3 py-1.5 rounded-xl text-xs font-medium transition-all active:scale-95"
            >
              <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">{hinglishMode ? 'Reset Beaker' : 'Clean Vessel'}</span>
            </button>

            {/* Language Switch */}
            <button
              id="btn-toggle-language"
              onClick={() => setHinglishMode(!hinglishMode)}
              className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-2.5 py-1.5 rounded-xl text-xs font-medium border border-slate-700 transition-all"
              title="Switch Language Mode"
            >
              <Globe className="w-3.5 h-3.5 text-indigo-400" />
              <span className="font-bold">{hinglishMode ? 'Hinglish' : 'ENG'}</span>
            </button>

            {/* Sound Toggle */}
            <button
              id="btn-toggle-sound"
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`p-2 rounded-xl text-xs border transition-all ${
                soundEnabled
                  ? 'bg-cyan-950/80 border-cyan-800 text-cyan-400'
                  : 'bg-slate-800 border-slate-700 text-slate-500'
              }`}
              title={soundEnabled ? 'Mute Sounds' : 'Enable Lab Audio'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Subnav */}
        <div className="flex md:hidden items-center justify-around py-2 border-t border-slate-800/80 text-xs overflow-x-auto gap-1">
          <button
            onClick={() => setActiveTab('workbench')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${
              activeTab === 'workbench' ? 'bg-blue-600 text-white font-semibold' : 'text-slate-400'
            }`}
          >
            🧪 Lab Stage
          </button>
          <button
            onClick={() => setActiveTab('experiments')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${
              activeTab === 'experiments' ? 'bg-blue-600 text-white font-semibold' : 'text-slate-400'
            }`}
          >
            🎯 Challenges
          </button>
          <button
            onClick={() => setActiveTab('periodic_table')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${
              activeTab === 'periodic_table' ? 'bg-blue-600 text-white font-semibold' : 'text-slate-400'
            }`}
          >
            ⚛️ Elements
          </button>
          <button
            onClick={() => setActiveTab('journal')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${
              activeTab === 'journal' ? 'bg-blue-600 text-white font-semibold' : 'text-slate-400'
            }`}
          >
            📖 Journal
          </button>
          <button
            onClick={() => setActiveTab('tutor')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${
              activeTab === 'tutor' ? 'bg-purple-600 text-white font-semibold' : 'text-slate-400'
            }`}
          >
            🎓 AI Tutor
          </button>
        </div>
      </div>
    </header>
  );
};
