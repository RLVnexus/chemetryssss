export type ElementCategory =
  | 'alkali'
  | 'alkaline'
  | 'transition'
  | 'post-transition'
  | 'metalloid'
  | 'nonmetal'
  | 'halogen'
  | 'noble'
  | 'lanthanide'
  | 'actinide';

export interface ElementData {
  number: number;
  symbol: string;
  name: string;
  mass: number;
  category: ElementCategory;
  period: number;
  group: number;
  phase: 'solid' | 'liquid' | 'gas';
  color: string; // Hex or CSS color
  electronConfig: string;
  electronegativity?: number;
  density?: number;
  summary: string;
  summaryHinglish?: string;
  hazards: string[];
  imageUrl?: string;
  structure3D?: string;
}

export interface Reagent {
  id: string;
  name: string;
  nameHindi?: string;
  formula: string;
  category: 'acid' | 'base' | 'salt' | 'indicator' | 'metal' | 'gas' | 'solvent' | 'oxide' | 'organic';
  state: 'solid' | 'liquid' | 'gas' | 'solution';
  color: string; // CSS hex or rgba
  defaultConcentration?: number; // Molar (M) or %
  pH?: number;
  molarMass: number;
  density?: number; // g/mL
  hazards: ('corrosive' | 'flammable' | 'toxic' | 'explosive' | 'irritant' | 'oxidizer')[];
  description: string;
  descriptionHinglish: string;
  imageUrl?: string;
  structure3D?: string;
}

export interface VesselContentsItem {
  reagentId: string;
  name: string;
  formula: string;
  amount: number; // in mL for liquid, or g for solid
  concentration?: number; // Molar
  state: 'solid' | 'liquid' | 'gas' | 'solution';
  color: string;
  molarMass: number;
}

export type VesselType = 'beaker_250' | 'beaker_500' | 'flask_erlenmeyer' | 'test_tube' | 'graduated_cylinder';

export interface ReactionResult {
  id: string;
  occurs: boolean;
  balancedEquation: string;
  reactionType: string;
  visuals: {
    liquidColor: string;
    precipitateColor?: string | null;
    precipitateHex?: string | null;
    hasBubbles: boolean;
    gasName?: string | null;
    flameColor?: string | null;
    smokeLevel: number;
    isExplosive: boolean;
  };
  thermodynamics: {
    temperatureDelta: number; // °C change
    finalpH: number;
    enthalpyEstimate: string;
  };
  products: {
    formula: string;
    name: string;
    state: 's' | 'l' | 'g' | 'aq';
    amount?: string;
  }[];
  explanation: string;
  hinglishExplanation: string;
  safetyWarnings: string[];
}

export interface JournalEntry {
  id: string;
  timestamp: string;
  inputs: { name: string; formula: string; amount: string }[];
  temperature: number;
  pH: number;
  reaction?: ReactionResult;
  notes?: string;
}

export interface LabExperiment {
  id: string;
  title: string;
  titleHindi: string;
  difficulty: 'Easy' | 'Medium' | 'Advanced';
  category: string;
  objective: string;
  objectiveHindi: string;
  initialSetup: {
    reagents: { id: string; amount: number }[];
    temperature?: number;
  };
  steps: {
    stepNumber: number;
    instruction: string;
    instructionHindi: string;
    targetReagentId?: string;
    targetAction?: 'add' | 'heat' | 'stir' | 'measure_ph';
    targetCondition?: string;
  }[];
  expectedEquation: string;
  explanation: string;
  explanationHindi: string;
  quiz: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }[];
}
