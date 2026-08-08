import React, { useState } from 'react';
import { PERIODIC_TABLE_ELEMENTS } from '../data/elements';
import { ElementData } from '../types';
import { Atom, Plus, Sparkles, ShieldAlert, Zap, Search } from 'lucide-react';

interface PeriodicTableModalProps {
  onSelectElement: (element: ElementData) => void;
  hinglishMode: boolean;
}

export const PeriodicTableModal: React.FC<PeriodicTableModalProps> = ({
  onSelectElement,
  hinglishMode,
}) => {
  const [selectedElement, setSelectedElement] = useState<ElementData | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const categoryColors: Record<string, string> = {
    alkali: 'bg-rose-900/60 border-rose-500/80 text-rose-200',
    alkaline: 'bg-amber-900/60 border-amber-500/80 text-amber-200',
    transition: 'bg-blue-900/60 border-blue-500/80 text-blue-200',
    'post-transition': 'bg-teal-900/60 border-teal-500/80 text-teal-200',
    metalloid: 'bg-emerald-900/60 border-emerald-500/80 text-emerald-200',
    nonmetal: 'bg-cyan-900/60 border-cyan-500/80 text-cyan-200',
    halogen: 'bg-yellow-900/60 border-yellow-500/80 text-yellow-200',
    noble: 'bg-purple-900/60 border-purple-500/80 text-purple-200',
    lanthanide: 'bg-indigo-900/60 border-indigo-500/80 text-indigo-200',
    actinide: 'bg-fuchsia-900/60 border-fuchsia-500/80 text-fuchsia-200',
  };

  const filteredElements = PERIODIC_TABLE_ELEMENTS.filter((e) => {
    const matchesCat = filterCategory === 'all' || e.category === filterCategory;
    const matchesQuery =
      e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.number.toString().includes(searchQuery);
    return matchesCat && matchesQuery;
  });

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl space-y-5">
      {/* Title & Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center space-x-2">
            <Atom className="w-6 h-6 text-purple-400 animate-spin" />
            <span>{hinglishMode ? 'Interactive Periodic Table of Elements' : 'Interactive Periodic Table'}</span>
          </h2>
          <p className="text-xs text-slate-400">
            {hinglishMode
              ? 'Kisi bhi element par click karke uski electron configuration, properties aur chemistry jaanein!'
              : 'Explore elements, electron configurations, and dispense them into your virtual beaker.'}
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder={hinglishMode ? 'Element naam ya symbol...' : 'Search element or atomic no...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
          />
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none text-xs">
        <button
          onClick={() => setFilterCategory('all')}
          className={`px-3 py-1 rounded-xl font-semibold transition-all ${
            filterCategory === 'all' ? 'bg-purple-600 text-white' : 'bg-slate-800 text-slate-400'
          }`}
        >
          All
        </button>
        {Object.keys(categoryColors).map((cat) => (
          <button
            key={cat}
            onClick={() => setFilterCategory(cat)}
            className={`px-3 py-1 rounded-xl font-semibold capitalize whitespace-nowrap transition-all ${
              filterCategory === cat ? 'bg-purple-600 text-white' : 'bg-slate-800 text-slate-400'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* ELEMENTS GRID */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2.5 max-h-[420px] overflow-y-auto pr-2">
        {filteredElements.map((elem) => {
          const styleClass = categoryColors[elem.category] || 'bg-slate-800 border-slate-700 text-slate-200';
          return (
            <div
              key={elem.number}
              onClick={() => setSelectedElement(elem)}
              className={`p-2.5 rounded-2xl border cursor-pointer hover:scale-105 transition-all shadow-md flex flex-col justify-between h-24 ${styleClass}`}
            >
              <div className="flex items-center justify-between text-[10px] font-mono font-bold">
                <span>#{elem.number}</span>
                <span className="opacity-80 uppercase">{elem.phase}</span>
              </div>

              <div className="text-center my-0.5">
                <div className="text-xl font-black tracking-tight">{elem.symbol}</div>
                <div className="text-[10px] font-semibold truncate opacity-90">{elem.name}</div>
              </div>

              <div className="text-[9px] font-mono text-center opacity-70">
                {elem.mass.toFixed(2)} u
              </div>
            </div>
          );
        })}
      </div>

      {/* ELEMENT DETAIL MODAL */}
      {selectedElement && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-6 max-w-lg w-full shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between border-b border-slate-800 pb-4 mb-4">
              <div className="flex items-center space-x-4">
                <div
                  className="w-16 h-16 rounded-2xl border-2 border-white/20 flex flex-col items-center justify-center font-bold text-white shadow-xl"
                  style={{ backgroundColor: selectedElement.color, color: '#0F172A' }}
                >
                  <span className="text-xs font-mono">{selectedElement.number}</span>
                  <span className="text-2xl font-black">{selectedElement.symbol}</span>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-white">{selectedElement.name}</h3>
                  <div className="text-xs text-purple-400 capitalize font-semibold">
                    {selectedElement.category} Element • {selectedElement.phase}
                  </div>
                  <div className="text-xs font-mono text-slate-400">
                    Atomic Mass: {selectedElement.mass} u
                  </div>
                </div>
              </div>

              <button
                onClick={() => setSelectedElement(null)}
                className="text-slate-400 hover:text-white px-3 py-1 rounded-lg bg-slate-800 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            {/* Properties Grid */}
            <div className="grid grid-cols-2 gap-3 mb-4 text-xs">
              <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800">
                <div className="text-[10px] font-bold text-slate-400 uppercase">Electron Config</div>
                <div className="text-sm font-mono font-bold text-cyan-400 mt-1">
                  {selectedElement.electronConfig}
                </div>
              </div>

              <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800">
                <div className="text-[10px] font-bold text-slate-400 uppercase">Electronegativity</div>
                <div className="text-sm font-mono font-bold text-amber-400 mt-1">
                  {selectedElement.electronegativity || 'N/A'}
                </div>
              </div>
            </div>

            {/* Summary */}
            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 text-xs text-slate-300 mb-6 space-y-2">
              <div className="font-bold text-white flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-purple-400" />
                <span>{hinglishMode ? 'Rasayanik Jaankari (Summary)' : 'Element Summary'}</span>
              </div>
              <p>{hinglishMode ? selectedElement.summaryHinglish || selectedElement.summary : selectedElement.summary}</p>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-3">
              <button
                onClick={() => {
                  onSelectElement(selectedElement);
                  setSelectedElement(null);
                }}
                className="flex-1 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs rounded-2xl flex items-center justify-center space-x-2 shadow-lg shadow-purple-600/30 active:scale-98 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>{hinglishMode ? 'Lab Beaker Me Daalein' : 'Dispense Into Beaker'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
