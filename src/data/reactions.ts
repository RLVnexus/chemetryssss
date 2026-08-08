import { ReactionResult } from '../types';

export function matchLocalReaction(reagentIds: string[], isHeating: boolean, currentTemp: number): ReactionResult | null {
  const sorted = [...reagentIds].sort();
  const set = new Set(sorted);

  // 1. Phenolphthalein Indicator Tests
  if (set.has('phenolphthalein')) {
    if (set.has('naoh') || set.has('koh') || set.has('nh3_aq')) {
      return {
        id: 'phenolphthalein_base',
        occurs: true,
        balancedEquation: 'Base + Phenolphthalein Indicator -> Pink / Vivid Magenta Solution',
        reactionType: 'pH Indicator Color Shift',
        visuals: {
          liquidColor: '#EC4899', // Vivid Pink Magenta
          hasBubbles: false,
          smokeLevel: 0,
          isExplosive: false
        },
        thermodynamics: {
          temperatureDelta: 0,
          finalpH: 12.5,
          enthalpyEstimate: '0 kJ/mol'
        },
        products: [
          { formula: 'Ind⁻', name: 'Deprotonated Pink Indicator Ion', state: 'aq' }
        ],
        explanation: 'Phenolphthalein loses protons in alkaline solutions (pH > 8.2), forming a conjugated ion structure that absorbs green light and transmits bright pink/magenta.',
        hinglishExplanation: 'Kshar (Base) me milne par Phenolphthalein indicator ka molecule deprotonate ho jata hai aur bright pink/magenta rang deta hai.',
        safetyWarnings: ['Handle bases with care - wear safety goggles.']
      };
    }
  }

  // 2. Universal Indicator Spectrum
  if (set.has('universal_indicator')) {
    if (set.has('hcl') || set.has('h2so4') || set.has('hno3')) {
      return {
        id: 'universal_acid',
        occurs: true,
        balancedEquation: 'Acid + Universal Indicator -> Crimson Red (pH 1-2)',
        reactionType: 'pH Indicator Color Shift',
        visuals: {
          liquidColor: '#EF4444', // Red
          hasBubbles: false,
          smokeLevel: 0,
          isExplosive: false
        },
        thermodynamics: {
          temperatureDelta: 0,
          finalpH: 1.5,
          enthalpyEstimate: '0 kJ/mol'
        },
        products: [{ formula: 'H3O⁺', name: 'Hydronium Ions', state: 'aq' }],
        explanation: 'Universal indicator contains a mixture of dyes that turn vibrant red in strong acids (pH 1-2).',
        hinglishExplanation: 'Tezaab (Strong Acid) me Universal Indicator hamesha Lal (Red) rang dikhata hai.',
        safetyWarnings: ['Strong Acid - Corrosive!']
      };
    }
    if (set.has('naoh') || set.has('koh')) {
      return {
        id: 'universal_base',
        occurs: true,
        balancedEquation: 'Base + Universal Indicator -> Dark Purple / Violet (pH 13-14)',
        reactionType: 'pH Indicator Color Shift',
        visuals: {
          liquidColor: '#6B21A8', // Deep Purple
          hasBubbles: false,
          smokeLevel: 0,
          isExplosive: false
        },
        thermodynamics: {
          temperatureDelta: 0,
          finalpH: 13.0,
          enthalpyEstimate: '0 kJ/mol'
        },
        products: [{ formula: 'OH⁻', name: 'Hydroxide Ions', state: 'aq' }],
        explanation: 'Universal indicator turns deep purple/violet in strong alkaline solutions (pH 12-14).',
        hinglishExplanation: 'Kshar (Strong Base) me Universal Indicator baingani (Deep Purple) rang dikhata hai.',
        safetyWarnings: ['Strong Base - Corrosive to skin!']
      };
    }
  }

  // 3. Acid-Base Neutralization (HCl + NaOH)
  if (set.has('hcl') && set.has('naoh')) {
    return {
      id: 'hcl_naoh',
      occurs: true,
      balancedEquation: 'HCl(aq) + NaOH(aq) -> NaCl(aq) + H2O(l)',
      reactionType: 'Acid-Base Neutralization',
      visuals: {
        liquidColor: set.has('phenolphthalein') ? '#F8FAFC' : '#E0F2FE', // Pink fades back to clear!
        hasBubbles: false,
        smokeLevel: 0,
        isExplosive: false
      },
      thermodynamics: {
        temperatureDelta: 18.5, // Exothermic!
        finalpH: 7.0,
        enthalpyEstimate: '-57.1 kJ/mol (Exothermic)'
      },
      products: [
        { formula: 'NaCl', name: 'Sodium Chloride', state: 'aq', amount: '1 M' },
        { formula: 'H2O', name: 'Water', state: 'l', amount: '1 M' }
      ],
      explanation: 'Exothermic neutralization reaction between H⁺ and OH⁻ ions to form water and neutral salt solution. Releases 57.1 kJ of heat per mole.',
      hinglishExplanation: 'HCl (Acid) aur NaOH (Base) aapas me milkar namak (NaCl) aur paani (H2O) banate hain. Isme 57.1 kJ garmi nikalati hai!',
      safetyWarnings: ['Exothermic reaction - beaker will warm up!']
    };
  }

  // 4. Gas Evolution: Baking Soda + Acid (NaHCO3 + HCl or CH3COOH)
  if (set.has('nahco3') && (set.has('hcl') || set.has('ch3cooh') || set.has('h2so4'))) {
    return {
      id: 'baking_soda_acid',
      occurs: true,
      balancedEquation: 'NaHCO3(s) + HCl(aq) -> NaCl(aq) + H2O(l) + CO2(g)^',
      reactionType: 'Gas Evolution / Acid-Carbonate Reaction',
      visuals: {
        liquidColor: '#F8FAFC',
        hasBubbles: true,
        gasName: 'CO2 (Carbon Dioxide Gas)',
        smokeLevel: 1,
        isExplosive: false
      },
      thermodynamics: {
        temperatureDelta: -2.5, // Slightly endothermic
        finalpH: 6.5,
        enthalpyEstimate: '+12.6 kJ/mol (Endothermic)'
      },
      products: [
        { formula: 'NaCl', name: 'Sodium Chloride', state: 'aq' },
        { formula: 'H2O', name: 'Water', state: 'l' },
        { formula: 'CO2', name: 'Carbon Dioxide Gas', state: 'g' }
      ],
      explanation: 'Carbonate reacts with acid to form unstable carbonic acid (H2CO3) which rapidly decomposes into water and effervescent CO2 gas bubbles.',
      hinglishExplanation: 'Khaane ka soda (NaHCO3) acid se milte hi Carbon Dioxide (CO2) gas ki tezz bubbling (jhaag) paida karta hai.',
      safetyWarnings: ['Gas evolution - leave beaker open!']
    };
  }

  // 5. Golden Rain Precipitation (Pb(NO3)2 + KI)
  if (set.has('pb_no3_2') && set.has('ki')) {
    return {
      id: 'golden_rain',
      occurs: true,
      balancedEquation: 'Pb(NO3)2(aq) + 2KI(aq) -> PbI2(s)v + 2KNO3(aq)',
      reactionType: 'Double Displacement / Precipitation',
      visuals: {
        liquidColor: '#FEF08A',
        precipitateColor: 'Brilliant Golden Yellow Lead(II) Iodide Crystals',
        precipitateHex: '#FACC15',
        hasBubbles: false,
        smokeLevel: 0,
        isExplosive: false
      },
      thermodynamics: {
        temperatureDelta: 1.0,
        finalpH: 6.0,
        enthalpyEstimate: '-63.2 kJ/mol'
      },
      products: [
        { formula: 'PbI2', name: 'Lead(II) Iodide (Golden Precipitate)', state: 's', amount: 'Yellow Crystals' },
        { formula: 'KNO3', name: 'Potassium Nitrate', state: 'aq' }
      ],
      explanation: 'Soluble lead and iodide ions unite to form insoluble crystalline Lead Iodide (PbI2), producing the famed "Golden Rain" sparkling precipitate.',
      hinglishExplanation: 'Lead Nitrate aur Potassium Iodide milkar chamakdaar sone ke rang ka "Golden Rain" PbI2 precipitate banate hain.',
      safetyWarnings: ['Toxic Lead compound - do not ingest!']
    };
  }

  // 6. Silver Chloride Precipitate (AgNO3 + NaCl)
  if (set.has('agno3') && (set.has('nacl') || set.has('hcl'))) {
    return {
      id: 'silver_chloride_precipitate',
      occurs: true,
      balancedEquation: 'AgNO3(aq) + NaCl(aq) -> AgCl(s)v + NaNO3(aq)',
      reactionType: 'Precipitation / Halide Test',
      visuals: {
        liquidColor: '#F8FAFC',
        precipitateColor: 'White Curdy Silver Chloride Precipitate',
        precipitateHex: '#FFFFFF',
        hasBubbles: false,
        smokeLevel: 0,
        isExplosive: false
      },
      thermodynamics: {
        temperatureDelta: 2.0,
        finalpH: 6.5,
        enthalpyEstimate: '-65.7 kJ/mol'
      },
      products: [
        { formula: 'AgCl', name: 'Silver Chloride', state: 's' },
        { formula: 'NaNO3', name: 'Sodium Nitrate', state: 'aq' }
      ],
      explanation: 'Ag⁺ ions bind strongly with Cl⁻ ions forming insoluble curdy white AgCl precipitate that darkens under light.',
      hinglishExplanation: 'AgNO3 aur NaCl milkar safed (white) curd jaisa AgCl precipitate banate hain.',
      safetyWarnings: ['Silver nitrate stains skin black in sunlight.']
    };
  }

  // 7. Elephant Toothpaste / H2O2 Decomposition (H2O2 + KI)
  if (set.has('h2o2') && set.has('ki')) {
    return {
      id: 'elephant_toothpaste',
      occurs: true,
      balancedEquation: '2H2O2(aq) --(KI Catalyst)--> 2H2O(l) + O2(g)^',
      reactionType: 'Catalytic Decomposition',
      visuals: {
        liquidColor: '#FEF3C7',
        hasBubbles: true,
        gasName: 'Oxygen Gas (O2)',
        smokeLevel: 4,
        isExplosive: false
      },
      thermodynamics: {
        temperatureDelta: 42.0, // Hot foam!
        finalpH: 7.0,
        enthalpyEstimate: '-196 kJ/mol (Highly Exothermic)'
      },
      products: [
        { formula: 'H2O', name: 'Water', state: 'l' },
        { formula: 'O2', name: 'Oxygen Gas', state: 'g' }
      ],
      explanation: 'Iodide ions catalyze rapid exothermic decomposition of H2O2 into steam, water, and oxygen gas, creating a dramatic foaming surge.',
      hinglishExplanation: 'KI catalyst ki vajah se H2O2 tezz garmi aur Oxygen gas ke jhaag (foam) me decompose ho jaata hai ("Elephant Toothpaste"!).',
      safetyWarnings: ['Hot steam & exothermic foam - handle with thermal gloves!']
    };
  }

  // 8. Metal Displacement (Fe + CuSO4)
  if (set.has('fe_filings') && set.has('cuso4')) {
    return {
      id: 'iron_copper_displacement',
      occurs: true,
      balancedEquation: 'Fe(s) + CuSO4(aq) -> FeSO4(aq) + Cu(s)v',
      reactionType: 'Single Displacement / Redox',
      visuals: {
        liquidColor: '#86EFAC', // Blue CuSO4 turns pale green FeSO4!
        precipitateColor: 'Reddish-Brown Copper Metal Plating',
        precipitateHex: '#B45309',
        hasBubbles: false,
        smokeLevel: 0,
        isExplosive: false
      },
      thermodynamics: {
        temperatureDelta: 8.0,
        finalpH: 4.5,
        enthalpyEstimate: '-154 kJ/mol'
      },
      products: [
        { formula: 'FeSO4', name: 'Iron(II) Sulfate (Pale Green)', state: 'aq' },
        { formula: 'Cu', name: 'Copper Deposit (Reddish Brown)', state: 's' }
      ],
      explanation: 'More reactive Iron oxidizes to Fe²⁺, displacing Cu²⁺ ions which reduce to reddish elemental Copper metal.',
      hinglishExplanation: 'Lohe (Iron) ki reactivity Copper se zyada hoti hai, isiliye neela solution hara (FeSO4) ho jaata hai aur lal Copper jam jata hai.',
      safetyWarnings: ['Dispose of copper waste safely.']
    };
  }

  // 9. Metal Acid Reactivity (Zn + HCl)
  if (set.has('zn_granules') && set.has('hcl')) {
    return {
      id: 'zn_hcl',
      occurs: true,
      balancedEquation: 'Zn(s) + 2HCl(aq) -> ZnCl2(aq) + H2(g)^',
      reactionType: 'Single Displacement / Gas Evolution',
      visuals: {
        liquidColor: '#F8FAFC',
        hasBubbles: true,
        gasName: 'Hydrogen Gas (H2)',
        smokeLevel: 1,
        isExplosive: false
      },
      thermodynamics: {
        temperatureDelta: 15.0,
        finalpH: 4.0,
        enthalpyEstimate: '-153 kJ/mol'
      },
      products: [
        { formula: 'ZnCl2', name: 'Zinc Chloride', state: 'aq' },
        { formula: 'H2', name: 'Hydrogen Gas', state: 'g' }
      ],
      explanation: 'Zinc reacts with Hydrochloric Acid releasing flammable Hydrogen gas. Hydrogen can be tested with a lit match ("Pop sound" test!).',
      hinglishExplanation: 'Zinc metal acid se milkar Hydrogen gas (H2) nikalata hai. Is gas ke paas jalti tili lane par "Pop" sound aata hai!',
      safetyWarnings: ['Hydrogen gas is highly flammable! Keep flames away.']
    };
  }

  // 10. Alkali Metal Explosion: Sodium + Water (Na + H2O)
  if (set.has('na_metal') && set.has('water')) {
    return {
      id: 'na_water_explosion',
      occurs: true,
      balancedEquation: '2Na(s) + 2H2O(l) -> 2NaOH(aq) + H2(g)^ + Heat/Flame',
      reactionType: 'Violent Redox / Combustion',
      visuals: {
        liquidColor: set.has('phenolphthalein') ? '#EC4899' : '#E0F2FE',
        hasBubbles: true,
        gasName: 'Hydrogen Gas (H2)',
        flameColor: 'Bright Yellow Sodium Flame',
        smokeLevel: 7,
        isExplosive: true
      },
      thermodynamics: {
        temperatureDelta: 65.0, // Violent heat explosion!
        finalpH: 13.5,
        enthalpyEstimate: '-368 kJ/mol (Violent Exothermic)'
      },
      products: [
        { formula: 'NaOH', name: 'Sodium Hydroxide (Strong Alkali)', state: 'aq' },
        { formula: 'H2', name: 'Hydrogen Gas', state: 'g' }
      ],
      explanation: 'Sodium rapidly transfers electrons to water, generating heat, flammable H2 gas, and yellow flame before exploding into alkaline NaOH!',
      hinglishExplanation: 'Sodium paani par tairte hue bohot tezz garmi, peeli aag aur Hydrogen gas paida karke dhamaaka (explosion) karta hai!',
      safetyWarnings: ['CRITICAL DANGER: Explosive alkali reaction! Wear full protective visor!']
    };
  }

  // 11. Lime Water CO2 Milkiness Test (Ca(OH)2 + NaHCO3 + HCl)
  if (set.has('ca_oh2') && set.has('nahco3') && set.has('hcl')) {
    return {
      id: 'limewater_milky',
      occurs: true,
      balancedEquation: 'Ca(OH)2(aq) + CO2(g) -> CaCO3(s)v (Milky White) + H2O(l)',
      reactionType: 'Precipitation / CO2 Test',
      visuals: {
        liquidColor: '#F1F5F9',
        precipitateColor: 'Milky White Calcium Carbonate Precipitate',
        precipitateHex: '#FFFFFF',
        hasBubbles: true,
        gasName: 'CO2',
        smokeLevel: 0,
        isExplosive: false
      },
      thermodynamics: {
        temperatureDelta: 3.0,
        finalpH: 8.5,
        enthalpyEstimate: '-113 kJ/mol'
      },
      products: [
        { formula: 'CaCO3', name: 'Calcium Carbonate (Chalk/Milky)', state: 's' },
        { formula: 'H2O', name: 'Water', state: 'l' }
      ],
      explanation: 'Carbon dioxide gas bubbling through lime water produces insoluble fine CaCO3 particles, giving the solution its signature milky appearance.',
      hinglishExplanation: 'CO2 gas Lime Water (Ca(OH)2) ko CaCO3 ke white precipitate ki vajah se doodhila (milky) bana deti hai.',
      safetyWarnings: ['Limewater is alkaline.']
    };
  }

  // 12. Bunsen Heating of Magnesium Ribbon
  if (set.has('mg_ribbon') && isHeating) {
    return {
      id: 'burn_mg',
      occurs: true,
      balancedEquation: '2Mg(s) + O2(g) -> 2MgO(s) (Blinding White Flame)',
      reactionType: 'Combustion / Oxidation',
      visuals: {
        liquidColor: '#FFFFFF',
        precipitateColor: 'White Ash Powder of Magnesium Oxide (MgO)',
        precipitateHex: '#FFFFFF',
        hasBubbles: false,
        flameColor: 'Blinding White Light Flame',
        smokeLevel: 6,
        isExplosive: false
      },
      thermodynamics: {
        temperatureDelta: 120.0,
        finalpH: 10.5,
        enthalpyEstimate: '-1204 kJ/mol'
      },
      products: [
        { formula: 'MgO', name: 'Magnesium Oxide Ash', state: 's' }
      ],
      explanation: 'Magnesium metal burns intensely in oxygen, emitting intense ultraviolet and white light while forming white basic MgO powder ash.',
      hinglishExplanation: 'Magnesium ribbon ko jalane par bright blinding white light nikalati hai aur MgO ki safed raakh (ash) banti hai.',
      safetyWarnings: ['Do not stare directly at burning Magnesium light! High UV rays!']
    };
  }

  // 13. Smart Fallback for any Multi-Chemical Solution / Mixture
  if (reagentIds.length >= 2) {
    const isAcidic = set.has('hcl') || set.has('h2so4') || set.has('hno3') || set.has('ch3cooh');
    const isBasic = set.has('naoh') || set.has('koh') || set.has('nh3_aq') || set.has('ca_oh2');
    const hasWater = set.has('water') || set.has('h2o');

    let calculatedpH = 7.0;
    if (isAcidic && !isBasic) calculatedpH = 2.5;
    else if (isBasic && !isAcidic) calculatedpH = 11.5;
    else if (isAcidic && isBasic) calculatedpH = 7.0;

    const eqStr = reagentIds.map((r) => r.toUpperCase()).join(' + ') + ' -> Solution Mixture / Solvation';

    return {
      id: 'dynamic_mixture_' + reagentIds.join('_'),
      occurs: isAcidic && isBasic,
      balancedEquation: isAcidic && isBasic ? `${reagentIds[0].toUpperCase()} + ${reagentIds[1].toUpperCase()} -> Salt + Water (Neutralization)` : eqStr,
      reactionType: isAcidic && isBasic ? 'Acid-Base Neutralization' : 'Solution Solvation & Homogeneous Mix',
      visuals: {
        liquidColor: isAcidic ? '#E0F2FE' : isBasic ? '#F1F5F9' : '#38BDF8',
        hasBubbles: isHeating,
        smokeLevel: isHeating ? 2 : 0,
        isExplosive: false
      },
      thermodynamics: {
        temperatureDelta: isHeating ? 15.0 : (isAcidic && isBasic ? 12.0 : 0),
        finalpH: calculatedpH,
        enthalpyEstimate: isAcidic && isBasic ? '-57.1 kJ/mol' : '0 kJ/mol'
      },
      products: reagentIds.map((r) => ({
        formula: r.toUpperCase(),
        name: `${r.toUpperCase()} Ions in Solution`,
        state: 'aq'
      })),
      explanation: 'The chemicals dissolve and disperse into an aqueous ionic state, adjusting the overall hydronium ion concentration (pH) of the beaker.',
      hinglishExplanation: 'Beaker me milaaye gaye chemicals aapas me ghul kar homogeneous solution banaate hain aur pH probe par hydronium level adjust karte hain.',
      safetyWarnings: isAcidic || isBasic ? ['Wear lab goggles! Corrosive chemicals in mixture.'] : ['Standard chemistry lab precautions apply.']
    };
  }

  return null;
}
