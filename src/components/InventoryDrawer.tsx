import React, { useState } from 'react';
import { REAGENTS_DATABASE } from '../data/reagents';
import { PERIODIC_TABLE_ELEMENTS } from '../data/elements';
import { Reagent, ElementData } from '../types';
import { Molecule3DViewer } from './Molecule3DViewer';
import { Search, Plus, AlertTriangle, Droplets, FlaskConical, TestTube, Sparkles, Sliders, Box } from 'lucide-react';

interface InventoryDrawerProps {
  onAddReagent: (reagent: Reagent, amount: number, concentration?: number) => void;
  onAddElement: (element: ElementData, amount: number) => void;
  hinglishMode: boolean;
}

export const InventoryDrawer: React.FC<InventoryDrawerProps> = ({
  onAddReagent,
  onAddElement,
  hinglishMode,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedItem, setSelectedItem] = useState<{ type: 'reagent' | 'element'; data: Reagent | ElementData } | null>(null);
  const [dispenseAmount, setDispenseAmount] = useState<number>(30); // mL or grams
  const [dispenseMolar, setDispenseMolar] = useState<number>(1.0); // Molar

  const categories = [
    { id: 'all', label: hinglishMode ? 'Sabhi Chemicals' : 'All Chemicals' },
    { id: 'acid', label: hinglishMode ? 'Acids (Tezaab)' : 'Acids' },
    { id: 'base', label: hinglishMode ? 'Bases (Kshar)' : 'Bases' },
    { id: 'salt', label: hinglishMode ? 'Salts (Namak)' : 'Salts & Reagents' },
    { id: 'indicator', label: hinglishMode ? 'Indicators' : 'Indicators' },
    { id: 'metal', label: hinglishMode ? 'Dhaatu (Metals)' : 'Metals & Solids' },
    { id: 'element', label: hinglishMode ? 'Periodic Elements' : 'Periodic Table' },
  ];

  // Filter reagents
  const filteredReagents = REAGENTS_DATABASE.filter((r) => {
    const matchesCat = activeCategory === 'all' || r.category === activeCategory;
    const matchesQuery =
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.formula.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.nameHindi && r.nameHindi.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesQuery;
  });

  // Filter elements
  const filteredElements = PERIODIC_TABLE_ELEMENTS.filter((e) => {
    const matchesCat = activeCategory === 'all' || activeCategory === 'element';
    const matchesQuery =
      e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.symbol.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesQuery;
  });

  const handleDispense = () => {
    if (!selectedItem) return;
    if (selectedItem.type === 'reagent') {
      onAddReagent(selectedItem.data as Reagent, dispenseAmount, dispenseMolar);
    } else {
      onAddElement(selectedItem.data as ElementData, dispenseAmount);
    }
    setSelectedItem(null);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 shadow-2xl flex flex-col h-[500px]">
      {/* Header & Search */}
      <div className="flex items-center justify-between mb-3 gap-2">
        <div className="flex items-center space-x-2">
          <FlaskConical className="w-5 h-5 text-cyan-400" />
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">
            {hinglishMode ? 'Chemical Shelf' : 'Chemical Reagents Inventory'}
          </h2>
        </div>

        <div className="relative flex-1 max-w-xs">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder={hinglishMode ? 'Search chemical or formula...' : 'Search chemical formula...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center space-x-1.5 overflow-x-auto pb-2 scrollbar-none mb-2 border-b border-slate-800/80">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeCategory === cat.id
                ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30'
                : 'bg-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-700'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Chemical Grid List */}
      <div className="flex-1 overflow-y-auto pr-1 space-y-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
        {/* REAGENTS LIST */}
        {activeCategory !== 'element' &&
          filteredReagents.map((reagent) => (
            <div
              key={reagent.id}
              draggable={true}
              onDragStart={(e) => {
                e.dataTransfer.setData('application/json', JSON.stringify({ item: reagent, type: 'reagent' }));
              }}
              onClick={() => setSelectedItem({ type: 'reagent', data: reagent })}
              className="bg-slate-950/80 hover:bg-slate-800/90 border border-slate-800 hover:border-cyan-500/50 p-2.5 rounded-2xl cursor-grab active:cursor-grabbing transition-all group flex items-start justify-between"
            >
              <div className="flex items-center space-x-2.5">
                {/* Formula Color / Image Circle */}
                <div className="relative w-10 h-10 rounded-xl border border-white/20 overflow-hidden flex-shrink-0 flex items-center justify-center bg-slate-900 shadow-inner">
                  {reagent.imageUrl ? (
                    <img
                      src={reagent.imageUrl}
                      alt={reagent.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div
                      className="w-full h-full flex items-center justify-center font-mono font-bold text-xs"
                      style={{
                        backgroundColor: reagent.color !== '#FFFFFF' && reagent.color !== '#F8FAFC' ? reagent.color : '#334155',
                        color: '#FFFFFF',
                      }}
                    >
                      {reagent.formula.slice(0, 3)}
                    </div>
                  )}
                  <span className="absolute bottom-0 right-0 bg-slate-950/80 text-[8px] font-mono font-bold text-cyan-400 px-1 rounded-tl">
                    3D
                  </span>
                </div>

                <div>
                  <div className="flex items-center space-x-1.5">
                    <span className="text-xs font-bold text-slate-200 group-hover:text-cyan-300">
                      {reagent.formula}
                    </span>
                    <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded uppercase font-semibold">
                      {reagent.state}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 truncate max-w-[140px]">
                    {hinglishMode && reagent.nameHindi ? reagent.nameHindi : reagent.name}
                  </div>
                </div>
              </div>

              {/* Hazard Icons & Add Button */}
              <div className="flex items-center space-x-1">
                {reagent.hazards.includes('corrosive') && (
                  <span className="text-rose-400 text-[10px] bg-rose-950 p-1 rounded" title="Corrosive">
                    ⚠️
                  </span>
                )}
                {reagent.hazards.includes('explosive') && (
                  <span className="text-amber-400 text-[10px] bg-amber-950 p-1 rounded" title="Explosive">
                    💥
                  </span>
                )}
                <button className="p-1.5 rounded-lg bg-cyan-950 text-cyan-400 group-hover:bg-cyan-600 group-hover:text-white transition-all">
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}

        {/* ELEMENTS LIST */}
        {(activeCategory === 'all' || activeCategory === 'element') &&
          filteredElements.map((elem) => (
            <div
              key={elem.number}
              draggable={true}
              onDragStart={(e) => {
                e.dataTransfer.setData('application/json', JSON.stringify({ item: elem, type: 'element' }));
              }}
              onClick={() => setSelectedItem({ type: 'element', data: elem })}
              className="bg-slate-950/80 hover:bg-slate-800/90 border border-slate-800 hover:border-purple-500/50 p-2.5 rounded-2xl cursor-grab active:cursor-grabbing transition-all group flex items-start justify-between"
            >
              <div className="flex items-center space-x-2.5">
                <div
                  className="w-9 h-9 rounded-xl border border-white/20 flex flex-col items-center justify-center font-bold text-xs shadow-inner"
                  style={{ backgroundColor: elem.color, color: '#0F172A' }}
                >
                  <span className="text-[9px] font-mono leading-none">{elem.number}</span>
                  <span className="text-xs font-black">{elem.symbol}</span>
                </div>

                <div>
                  <div className="text-xs font-bold text-slate-200 group-hover:text-purple-300">
                    {elem.name}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {elem.category} • {elem.mass} u
                  </div>
                </div>
              </div>

              <button className="p-1.5 rounded-lg bg-purple-950 text-purple-400 group-hover:bg-purple-600 group-hover:text-white transition-all">
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
      </div>

      {/* DISPENSE QUANTITY SLIDER MODAL */}
      {selectedItem && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-5 max-w-md w-full shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
              <div className="flex items-center space-x-3">
                <div
                  className="w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-sm"
                  style={{
                    backgroundColor:
                      selectedItem.type === 'reagent'
                        ? (selectedItem.data as Reagent).color !== '#FFFFFF'
                          ? (selectedItem.data as Reagent).color
                          : '#334155'
                        : (selectedItem.data as ElementData).color,
                    color: '#FFFFFF',
                  }}
                >
                  {selectedItem.type === 'reagent'
                    ? (selectedItem.data as Reagent).formula
                    : (selectedItem.data as ElementData).symbol}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">
                    {selectedItem.data.name}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {hinglishMode ? 'Kitna chemical beker me daalna hai?' : 'Set quantity to dispense'}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedItem(null)}
                className="text-slate-400 hover:text-white text-xs px-2 py-1 rounded-lg bg-slate-800"
              >
                ✕
              </button>
            </div>

            {/* 3D MOLECULAR & WIKIPEDIA REAL SAMPLE IMAGE VIEWER */}
            <div className="mb-4">
              <Molecule3DViewer
                formula={selectedItem.type === 'reagent' ? (selectedItem.data as Reagent).formula : (selectedItem.data as ElementData).symbol}
                name={selectedItem.data.name}
                imageUrl={selectedItem.data.imageUrl}
                structure3D={selectedItem.data.structure3D}
                hinglishMode={hinglishMode}
              />
            </div>

            {/* Quantity Slider */}
            <div className="space-y-4 mb-6">
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-300 mb-1.5">
                  <span>{hinglishMode ? 'Maatra (Amount)' : 'Volume / Mass'}</span>
                  <span className="text-cyan-400">{dispenseAmount} mL / g</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="150"
                  step="5"
                  value={dispenseAmount}
                  onChange={(e) => setDispenseAmount(Number(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                />
              </div>

              {selectedItem.type === 'reagent' && (selectedItem.data as Reagent).category === 'acid' && (
                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-300 mb-1.5">
                    <span>{hinglishMode ? 'Concentration (Saandrata)' : 'Concentration (Molar)'}</span>
                    <span className="text-amber-400">{dispenseMolar.toFixed(1)} M</span>
                  </div>
                  <input
                    type="range"
                    min="0.1"
                    max="5.0"
                    step="0.1"
                    value={dispenseMolar}
                    onChange={(e) => setDispenseMolar(Number(e.target.value))}
                    className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                  />
                </div>
              )}

              {/* Description box */}
              <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800 text-xs text-slate-300">
                {hinglishMode
                  ? (selectedItem.data as Reagent).descriptionHinglish || selectedItem.data.summary
                  : selectedItem.data.description || selectedItem.data.summary}
              </div>
            </div>

            {/* Confirm Dispense Button */}
            <button
              onClick={handleDispense}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/20 active:scale-98 transition-all"
            >
              {hinglishMode ? 'Beaker Me Daalein (Add to Vessel)' : 'Dispense Into Vessel'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
