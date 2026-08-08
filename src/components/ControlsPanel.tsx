import React, { useState, useEffect } from 'react';
import { VesselType } from '../types';
import { Flame, RotateCw, Droplet, Trash2, Filter, FlaskConical, TestTube, Scale, Sparkles, Timer, Play, Pause, RotateCcw } from 'lucide-react';

interface ControlsPanelProps {
  vesselType: VesselType;
  setVesselType: (type: VesselType) => void;
  isHeating: boolean;
  setIsHeating: (val: boolean) => void;
  isStirring: boolean;
  setIsStirring: (val: boolean) => void;
  onAddWater: () => void;
  onFilterPrecipitate: () => void;
  onResetVessel: () => void;
  onTriggerReactionCheck?: () => void;
  hinglishMode: boolean;
  hasPrecipitate: boolean;
}

export const ControlsPanel: React.FC<ControlsPanelProps> = ({
  vesselType,
  setVesselType,
  isHeating,
  setIsHeating,
  isStirring,
  setIsStirring,
  onAddWater,
  onFilterPrecipitate,
  onResetVessel,
  onTriggerReactionCheck,
  hinglishMode,
  hasPrecipitate,
}) => {
  // Countdown Timer state
  const [timerPreset, setTimerPreset] = useState<number>(10); // seconds
  const [timeLeft, setTimeLeft] = useState<number>(10);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [timerMessage, setTimerMessage] = useState<string | null>(null);

  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (isTimerRunning && timeLeft === 0) {
      setIsTimerRunning(false);
      setTimerMessage(hinglishMode ? '⏱️ Samay Poora! Reaction Auto-Checked!' : '⏱️ Timer Finished! Reaction Checked!');
      if (onTriggerReactionCheck) {
        onTriggerReactionCheck();
      }
      setTimeout(() => setTimerMessage(null), 4000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timeLeft, onTriggerReactionCheck, hinglishMode]);

  const handleStartTimer = (sec?: number) => {
    const s = sec !== undefined ? sec : timerPreset;
    setTimerPreset(s);
    setTimeLeft(s);
    setIsTimerRunning(true);
    setTimerMessage(null);
  };

  const handlePauseTimer = () => {
    setIsTimerRunning(!isTimerRunning);
  };

  const handleResetTimer = () => {
    setIsTimerRunning(false);
    setTimeLeft(timerPreset);
    setTimerMessage(null);
  };
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 shadow-xl flex flex-col space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-2">
          <FlaskConical className="w-4 h-4 text-cyan-400" />
          <span>{hinglishMode ? 'Lab Equipment Controls' : 'Equipment Controls'}</span>
        </h3>
        <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full font-semibold">
          Hardware Controls
        </span>
      </div>

      {/* Equipment Row 1: Bunsen Burner & Stirrer */}
      <div className="grid grid-cols-2 gap-3">
        {/* Bunsen Burner Toggle */}
        <button
          id="btn-bunsen-burner"
          onClick={() => setIsHeating(!isHeating)}
          className={`flex items-center justify-between p-3 rounded-2xl border transition-all ${
            isHeating
              ? 'bg-amber-950/80 border-amber-500 text-amber-200 shadow-lg shadow-amber-500/20'
              : 'bg-slate-950/80 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center space-x-2">
            <Flame className={`w-5 h-5 ${isHeating ? 'text-amber-400 animate-bounce' : 'text-slate-500'}`} />
            <div className="text-left">
              <div className="text-xs font-bold">{hinglishMode ? 'Bunsen Burner' : 'Bunsen Burner'}</div>
              <div className="text-[10px] opacity-80">{isHeating ? 'Heat Active' : 'Burner Off'}</div>
            </div>
          </div>
          <span className={`w-2.5 h-2.5 rounded-full ${isHeating ? 'bg-amber-400 animate-ping' : 'bg-slate-700'}`} />
        </button>

        {/* Magnetic Stirrer Toggle */}
        <button
          id="btn-magnetic-stirrer"
          onClick={() => setIsStirring(!isStirring)}
          className={`flex items-center justify-between p-3 rounded-2xl border transition-all ${
            isStirring
              ? 'bg-cyan-950/80 border-cyan-500 text-cyan-200 shadow-lg shadow-cyan-500/20'
              : 'bg-slate-950/80 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center space-x-2">
            <RotateCw className={`w-5 h-5 ${isStirring ? 'text-cyan-400 animate-spin' : 'text-slate-500'}`} />
            <div className="text-left">
              <div className="text-xs font-bold">{hinglishMode ? 'Magnetic Stirrer' : 'Magnetic Stirrer'}</div>
              <div className="text-[10px] opacity-80">{isStirring ? '500 RPM' : 'Stirrer Off'}</div>
            </div>
          </div>
          <span className={`w-2.5 h-2.5 rounded-full ${isStirring ? 'bg-cyan-400 animate-pulse' : 'bg-slate-700'}`} />
        </button>
      </div>

      {/* Equipment Row 2: Add Water & Filter Precipitate */}
      <div className="grid grid-cols-2 gap-3">
        <button
          id="btn-add-water"
          onClick={onAddWater}
          className="flex items-center space-x-2 p-3 bg-slate-950/80 hover:bg-slate-800 border border-slate-800 hover:border-blue-500/50 rounded-2xl text-slate-300 hover:text-white transition-all text-left"
        >
          <Droplet className="w-5 h-5 text-blue-400" />
          <div>
            <div className="text-xs font-bold">{hinglishMode ? '+30 mL Water' : '+30 mL H2O'}</div>
            <div className="text-[10px] text-slate-400">{hinglishMode ? 'Aasut jal milaayein' : 'Dilute solution'}</div>
          </div>
        </button>

        <button
          id="btn-filter-precipitate"
          onClick={onFilterPrecipitate}
          disabled={!hasPrecipitate}
          className={`flex items-center space-x-2 p-3 rounded-2xl border transition-all text-left ${
            hasPrecipitate
              ? 'bg-slate-950/80 hover:bg-slate-800 border-amber-500/50 text-amber-300 cursor-pointer'
              : 'bg-slate-950/40 border-slate-800/50 text-slate-600 cursor-not-allowed'
          }`}
        >
          <Filter className={`w-5 h-5 ${hasPrecipitate ? 'text-amber-400' : 'text-slate-600'}`} />
          <div>
            <div className="text-xs font-bold">{hinglishMode ? 'Filter Paper' : 'Filter Precipitate'}</div>
            <div className="text-[10px] opacity-80">
              {hasPrecipitate ? (hinglishMode ? 'Solid alag karein' : 'Filter solid') : (hinglishMode ? 'Koi precipitate nahi' : 'No solid precipitate')}
            </div>
          </div>
        </button>
      </div>

      {/* COUNTDOWN TIMER FOR TIME-SENSITIVE EXPERIMENTS */}
      <div className="bg-slate-950/90 border border-amber-500/30 rounded-2xl p-3.5 space-y-3 shadow-inner">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Timer className={`w-4 h-4 ${isTimerRunning ? 'text-amber-400 animate-spin' : 'text-amber-400'}`} />
            <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">
              {hinglishMode ? 'Reaction Countdown Timer' : 'Reaction Timer'}
            </span>
          </div>
          <span className="text-xs font-mono font-black text-amber-400 bg-amber-950/80 border border-amber-800 px-2.5 py-0.5 rounded-full">
            {String(Math.floor(timeLeft / 60)).padStart(2, '0')}:{String(timeLeft % 60).padStart(2, '0')}
          </span>
        </div>

        {/* Timer Presets */}
        <div className="flex items-center space-x-1.5">
          {[5, 10, 30, 60].map((sec) => (
            <button
              key={sec}
              onClick={() => handleStartTimer(sec)}
              className={`flex-1 py-1 text-[10px] font-bold font-mono rounded-lg border transition-all ${
                timerPreset === sec && isTimerRunning
                  ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-amber-500/50 hover:text-white'
              }`}
            >
              {sec}s
            </button>
          ))}
        </div>

        {/* Timer Controls (Play / Pause / Reset) */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => (isTimerRunning ? handlePauseTimer() : handleStartTimer())}
            className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 transition-all shadow-lg ${
              isTimerRunning
                ? 'bg-amber-600 hover:bg-amber-500 text-slate-950 shadow-amber-500/20'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-500/20'
            }`}
          >
            {isTimerRunning ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>{hinglishMode ? 'Pause' : 'Pause'}</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>{hinglishMode ? 'Start Timer' : 'Start Timer'}</span>
              </>
            )}
          </button>

          <button
            onClick={handleResetTimer}
            className="p-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white rounded-xl transition-all"
            title="Reset Timer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Timer Notification Message */}
        {timerMessage && (
          <div className="text-[11px] font-bold text-emerald-400 bg-emerald-950/80 border border-emerald-800/80 p-2 rounded-xl text-center animate-bounce">
            {timerMessage}
          </div>
        )}
      </div>

      {/* Vessel Type Selector */}
      <div>
        <div className="text-[11px] font-bold text-slate-400 mb-2 uppercase tracking-wider">
          {hinglishMode ? 'Lab Vessel Select Karein' : 'Select Laboratory Vessel'}
        </div>
        <div className="grid grid-cols-4 gap-2">
          <button
            onClick={() => setVesselType('beaker_250')}
            className={`p-2 rounded-xl border text-center transition-all ${
              vesselType === 'beaker_250'
                ? 'bg-blue-600 border-blue-400 text-white font-bold'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className="text-xs font-bold">250mL</div>
            <div className="text-[9px] opacity-80">Beaker</div>
          </button>

          <button
            onClick={() => setVesselType('beaker_500')}
            className={`p-2 rounded-xl border text-center transition-all ${
              vesselType === 'beaker_500'
                ? 'bg-blue-600 border-blue-400 text-white font-bold'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className="text-xs font-bold">500mL</div>
            <div className="text-[9px] opacity-80">Beaker</div>
          </button>

          <button
            onClick={() => setVesselType('flask_erlenmeyer')}
            className={`p-2 rounded-xl border text-center transition-all ${
              vesselType === 'flask_erlenmeyer'
                ? 'bg-blue-600 border-blue-400 text-white font-bold'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className="text-xs font-bold">Flask</div>
            <div className="text-[9px] opacity-80">Erlenmeyer</div>
          </button>

          <button
            onClick={() => setVesselType('test_tube')}
            className={`p-2 rounded-xl border text-center transition-all ${
              vesselType === 'test_tube'
                ? 'bg-blue-600 border-blue-400 text-white font-bold'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className="text-xs font-bold">Tube</div>
            <div className="text-[9px] opacity-80">Test Tube</div>
          </button>
        </div>
      </div>

      {/* Clean & Reset Vessel */}
      <button
        id="btn-clean-vessel"
        onClick={onResetVessel}
        className="w-full py-2.5 bg-slate-950 hover:bg-rose-950/80 border border-slate-800 hover:border-rose-500/50 rounded-2xl text-slate-300 hover:text-rose-300 text-xs font-bold flex items-center justify-center space-x-2 transition-all active:scale-98"
      >
        <Trash2 className="w-4 h-4 text-rose-400" />
        <span>{hinglishMode ? 'Vessel Saaf Karein (Clean Beaker)' : 'Drain & Clean Vessel'}</span>
      </button>
    </div>
  );
};
