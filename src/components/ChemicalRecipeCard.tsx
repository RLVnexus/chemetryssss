import React from 'react';
import { VesselContentsItem, ReactionResult } from '../types';
import { ChefHat, FlaskConical, Flame, Sparkles, Scale, Copy, Check, ShieldAlert, ArrowRight, BookOpen, Layers } from 'lucide-react';

interface ChemicalRecipeCardProps {
  contents: VesselContentsItem[];
  reaction: ReactionResult | null;
  temperature: number;
  pH: number;
  isHeating: boolean;
  isStirring: boolean;
  hinglishMode: boolean;
}

export const ChemicalRecipeCard: React.FC<ChemicalRecipeCardProps> = ({
  contents,
  reaction,
  temperature,
  pH,
  isHeating,
  isStirring,
  hinglishMode,
}) => {
  const [copied, setCopied] = React.useState(false);

  // Generate recipe title dynamically
  const getRecipeTitle = () => {
    if (reaction && reaction.occurs) {
      return `${reaction.reactionType}: ${reaction.products.map((p) => p.formula).join(' + ')}`;
    }
    if (contents.length > 0) {
      return `Mix: ${contents.map((c) => c.formula).join(' + ')}`;
    }
    return hinglishMode ? 'Khali Beaker (Empty Vessel Recipe)' : 'Empty Beaker Formula Recipe';
  };

  // Recipe Copy Handler
  const handleCopyRecipe = () => {
    const recipeText =
      `🧪 CHEMICAL RECIPE (FORMULA CARD)\n` +
      `--------------------------------------------------\n` +
      `Title: ${getRecipeTitle()}\n` +
      `Author / Lab: RLV NEXUS BY LOVE VAIDYA\n` +
      `Date & Time: ${new Date().toLocaleString()}\n\n` +
      `INGREDIENTS (REAGENTS):\n` +
      contents.map((c) => `- ${c.amount} mL/g of ${c.name} (${c.formula}) [${c.state}]`).join('\n') +
      `\n\nCOOKING & REACTION CONDITIONS:\n` +
      `- Temperature: ${temperature.toFixed(1)}°C ${isHeating ? '(Bunsen Flame Active 🔥)' : ''}\n` +
      `- Stirring: ${isStirring ? '500 RPM Active 🔄' : 'Static'}\n` +
      `- pH Level: ${pH.toFixed(1)}\n\n` +
      `CHEMICAL EQUATION (FORMULA):\n` +
      `${reaction?.occurs ? reaction.balancedEquation : 'No Reaction Occurred'}\n\n` +
      `REACTION OUTCOME & YIELD:\n` +
      `${reaction?.occurs ? (hinglishMode ? reaction.hinglishExplanation : reaction.explanation) : 'Physical Solution Mixture Only'}\n\n` +
      `Copyright © RLV NEXUS BY LOVE VAIDYA. All Rights Reserved.`;

    navigator.clipboard.writeText(recipeText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl relative overflow-hidden group">
      {/* Background Watermark Branding */}
      <div className="absolute -bottom-6 -right-6 text-[45px] font-black text-slate-800/30 select-none pointer-events-none uppercase tracking-tighter">
        RLV NEXUS
      </div>

      {/* Recipe Card Header */}
      <div className="flex items-start justify-between border-b border-slate-800 pb-3 mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/20 text-slate-950 font-bold">
            <ChefHat className="w-6 h-6 text-slate-950" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                {hinglishMode ? 'Rasayanik Recipe Card' : 'Chemical Recipe Card'}
              </span>
              <span className="text-[10px] bg-amber-950 text-amber-300 border border-amber-800 px-2 py-0.5 rounded-full font-mono font-bold">
                Formula View
              </span>
            </div>
            <h3 className="text-sm sm:text-base font-extrabold text-white truncate max-w-xs sm:max-w-md">
              {getRecipeTitle()}
            </h3>
          </div>
        </div>

        <button
          onClick={handleCopyRecipe}
          disabled={contents.length === 0}
          className="flex items-center space-x-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-bold transition-all disabled:opacity-40 shadow-lg shadow-amber-500/20"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? (hinglishMode ? 'Copied!' : 'Copied!') : (hinglishMode ? 'Copy Recipe' : 'Copy Recipe')}</span>
        </button>
      </div>

      {contents.length === 0 ? (
        <div className="text-center py-6 text-slate-500 text-xs">
          <FlaskConical className="w-8 h-8 mx-auto mb-2 opacity-30 text-amber-400" />
          <p>{hinglishMode ? 'Beaker khali hai! Recipe banane ke liye chemical milaayein.' : 'Vessel empty! Add chemicals to generate recipe card.'}</p>
        </div>
      ) : (
        <div className="space-y-4 text-xs">
          {/* SECTION 1: INGREDIENTS (REAGENTS) LIST */}
          <div>
            <h4 className="font-bold text-slate-300 uppercase tracking-wider text-[11px] mb-2 flex items-center space-x-1.5">
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              <span>{hinglishMode ? 'Ingrediyants (Chemical Samagri):' : 'Chemical Ingredients:'}</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {contents.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-slate-950 border border-slate-800/80 rounded-2xl p-2.5 flex items-center justify-between"
                >
                  <div className="flex items-center space-x-2">
                    <span
                      className="w-3 h-3 rounded-full border border-white/20"
                      style={{ backgroundColor: item.color !== '#FFFFFF' ? item.color : '#94A3B8' }}
                    />
                    <div>
                      <div className="font-bold text-white text-xs">{item.name}</div>
                      <div className="text-[10px] font-mono text-cyan-400 font-bold">{item.formula}</div>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-mono font-bold text-amber-300">{item.amount} mL/g</span>
                    {item.concentration && (
                      <div className="text-[10px] text-slate-400">{item.concentration} M</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* SECTION 2: PREPARATION & REACTION STEPS (LIKE A FOOD RECIPE) */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3.5 space-y-2">
            <h4 className="font-bold text-slate-300 uppercase tracking-wider text-[11px] flex items-center space-x-1.5">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              <span>{hinglishMode ? 'Banane Ki Vidhi (Preparation Steps):' : 'Preparation Method:'}</span>
            </h4>

            <ol className="list-decimal list-inside space-y-1.5 text-slate-300 text-[11px]">
              <li>
                {hinglishMode
                  ? `Sabse pehle vessel me ${contents.map((c) => `${c.amount} mL/g ${c.formula}`).join(' aur ')} milaayein.`
                  : `Add ${contents.map((c) => `${c.amount} mL/g of ${c.formula}`).join(' and ')} to the beaker.`}
              </li>
              <li>
                {isHeating
                  ? (hinglishMode ? 'Bunsen burner se continuously garam karein (Temperature: ' + temperature.toFixed(1) + '°C).' : 'Apply continuous heat via Bunsen burner at ' + temperature.toFixed(1) + '°C.')
                  : (hinglishMode ? 'Room temperature (25°C) par mix karein.' : 'Maintain standard room temperature (25°C).')}
              </li>
              <li>
                {isStirring
                  ? (hinglishMode ? 'Magnetic stirrer chalaayein (500 RPM) taaki homogeneous mixture bane.' : 'Activate magnetic stirrer at 500 RPM for active dissolution.')
                  : (hinglishMode ? 'Stirring off rakhein.' : 'Keep mixture unagitated.')}
              </li>
            </ol>
          </div>

          {/* SECTION 3: BALANCED FORMULA EQUATION & OUTCOME */}
          {reaction && reaction.occurs && (
            <div className="bg-emerald-950/40 border border-emerald-800/60 rounded-2xl p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-emerald-400 text-xs flex items-center space-x-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-300" />
                  <span>{hinglishMode ? 'Balanced Rasayanik Sutra (Formula):' : 'Balanced Chemical Equation:'}</span>
                </span>
                <span className="text-[10px] bg-emerald-900 text-emerald-200 px-2 py-0.5 rounded-full font-mono font-bold">
                  {reaction.reactionType}
                </span>
              </div>

              <div className="p-2.5 bg-slate-950 rounded-xl border border-emerald-800/80 font-mono text-xs font-bold text-emerald-300 overflow-x-auto">
                {reaction.balancedEquation}
              </div>

              <p className="text-slate-300 text-[11px] leading-relaxed pt-1">
                {hinglishMode ? reaction.hinglishExplanation : reaction.explanation}
              </p>
            </div>
          )}

          {/* BRANDING FOOTER */}
          <div className="border-t border-slate-800 pt-3 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 gap-1">
            <span className="font-semibold text-amber-400/90">
              Copyright © RLV NEXUS BY LOVE VAIDYA
            </span>
            <span className="text-slate-500 font-mono">
              RLV NEXUS Formula Engine
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
