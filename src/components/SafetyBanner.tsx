import React from 'react';
import { VesselContentsItem, ReactionResult } from '../types';
import { ShieldAlert, AlertTriangle, Flame, ShieldCheck } from 'lucide-react';

interface SafetyBannerProps {
  contents: VesselContentsItem[];
  reaction: ReactionResult | null;
  hinglishMode: boolean;
}

export const SafetyBanner: React.FC<SafetyBannerProps> = ({
  contents,
  reaction,
  hinglishMode,
}) => {
  // Collect all hazard flags
  const hasCorrosive = contents.some((c) => c.formula.includes('HCl') || c.formula.includes('H2SO4') || c.formula.includes('NaOH') || c.formula.includes('HNO3'));
  const hasExplosive = reaction?.visuals?.isExplosive || contents.some((c) => c.formula === 'Na');
  const hasFlammableGas = reaction?.visuals?.gasName?.includes('H2') || contents.some((c) => c.formula === 'Mg' || c.formula === 'Zn');

  if (!hasCorrosive && !hasExplosive && !hasFlammableGas) {
    return (
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-2.5 px-4 flex items-center justify-between text-xs text-slate-300">
        <div className="flex items-center space-x-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span className="font-semibold">{hinglishMode ? 'Lab Suraksha Sthiti (Safety Status): Normal' : 'Safety Status: Normal'}</span>
        </div>
        <span className="text-[11px] text-slate-500 font-mono">PPE: Standard Eye Goggles</span>
      </div>
    );
  }

  return (
    <div
      className={`rounded-2xl p-3 border flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-lg transition-all animate-in fade-in ${
        hasExplosive
          ? 'bg-rose-950/90 border-rose-600 text-rose-200'
          : hasCorrosive
          ? 'bg-amber-950/90 border-amber-600 text-amber-200'
          : 'bg-cyan-950/90 border-cyan-600 text-cyan-200'
      }`}
    >
      <div className="flex items-center space-x-2.5">
        <ShieldAlert className={`w-5 h-5 shrink-0 ${hasExplosive ? 'text-rose-400 animate-bounce' : 'text-amber-400'}`} />
        <div>
          <div className="text-xs font-bold uppercase tracking-wider">
            {hasExplosive
              ? (hinglishMode ? 'KHATRA: Explosive Reaction Active!' : 'DANGER: Explosive Reaction!')
              : hasCorrosive
              ? (hinglishMode ? 'SAVDHAANI: Corrosive Chemicals' : 'WARNING: Corrosive Chemicals')
              : (hinglishMode ? 'SUREKSHA: Flammable Gas Present' : 'NOTICE: Flammable Gas')}
          </div>
          <div className="text-[11px] opacity-90">
            {hasExplosive
              ? (hinglishMode ? 'Sodium / Alkali metal reaction tezz garmi aur dhamaaka kar rahi hai!' : 'Violent reaction releasing explosive Hydrogen & heat!')
              : (hinglishMode ? 'Teekshna Acid/Base hai. Suraksha chashma aur gloves pehnein.' : 'Strong corrosive acids/bases present. Wear safety goggles and gloves.')}
          </div>
        </div>
      </div>

      <div className="flex items-center space-x-2 text-[10px] font-bold bg-black/40 px-3 py-1.5 rounded-xl border border-white/20 shrink-0">
        <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
        <span>PPE: Full Face Visor + Thermal Gloves</span>
      </div>
    </div>
  );
};
