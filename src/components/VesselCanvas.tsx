import React from 'react';
import { VesselContentsItem, VesselType, ReactionResult } from '../types';
import { Flame, Thermometer, Activity, Scale, Sparkles, Droplets } from 'lucide-react';

interface VesselCanvasProps {
  vesselType: VesselType;
  contents: VesselContentsItem[];
  temperature: number;
  pH: number;
  isHeating: boolean;
  isStirring: boolean;
  reaction: ReactionResult | null;
  hinglishMode: boolean;
}

export const VesselCanvas: React.FC<VesselCanvasProps> = ({
  vesselType,
  contents,
  temperature,
  pH,
  isHeating,
  isStirring,
  reaction,
  hinglishMode,
}) => {
  // Calculate total volume or mass in vessel
  const totalVolume = contents.reduce((sum, item) => sum + (item.amount || 0), 0);
  const maxVolume = vesselType === 'beaker_500' ? 500 : vesselType === 'beaker_250' ? 250 : vesselType === 'flask_erlenmeyer' ? 300 : 100;
  const fillPercentage = Math.min(100, Math.max(0, (totalVolume / maxVolume) * 100));

  // Determine liquid color from reaction or contents blend
  let liquidColor = '#E0F2FE'; // default clear translucent
  if (reaction && reaction.visuals && reaction.visuals.liquidColor) {
    liquidColor = reaction.visuals.liquidColor;
  } else if (contents.length > 0) {
    // Pick dominant colored reagent if any
    const coloredItem = contents.find((c) => c.color && c.color !== '#F8FAFC' && c.color !== '#FFFFFF' && c.color !== '#E0F2FE');
    if (coloredItem) {
      liquidColor = coloredItem.color;
    }
  }

  // Determine precipitate color & display
  const precipitate = reaction?.visuals?.precipitateColor || null;
  const precipitateHex = reaction?.visuals?.precipitateHex || '#FFFFFF';

  // Flame color calculation
  let flameColor = '#3B82F6'; // Default Bunsen blue flame
  if (reaction?.visuals?.flameColor) {
    const f = reaction.visuals.flameColor.toLowerCase();
    if (f.includes('yellow')) flameColor = '#FACC15';
    else if (f.includes('crimson') || f.includes('red')) flameColor = '#EF4444';
    else if (f.includes('green')) flameColor = '#22C55E';
    else if (f.includes('violet') || f.includes('purple')) flameColor = '#A855F7';
    else if (f.includes('white')) flameColor = '#F8FAFC';
  }

  // pH color calculation for gauge
  const getPhColor = (val: number) => {
    if (val < 3) return 'bg-rose-600 border-rose-400 text-rose-100'; // Strong Acid
    if (val < 6) return 'bg-amber-500 border-amber-300 text-amber-950'; // Weak Acid
    if (val >= 6.5 && val <= 7.5) return 'bg-emerald-500 border-emerald-300 text-emerald-950'; // Neutral
    if (val < 11) return 'bg-cyan-600 border-cyan-400 text-cyan-100'; // Weak Base
    return 'bg-purple-700 border-purple-400 text-purple-100'; // Strong Base
  };

  const getPhLabel = (val: number) => {
    if (val < 3) return hinglishMode ? 'Teekshna Tezaab (Strong Acid)' : 'Strong Acid';
    if (val < 6) return hinglishMode ? 'Halka Acid (Weak Acid)' : 'Weak Acid';
    if (val >= 6.5 && val <= 7.5) return hinglishMode ? 'Neutral (Shuddh Jal)' : 'Neutral';
    if (val < 11) return hinglishMode ? 'Halka Kshar (Weak Base)' : 'Weak Base';
    return hinglishMode ? 'Prabal Kshar (Strong Base)' : 'Strong Alkali';
  };

  return (
    <div className="relative w-full h-[460px] sm:h-[500px] bg-slate-950 rounded-3xl border border-slate-800 p-4 flex flex-col items-center justify-center overflow-hidden shadow-2xl group">
      {/* Background Lab Grid & Ambient Glow */}
      <div
        className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:2rem_2rem] opacity-20 pointer-events-none"
      />
      <div
        className="absolute w-96 h-96 rounded-full blur-3xl pointer-events-none transition-all duration-1000 opacity-20"
        style={{
          backgroundColor: liquidColor !== '#E0F2FE' ? liquidColor : '#38BDF8',
          top: '30%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
        }}
      />

      {/* TOP DIAGNOSTIC READOUT BAR */}
      <div className="absolute top-4 inset-x-4 flex items-center justify-between z-20 gap-2">
        {/* pH Probe Display */}
        <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-2xl border backdrop-blur-md shadow-lg transition-all ${getPhColor(pH)}`}>
          <Activity className="w-4 h-4 animate-pulse" />
          <div className="text-left">
            <div className="text-[10px] font-bold tracking-wider uppercase opacity-80">pH Level</div>
            <div className="text-sm font-extrabold flex items-center space-x-1">
              <span>{pH.toFixed(1)}</span>
              <span className="text-[10px] font-medium opacity-90">({getPhLabel(pH)})</span>
            </div>
          </div>
        </div>

        {/* Temperature Probe Display */}
        <div
          className={`flex items-center space-x-2 px-3 py-1.5 rounded-2xl border backdrop-blur-md shadow-lg transition-all ${
            temperature > 80
              ? 'bg-rose-950/80 border-rose-500 text-rose-300'
              : temperature > 40
              ? 'bg-amber-950/80 border-amber-500 text-amber-300'
              : 'bg-slate-900/80 border-slate-700 text-cyan-300'
          }`}
        >
          <Thermometer className={`w-4 h-4 ${temperature > 60 ? 'animate-bounce text-rose-400' : ''}`} />
          <div className="text-left">
            <div className="text-[10px] font-bold tracking-wider uppercase opacity-80">Temp</div>
            <div className="text-sm font-extrabold">
              {temperature.toFixed(1)}°C
            </div>
          </div>
        </div>

        {/* Mass Balance Display */}
        <div className="hidden sm:flex items-center space-x-2 px-3 py-1.5 rounded-2xl border border-slate-700 bg-slate-900/80 text-slate-300 backdrop-blur-md shadow-lg">
          <Scale className="w-4 h-4 text-emerald-400" />
          <div className="text-left">
            <div className="text-[10px] font-bold tracking-wider uppercase text-slate-400">Total Vol</div>
            <div className="text-sm font-bold text-emerald-400">{totalVolume} mL</div>
          </div>
        </div>
      </div>

      {/* RISING STEAM / SMOKE ANIMATION */}
      {(temperature > 50 || (reaction && reaction.visuals.smokeLevel > 0)) && (
        <div className="absolute top-20 z-10 flex space-x-4 pointer-events-none">
          <div className="w-4 h-12 bg-slate-200/20 rounded-full blur-md animate-ping" />
          <div className="w-6 h-16 bg-slate-300/30 rounded-full blur-lg animate-bounce duration-1000" />
          <div className="w-3 h-10 bg-slate-100/20 rounded-full blur-sm animate-ping duration-700" />
        </div>
      )}

      {/* LAB VESSEL CONTAINER */}
      <div className="relative mt-8 flex flex-col items-center">
        {/* Vessel Glass Shell */}
        <div
          className={`relative border-2 border-slate-300/40 bg-slate-900/30 backdrop-blur-sm overflow-hidden transition-all duration-500 flex flex-col justify-end shadow-2xl ${
            vesselType === 'beaker_500'
              ? 'w-52 h-64 rounded-b-3xl border-t-0'
              : vesselType === 'beaker_250'
              ? 'w-44 h-56 rounded-b-3xl border-t-0'
              : vesselType === 'flask_erlenmeyer'
              ? 'w-48 h-60 [clip-path:polygon(30%_0%,70%_0%,100%_100%,0%_100%)] border-t-0'
              : 'w-24 h-60 rounded-b-full border-t-0'
          }`}
        >
          {/* Glass Specular Highlights */}
          <div className="absolute left-2 top-0 bottom-0 w-2 bg-white/20 rounded-full blur-[1px] pointer-events-none" />
          <div className="absolute right-3 top-0 bottom-0 w-1.5 bg-white/10 rounded-full pointer-events-none" />

          {/* Graduation Marks (mL lines) */}
          <div className="absolute left-1 inset-y-4 flex flex-col justify-between text-[9px] font-mono font-semibold text-slate-400/80 pointer-events-none select-none">
            <span>{maxVolume} mL</span>
            <span>{Math.round(maxVolume * 0.75)} mL</span>
            <span>{Math.round(maxVolume * 0.5)} mL</span>
            <span>{Math.round(maxVolume * 0.25)} mL</span>
          </div>

          {/* PRECIPITATE LAYER AT BOTTOM */}
          {precipitate && (
            <div
              className="absolute bottom-0 inset-x-0 h-8 z-10 transition-all duration-700 rounded-b-2xl opacity-90 blur-[0.5px]"
              style={{ backgroundColor: precipitateHex }}
            >
              <div className="absolute inset-0 bg-white/30 animate-pulse" />
              <div className="text-[9px] font-bold text-slate-900 text-center pt-1 truncate px-2">
                {precipitate}
              </div>
            </div>
          )}

          {/* LIQUID BODY */}
          <div
            className="w-full relative transition-all duration-1000 ease-out flex items-end justify-center"
            style={{
              height: `${fillPercentage}%`,
              backgroundColor: liquidColor,
              opacity: totalVolume > 0 ? 0.85 : 0,
            }}
          >
            {/* Liquid Meniscus Surface Wave */}
            <div className="absolute top-0 inset-x-0 h-3 bg-white/30 blur-[1px] animate-pulse" />

            {/* BUBBLING & EFFERVESCENCE ANIMATION */}
            {reaction && reaction.visuals && reaction.visuals.hasBubbles && (
              <div className="absolute inset-0 overflow-hidden pointer-events-none z-10">
                <div className="absolute bottom-2 left-1/4 w-3 h-3 bg-white/80 rounded-full animate-bounce duration-300" />
                <div className="absolute bottom-4 left-2/4 w-4 h-4 bg-white/90 rounded-full animate-bounce duration-500" />
                <div className="absolute bottom-1 left-3/4 w-2.5 h-2.5 bg-white/70 rounded-full animate-bounce duration-400" />
                <div className="absolute bottom-6 left-1/3 w-3.5 h-3.5 bg-white/80 rounded-full animate-bounce duration-600" />
              </div>
            )}

            {/* STIRRING ROD SPINNER */}
            {isStirring && (
              <div className="absolute inset-x-0 bottom-4 flex justify-center">
                <div className="w-12 h-2 bg-slate-100/90 rounded-full animate-spin shadow-md border border-slate-400" />
              </div>
            )}

            {/* Liquid Info Badge */}
            {totalVolume > 0 && (
              <div className="mb-2 text-center text-xs font-bold text-slate-900 bg-white/80 backdrop-blur-sm px-2.5 py-0.5 rounded-full shadow pointer-events-none select-none border border-white">
                {totalVolume} mL Solution
              </div>
            )}
          </div>
        </div>

        {/* MAGNETIC STIRRER & HEATING BASE PLATE */}
        <div className="w-64 h-8 bg-slate-800 rounded-xl border border-slate-700 shadow-xl flex items-center justify-between px-4 mt-1">
          <div className="flex items-center space-x-2">
            <div className={`w-2.5 h-2.5 rounded-full ${isHeating ? 'bg-amber-500 animate-ping' : 'bg-slate-600'}`} />
            <span className="text-[10px] font-semibold text-slate-300 uppercase tracking-wider">
              {isHeating ? 'Hot Plate Active' : 'Plate Off'}
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-semibold text-slate-300 uppercase tracking-wider">
              {isStirring ? 'Stir 500 RPM' : 'Stir Off'}
            </span>
            <div className={`w-2.5 h-2.5 rounded-full ${isStirring ? 'bg-cyan-400 animate-spin' : 'bg-slate-600'}`} />
          </div>
        </div>

        {/* BUNSEN BURNER FLAME UNDERNEATH */}
        {isHeating && (
          <div className="flex flex-col items-center mt-2 z-20">
            <div
              className="w-8 h-16 rounded-t-full animate-bounce duration-200 blur-[1px] shadow-lg"
              style={{
                backgroundColor: flameColor,
                boxShadow: `0 0 25px ${flameColor}`,
              }}
            />
            <div className="w-10 h-4 bg-slate-700 rounded-b-lg border border-slate-600" />
            <div className="text-[10px] font-bold text-amber-400 mt-1 flex items-center space-x-1">
              <Flame className="w-3 h-3" />
              <span>{hinglishMode ? 'Bunsen Flame Jalu' : 'Flame Active'}</span>
            </div>
          </div>
        )}
      </div>

      {/* REACTION STATUS OVERLAY BANNER */}
      {reaction && reaction.occurs && (
        <div className="absolute bottom-4 inset-x-4 bg-slate-900/90 border border-cyan-500/50 rounded-2xl p-3 backdrop-blur-md z-30 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-xl bg-cyan-950 text-cyan-400 border border-cyan-800">
              <Sparkles className="w-4 h-4 animate-spin" />
            </div>
            <div>
              <div className="text-xs font-bold text-cyan-300 flex items-center space-x-2">
                <span>{reaction.reactionType}</span>
                <span className="text-[10px] bg-cyan-900 text-cyan-200 px-2 py-0.5 rounded-full border border-cyan-700">
                  Active
                </span>
              </div>
              <div className="text-xs font-mono text-slate-200 font-semibold tracking-wide">
                {reaction.balancedEquation}
              </div>
            </div>
          </div>

          <div className="text-right text-[11px] font-medium text-slate-300 hidden md:block">
            {hinglishMode ? reaction.hinglishExplanation : reaction.explanation}
          </div>
        </div>
      )}
    </div>
  );
};
