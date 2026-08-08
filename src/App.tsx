import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Lab3DVessel } from './components/Lab3DVessel';
import { InventoryDrawer } from './components/InventoryDrawer';
import { ControlsPanel } from './components/ControlsPanel';
import { PeriodicTableModal } from './components/PeriodicTableModal';
import { LabJournal } from './components/LabJournal';
import { GuidedExperiments } from './components/GuidedExperiments';
import { AITutorModal } from './components/AITutorModal';
import { SafetyBanner } from './components/SafetyBanner';
import { ChemicalRecipeCard } from './components/ChemicalRecipeCard';
import { VesselContentsItem, VesselType, ReactionResult, JournalEntry, Reagent, ElementData, LabExperiment } from './types';
import { matchLocalReaction } from './data/reactions';
import { REAGENTS_DATABASE } from './data/reagents';
import { labAudio } from './utils/audio';
import { Sparkles, FlaskConical, Bot, RefreshCw, Layers, AlertTriangle, ShieldAlert } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'workbench' | 'experiments' | 'periodic_table' | 'journal' | 'tutor'>('workbench');
  const [hinglishMode, setHinglishMode] = useState<boolean>(true); // Default to Hinglish for Indian students!
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Vessel State
  const [vesselType, setVesselType] = useState<VesselType>('beaker_250');
  const [contents, setContents] = useState<VesselContentsItem[]>([]);
  const [temperature, setTemperature] = useState<number>(25.0); // °C
  const [pH, setPH] = useState<number>(7.0);
  const [isHeating, setIsHeating] = useState<boolean>(false);
  const [isStirring, setIsStirring] = useState<boolean>(false);
  const [currentReaction, setCurrentReaction] = useState<ReactionResult | null>(null);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [isPredictingAI, setIsPredictingAI] = useState<boolean>(false);

  // Sync sound setting
  useEffect(() => {
    labAudio.soundEnabled = soundEnabled;
  }, [soundEnabled]);

  // Bunsen Burner heating loop effect
  useEffect(() => {
    let timer: any;
    if (isHeating) {
      labAudio.playFlameIgnite();
      timer = setInterval(() => {
        setTemperature((prev) => {
          const nextTemp = Math.min(1000, prev + 2.5);
          evaluateReactions(contents, true, nextTemp);
          return nextTemp;
        });
      }, 500);
    } else {
      timer = setInterval(() => {
        setTemperature((prev) => (prev > 25.0 ? Math.max(25.0, prev - 0.8) : 25.0));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isHeating, contents]);

  // Evaluate Reactions whenever contents change
  const evaluateReactions = async (items: VesselContentsItem[], heating: boolean, currentTemp: number) => {
    if (items.length === 0) {
      setCurrentReaction(null);
      setPH(7.0);
      return;
    }

    const reagentIds = items.map((i) => i.reagentId);

    // 1. Try Local Fast Rule Engine First
    const localMatch = matchLocalReaction(reagentIds, heating, currentTemp);

    if (localMatch) {
      setCurrentReaction(localMatch);
      if (localMatch.thermodynamics.temperatureDelta !== 0) {
        setTemperature((prev) => Math.min(1000, Math.max(0, prev + localMatch.thermodynamics.temperatureDelta)));
      }
      setPH(localMatch.thermodynamics.finalpH);

      if (localMatch.visuals.isExplosive) {
        labAudio.playExplosion();
      } else if (localMatch.visuals.hasBubbles) {
        labAudio.playBubbling();
      } else {
        labAudio.playSuccessChime();
      }

      logJournalEntry(items, currentTemp, localMatch.thermodynamics.finalpH, localMatch);
      return;
    }

    // Single reagent default pH calculation
    if (items.length === 1) {
      const singleItem = items[0];
      const matchReagent = REAGENTS_DATABASE.find((r) => r.id === singleItem.reagentId);
      if (matchReagent && matchReagent.pH !== undefined) {
        setPH(matchReagent.pH);
      }
      setCurrentReaction(null);
      return;
    }

    // 2. Fallback AI / Server Call
    if (items.length >= 2) {
      setIsPredictingAI(true);
      try {
        const res = await fetch('/api/predict-reaction', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chemicals: items.map((i) => ({ name: i.name, formula: i.formula, amount: i.amount })),
            temperature: currentTemp,
            isHeating: heating,
            currentpH: pH,
          }),
        });

        if (res.ok) {
          const aiResult = await res.json();
          if (aiResult.fallback || aiResult.error) {
            // Local fallback already handled
          } else {
            setCurrentReaction(aiResult);
            if (aiResult.thermodynamics?.temperatureDelta !== 0) {
              setTemperature((prev) => Math.min(1000, Math.max(0, prev + aiResult.thermodynamics.temperatureDelta)));
            }
            if (aiResult.thermodynamics?.finalpH !== undefined) {
              setPH(aiResult.thermodynamics.finalpH);
            }
            logJournalEntry(items, currentTemp, aiResult.thermodynamics?.finalpH || pH, aiResult);
          }
        }
      } catch (err) {
        console.warn('AI reaction prediction fallback:', err);
      } finally {
        setIsPredictingAI(false);
      }
    }
  };

  // Log to Journal Helper
  const logJournalEntry = (items: VesselContentsItem[], temp: number, currentpH: number, rx?: ReactionResult) => {
    const newEntry: JournalEntry = {
      id: Date.now().toString(),
      timestamp: new Date().toLocaleTimeString(),
      inputs: items.map((i) => ({ name: i.name, formula: i.formula, amount: `${i.amount} mL/g` })),
      temperature: temp,
      pH: currentpH,
      reaction: rx || undefined,
    };

    setJournalEntries((prev) => [newEntry, ...prev]);
  };

  // Add Reagent Handler
  const handleAddReagent = (reagent: Reagent, amount: number, concentration?: number) => {
    labAudio.playPourLiquid();
    const newItem: VesselContentsItem = {
      reagentId: reagent.id,
      name: reagent.name,
      formula: reagent.formula,
      amount,
      concentration,
      state: reagent.state,
      color: reagent.color,
      molarMass: reagent.molarMass,
    };

    const newContents = [...contents, newItem];
    setContents(newContents);
    evaluateReactions(newContents, isHeating, temperature);
  };

  // Add Element Handler
  const handleAddElement = (element: ElementData, amount: number) => {
    labAudio.playGlassClink();
    const newItem: VesselContentsItem = {
      reagentId: element.symbol.toLowerCase(),
      name: element.name,
      formula: element.symbol,
      amount,
      state: element.phase,
      color: element.color,
      molarMass: element.mass,
    };

    const newContents = [...contents, newItem];
    setContents(newContents);
    evaluateReactions(newContents, isHeating, temperature);
  };

  // Add Water Handler
  const handleAddWater = () => {
    labAudio.playPourLiquid();
    const waterReagent = REAGENTS_DATABASE.find((r) => r.id === 'water');
    if (waterReagent) {
      handleAddReagent(waterReagent, 30);
    }
  };

  // Filter Precipitate
  const handleFilterPrecipitate = () => {
    labAudio.playGlassClink();
    if (currentReaction) {
      setCurrentReaction({
        ...currentReaction,
        visuals: {
          ...currentReaction.visuals,
          precipitateColor: null,
          precipitateHex: null,
        },
      });
    }
  };

  // Clean & Reset Vessel
  const handleResetVessel = () => {
    labAudio.playGlassClink();
    setContents([]);
    setTemperature(25.0);
    setPH(7.0);
    setIsHeating(false);
    setIsStirring(false);
    setCurrentReaction(null);
  };

  // Load Guided Experiment
  const handleLoadExperiment = (exp: LabExperiment) => {
    handleResetVessel();
    const initialItems: VesselContentsItem[] = [];

    exp.initialSetup.reagents.forEach((r) => {
      const matchR = REAGENTS_DATABASE.find((dbR) => dbR.id === r.id);
      if (matchR) {
        initialItems.push({
          reagentId: matchR.id,
          name: matchR.name,
          formula: matchR.formula,
          amount: r.amount,
          state: matchR.state,
          color: matchR.color,
          molarMass: matchR.molarMass,
        });
      }
    });

    setContents(initialItems);
    evaluateReactions(initialItems, false, 25.0);
    setActiveTab('workbench');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col antialiased selection:bg-cyan-500 selection:text-slate-950">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        hinglishMode={hinglishMode}
        setHinglishMode={setHinglishMode}
        soundEnabled={soundEnabled}
        setSoundEnabled={setSoundEnabled}
        onResetLab={handleResetVessel}
        hasReactionOccurred={Boolean(currentReaction && currentReaction.occurs)}
        isExplosive={Boolean(currentReaction && currentReaction.visuals.isExplosive)}
      />

      {/* Main Body Stage */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-6 space-y-4">
        {/* Real-time Safety Banner */}
        <SafetyBanner
          contents={contents}
          reaction={currentReaction}
          hinglishMode={hinglishMode}
        />

        {/* WORKBENCH MODE */}
        {activeTab === 'workbench' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* LEFT COLUMN: 3D Vessel Stage */}
              <div className="lg:col-span-7 flex flex-col space-y-4">
                <div className="relative">
                  <Lab3DVessel
                    vesselType={vesselType}
                    contents={contents}
                    temperature={temperature}
                    pH={pH}
                    isHeating={isHeating}
                    isStirring={isStirring}
                    reaction={currentReaction}
                    hinglishMode={hinglishMode}
                    onDropChemical={(data) => {
                      if (data.type === 'reagent') {
                        handleAddReagent(data.item, 25);
                      } else if (data.type === 'element') {
                        handleAddElement(data.item, 20);
                      }
                    }}
                  />

                  {isPredictingAI && (
                    <div className="absolute top-16 right-6 bg-purple-950/90 border border-purple-500 text-purple-200 text-xs px-3 py-1.5 rounded-2xl flex items-center space-x-2 shadow-xl backdrop-blur-md animate-pulse z-30">
                      <Sparkles className="w-4 h-4 text-purple-400 animate-spin" />
                      <span className="font-bold">
                        {hinglishMode ? 'AI Reaction Calculate Ho Raha Hai...' : 'Calculating Reaction...'}
                      </span>
                    </div>
                  )}
                </div>

                {/* ABHI KYA HAI & KYA BAN RAHA HAI - REAL-TIME WARNING & STATUS BOX */}
                <div className="bg-slate-900/90 border border-amber-500/40 rounded-3xl p-4 shadow-xl backdrop-blur-md space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <div className="flex items-center space-x-2">
                      <AlertTriangle className="w-5 h-5 text-amber-400 animate-pulse" />
                      <span className="font-extrabold text-xs uppercase tracking-wider text-amber-300">
                        {hinglishMode ? 'Lab Warning & Real-time Status' : 'Real-time Lab Status & Safety Alert'}
                      </span>
                    </div>
                    <span className="text-[10px] bg-amber-950 text-amber-300 border border-amber-800 px-2.5 py-0.5 rounded-full font-bold">
                      {contents.length} {hinglishMode ? 'Chemicals Present' : 'Active Chemicals'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    {/* ABHI KYA HAI (CURRENT CONTENTS) */}
                    <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-2xl">
                      <div className="font-bold text-cyan-400 mb-1 flex items-center space-x-1.5">
                        <FlaskConical className="w-4 h-4" />
                        <span>{hinglishMode ? '🧪 Abhi Beaker Me Kya Hai?' : '🧪 Current Mixture Contents'}</span>
                      </div>
                      {contents.length === 0 ? (
                        <p className="text-slate-400 text-[11px] italic">
                          {hinglishMode ? 'Beaker khali hai. Shelf se chemical drag karke ya click karke daalein.' : 'Beaker is empty. Add or drag chemicals from shelf.'}
                        </p>
                      ) : (
                        <ul className="space-y-1">
                          {contents.map((item, idx) => (
                            <li key={idx} className="flex items-center justify-between text-slate-300 font-mono text-[11px]">
                              <span>• {item.name} ({item.formula})</span>
                              <span className="text-cyan-300 font-bold">{item.amount} mL/g</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {/* KYA BAN RAHA HAI (PRODUCTS / REACTION) */}
                    <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-2xl">
                      <div className="font-bold text-emerald-400 mb-1 flex items-center space-x-1.5">
                        <Sparkles className="w-4 h-4" />
                        <span>{hinglishMode ? '⚡ Kya Ban Raha Hai (Reaction & Product)?' : '⚡ Formed Products & Reaction'}</span>
                      </div>
                      {currentReaction && currentReaction.occurs ? (
                        <div className="space-y-1">
                          <div className="font-mono text-cyan-300 font-bold text-[11px]">
                            {currentReaction.balancedEquation}
                          </div>
                          <div className="text-slate-300 text-[11px] font-medium">
                            {hinglishMode ? currentReaction.hinglishExplanation : currentReaction.explanation}
                          </div>
                        </div>
                      ) : (
                        <p className="text-slate-400 text-[11px]">
                          {contents.length > 0
                            ? (hinglishMode ? 'Saadhaaran physical ghol/mixture hai. Koi teevra chemical badlaav nahi.' : 'Homogeneous solution mixture. No intense reaction.')
                            : (hinglishMode ? 'Koi reaction nahi ho raha (Khali Beaker).' : 'No reaction active.')}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* SAFETY WARNING ALERTS */}
                  <div className="bg-rose-950/40 border border-rose-800/60 p-2.5 rounded-2xl text-[11px] text-rose-200 flex items-center space-x-2">
                    <ShieldAlert className="w-4 h-4 text-rose-400 flex-shrink-0" />
                    <div>
                      <span className="font-bold text-rose-300">{hinglishMode ? 'Savdhaani Warning: ' : 'Safety Alert: '}</span>
                      {pH < 3 ? (hinglishMode ? 'Teekshna Tezaab (Strong Acid pH < 3)! Direct skin contact se bachein.' : 'Strong Acid Alert (pH < 3)! Handle with extreme care.') :
                       pH > 11 ? (hinglishMode ? 'Prabal Kshar (Strong Base pH > 11)! Corrosive solution.' : 'Strong Base Alert (pH > 11)! Corrosive solution.') :
                       temperature > 70 ? (hinglishMode ? 'Uttejit Taapman (>70°C)! Beaker ko haath se na chhuyein.' : 'High Temperature Alert (>70°C)! Do not touch beaker.') :
                       (hinglishMode ? 'Lab me hamesha safety goggles and gloves ka prayog karein.' : 'Always wear eye protection and gloves in lab.')}
                    </div>
                  </div>
                </div>

                {/* Equipment Controls */}
                <ControlsPanel
                  vesselType={vesselType}
                  setVesselType={setVesselType}
                  isHeating={isHeating}
                  setIsHeating={setIsHeating}
                  isStirring={isStirring}
                  setIsStirring={setIsStirring}
                  onAddWater={handleAddWater}
                  onFilterPrecipitate={handleFilterPrecipitate}
                  onResetVessel={handleResetVessel}
                  onTriggerReactionCheck={() => evaluateReactions(contents, isHeating, temperature)}
                  hinglishMode={hinglishMode}
                  hasPrecipitate={Boolean(currentReaction?.visuals?.precipitateColor)}
                />
              </div>

              {/* RIGHT COLUMN: Reagents & Chemicals Inventory Shelf */}
              <div className="lg:col-span-5 flex flex-col space-y-4">
                <InventoryDrawer
                  onAddReagent={handleAddReagent}
                  onAddElement={handleAddElement}
                  hinglishMode={hinglishMode}
                />
              </div>
            </div>

            {/* DYNAMIC CHEMICAL RECIPE & FORMULA CARD */}
            <ChemicalRecipeCard
              contents={contents}
              reaction={currentReaction}
              temperature={temperature}
              pH={pH}
              isHeating={isHeating}
              isStirring={isStirring}
              hinglishMode={hinglishMode}
            />
          </div>
        )}

        {/* GUIDED EXPERIMENTS LAB MODE */}
        {activeTab === 'experiments' && (
          <GuidedExperiments
            onLoadExperiment={handleLoadExperiment}
            hinglishMode={hinglishMode}
          />
        )}

        {/* PERIODIC TABLE MODE */}
        {activeTab === 'periodic_table' && (
          <PeriodicTableModal
            onSelectElement={(elem) => {
              handleAddElement(elem, 20);
              setActiveTab('workbench');
            }}
            hinglishMode={hinglishMode}
          />
        )}

        {/* LAB JOURNAL & LOGS */}
        {activeTab === 'journal' && (
          <LabJournal
            entries={journalEntries}
            hinglishMode={hinglishMode}
            onClearJournal={() => setJournalEntries([])}
          />
        )}

        {/* AI CHEMISTRY PROFESSOR / TUTOR */}
        {activeTab === 'tutor' && (
          <AITutorModal hinglishMode={hinglishMode} />
        )}
      </main>

      {/* Footer with requested copyright */}
      <footer className="border-t border-slate-900 bg-slate-950 py-5 text-center text-xs text-slate-400">
        <p className="font-bold text-amber-400">
          Copyright © RLV NEXUS BY LOVE VAIDYA
        </p>
      </footer>
    </div>
  );
}

