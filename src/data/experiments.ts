import { LabExperiment } from '../types';

export const LAB_EXPERIMENTS: LabExperiment[] = [
  {
    id: 'exp_1',
    title: 'Acid-Base Neutralization Titration',
    titleHindi: 'Acid-Base Neutralization Titration',
    difficulty: 'Easy',
    category: 'Titration & Indicators',
    objective: 'Neutralize 1.0 M Hydrochloric Acid (HCl) with Sodium Hydroxide (NaOH) using Phenolphthalein indicator to observe the color shift.',
    objectiveHindi: 'Phenolphthalein indicator ki madad se HCl acid ko NaOH base se neutral karke color change observe karein.',
    initialSetup: {
      reagents: [
        { id: 'hcl', amount: 50 },
        { id: 'phenolphthalein', amount: 5 }
      ],
      temperature: 25
    },
    steps: [
      {
        stepNumber: 1,
        instruction: 'Observe the initial beaker containing 50 mL HCl with Phenolphthalein. Note that it is completely colorless in acidic pH.',
        instructionHindi: 'Shuruat me 50 mL HCl me Phenolphthalein mila hai. Kyunki yeh acidic pH hai, ghol colorless hai.',
      },
      {
        stepNumber: 2,
        instruction: 'Slowly dispense Sodium Hydroxide (NaOH) from the shelf into the beaker.',
        instructionHindi: 'Shelf se Sodium Hydroxide (NaOH) ko beaker me milaayein.',
        targetReagentId: 'naoh',
        targetAction: 'add'
      },
      {
        stepNumber: 3,
        instruction: 'Observe the instant color transformation to vibrant pink / magenta as the pH reaches alkaline (> 8.2)!',
        instructionHindi: 'Jaise hi solution alkaline (pH > 8.2) hota hai, ghol bohot pyare pink/magenta rang me badal jaata hai!',
        targetCondition: 'color_pink'
      }
    ],
    expectedEquation: 'HCl(aq) + NaOH(aq) -> NaCl(aq) + H2O(l)',
    explanation: 'Phenolphthalein is an acid-base indicator that is colorless in acid (pH < 8.2) and turns vivid pink in alkali (pH > 8.2) due to deprotonation of the indicator dye molecules.',
    explanationHindi: 'Phenolphthalein indicator acid me colorless aur base me pink hota hai kyunki basic pH me iska molecule deprotonate hokar light absorb karta hai.',
    quiz: [
      {
        question: 'What color does Phenolphthalein turn in an alkaline solution (pH > 8.2)?',
        options: ['Yellow', 'Vivid Pink / Magenta', 'Red', 'Blue'],
        correctIndex: 1,
        explanation: 'In alkaline solutions with pH > 8.2, Phenolphthalein turns a distinctive bright pink/magenta color.'
      },
      {
        question: 'What type of chemical reaction occurs between HCl and NaOH?',
        options: ['Combustion', 'Decomposition', 'Acid-Base Neutralization', 'Sublimation'],
        correctIndex: 2,
        explanation: 'An acid and a base react to form salt (NaCl) and water (H2O) in a neutralization reaction.'
      }
    ]
  },
  {
    id: 'exp_2',
    title: 'Synthesis of Golden Rain (Lead Iodide Precipitate)',
    titleHindi: 'Golden Rain (Lead Iodide Precipitate) Laboratory',
    difficulty: 'Medium',
    category: 'Precipitation Reactions',
    objective: 'Synthesize sparkling golden Lead Iodide (PbI2) crystals by combining Lead Nitrate and Potassium Iodide solution.',
    objectiveHindi: 'Lead Nitrate aur Potassium Iodide ko milaakar sone jaisa chamakdaar Golden Rain PbI2 precipitate banayein.',
    initialSetup: {
      reagents: [
        { id: 'pb_no3_2', amount: 40 }
      ],
      temperature: 25
    },
    steps: [
      {
        stepNumber: 1,
        instruction: 'You have 40 mL of clear Lead(II) Nitrate [Pb(NO3)2] solution in your flask.',
        instructionHindi: 'Aapke pass 40 mL clear Lead Nitrate [Pb(NO3)2] solution hai.',
      },
      {
        stepNumber: 2,
        instruction: 'Dispense Potassium Iodide (KI) solution into the flask.',
        instructionHindi: 'Potassium Iodide (KI) solution ko flask me milaayein.',
        targetReagentId: 'ki',
        targetAction: 'add'
      },
      {
        stepNumber: 3,
        instruction: 'Watch the double displacement reaction produce brilliant golden yellow Lead Iodide (PbI2) precipitate!',
        instructionHindi: 'Dekhiye kaise double displacement reaction se sone ke jaisa chamakdaar peela PbI2 precipitate banta hai!',
        targetCondition: 'precipitate_gold'
      }
    ],
    expectedEquation: 'Pb(NO3)2(aq) + 2KI(aq) -> PbI2(s)v + 2KNO3(aq)',
    explanation: 'Soluble Pb²⁺ and I⁻ ions rapidly bind together to form Lead(II) Iodide (PbI2), an insoluble ionic compound that precipitates out as glittering golden yellow crystals.',
    explanationHindi: 'Lead ions (Pb²⁺) aur Iodide ions (I⁻) milkar aghulansheel (insoluble) PbI2 crystals banate hain jo sone ki tarah chamakate hain.',
    quiz: [
      {
        question: 'What is the chemical formula of the golden precipitate formed in this reaction?',
        options: ['PbNO3', 'PbI2', 'KNO3', 'KI2'],
        correctIndex: 1,
        explanation: 'Lead(II) Iodide has the formula PbI2 and forms golden crystals.'
      }
    ]
  },
  {
    id: 'exp_3',
    title: 'Gas Evolution & Pop Test (Zinc + HCl)',
    titleHindi: 'Hydrogen Gas Evolution & Pop Test Lab',
    difficulty: 'Medium',
    category: 'Gas Evolution & Displacement',
    objective: 'Produce Hydrogen gas by reacting Zinc granules with Hydrochloric Acid and measure gas effervescence.',
    objectiveHindi: 'Zinc metal aur HCl ko milaakar Hydrogen gas paida karein aur uski effervescence observe karein.',
    initialSetup: {
      reagents: [
        { id: 'hcl', amount: 50 }
      ],
      temperature: 25
    },
    steps: [
      {
        stepNumber: 1,
        instruction: 'Start with 50 mL of Hydrochloric Acid (HCl) in the beaker.',
        instructionHindi: 'Beaker me 50 mL Hydrochloric Acid (HCl) hai.',
      },
      {
        stepNumber: 2,
        instruction: 'Add Zinc Granules (Zn) into the acid.',
        instructionHindi: 'Acid me Zinc Granules (Zn) daalein.',
        targetReagentId: 'zn_granules',
        targetAction: 'add'
      },
      {
        stepNumber: 3,
        instruction: 'Observe the vigorous effervescence and bubbling of flammable Hydrogen Gas (H2)!',
        instructionHindi: 'Zinc acid se react karke Hydrogen gas ki tezz bubbling paida karta hai!',
        targetCondition: 'bubbles_h2'
      }
    ],
    expectedEquation: 'Zn(s) + 2HCl(aq) -> ZnCl2(aq) + H2(g)^',
    explanation: 'Zinc is higher than hydrogen in the electrochemical reactivity series, so it displaces hydrogen ions (H⁺) from acid to yield Zn²⁺ and combustible H2 gas.',
    explanationHindi: 'Zinc metal hydrogen se zyada reactive hota hai, isiliye acid se H⁺ ions ko displace karke H2 gas release karta hai.',
    quiz: [
      {
        question: 'What gas is evolved when Zinc reacts with Hydrochloric Acid?',
        options: ['Oxygen (O2)', 'Carbon Dioxide (CO2)', 'Hydrogen (H2)', 'Chlorine (Cl2)'],
        correctIndex: 2,
        explanation: 'Metal + Acid yields Metal Salt + Hydrogen Gas (H2).'
      }
    ]
  },
  {
    id: 'exp_4',
    title: 'Catalytic Decomposition: Elephant Toothpaste',
    titleHindi: 'Elephant Toothpaste Foaming Reaction',
    difficulty: 'Advanced',
    category: 'Exothermic & Catalysis',
    objective: 'Catalyze the rapid decomposition of Hydrogen Peroxide using Potassium Iodide to generate hot foaming Oxygen gas.',
    objectiveHindi: 'Potassium Iodide catalyst se H2O2 ko decompose karke bohot sara garam jhaag (foam) banayein.',
    initialSetup: {
      reagents: [
        { id: 'h2o2', amount: 60 }
      ],
      temperature: 25
    },
    steps: [
      {
        stepNumber: 1,
        instruction: 'Beaker contains 60 mL concentrated Hydrogen Peroxide (H2O2).',
        instructionHindi: 'Beaker me 60 mL concentrated Hydrogen Peroxide (H2O2) hai.',
      },
      {
        stepNumber: 2,
        instruction: 'Add Potassium Iodide (KI) as a catalyst to trigger decomposition.',
        instructionHindi: 'Decomposition trigger karne ke liye Potassium Iodide (KI) catalyst daalein.',
        targetReagentId: 'ki',
        targetAction: 'add'
      },
      {
        stepNumber: 3,
        instruction: 'Watch the dramatic surge of oxygen foam and high thermal heat spike (+42°C rise)!',
        instructionHindi: 'Dekhiye kaise tezz garmi (+42°C spike) ke saath Oxygen gas ka foam ubalta hai!',
        targetCondition: 'foam_surge'
      }
    ],
    expectedEquation: '2H2O2(aq) --(KI Catalyst)--> 2H2O(l) + O2(g)^',
    explanation: 'Iodide ions act as a homogenous catalyst that lowers activation energy for H2O2 decomposition, yielding rapid exothermic release of oxygen gas and steam.',
    explanationHindi: 'Iodide ion catalyst activation energy ko kam kar deta hai, jisse reaction bohot tezz aur garmi dene waali ho jati hai.',
    quiz: [
      {
        question: 'What is the role of Potassium Iodide (KI) in this reaction?',
        options: ['Reactant that gets consumed', 'Homogenous Catalyst', 'Solvent', 'pH Buffer'],
        correctIndex: 1,
        explanation: 'KI acts as a catalyst; it speeds up H2O2 decomposition without being permanently consumed.'
      }
    ]
  }
];
