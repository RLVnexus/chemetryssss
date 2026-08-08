import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize GoogleGenAI server-side lazy
let aiClient: GoogleGenAI | null = null;
function getGenAI() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not set. Gemini features will fall back to local rule engine.");
      return null;
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// API Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// API: Predict Custom Chemical Reaction using Gemini 3.6 Flash
app.post("/api/predict-reaction", async (req, res) => {
  try {
    const { chemicals, temperature, isHeating, currentpH } = req.body;

    if (!chemicals || !Array.isArray(chemicals) || chemicals.length === 0) {
      return res.status(400).json({ error: "At least one chemical is required" });
    }

    const ai = getGenAI();
    if (!ai) {
      return res.status(200).json({
        fallback: true,
        error: "AI service unavailable. Using local rule engine.",
      });
    }

    const prompt = `You are a world-class chemistry lab simulator AI engine. Analyze the following chemical mixture and physical conditions in a laboratory beaker:
Mixture components: ${JSON.stringify(chemicals)}
Current Temperature: ${temperature}°C
Bunsen Burner Heating: ${isHeating ? "ACTIVE" : "OFF"}
Initial pH: ${currentpH}

Predict if a chemical reaction occurs. Provide the balanced chemical equation, visual changes (liquid color in hex code like '#3b82f6', precipitate color/state, gas evolution, flame color, explosion risk), thermodynamics (temperature change in °C, final pH 0-14), products formed, safety warnings, and detailed molecular explanations in both English and clear, friendly Hinglish for Indian chemistry students!`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        systemInstruction:
          "You are an expert Virtual Chemistry Lab AI Simulator. Provide strictly valid JSON according to the schema. Calculate realistic color hex codes, pH values, gas/precipitate effects, and educational explanations.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            occurs: { type: Type.BOOLEAN, description: "Whether a chemical reaction or significant physical change occurs" },
            balancedEquation: { type: Type.STRING, description: "Balanced chemical equation with state symbols e.g. 2Na(s) + 2H2O(l) -> 2NaOH(aq) + H2(g)" },
            reactionType: { type: Type.STRING, description: "Type of reaction e.g. Acid-Base Neutralization, Precipitation, Redox, Combustion, Decomposition, No Reaction" },
            visuals: {
              type: Type.OBJECT,
              properties: {
                liquidColor: { type: Type.STRING, description: "Hex color code for the solution e.g. '#3b82f6' or 'transparent'" },
                precipitateColor: { type: Type.STRING, description: "Color or formula of precipitate formed, or null/none" },
                precipitateHex: { type: Type.STRING, description: "Hex color code of precipitate e.g. '#ffffff' for AgCl, '#facc15' for PbI2, or null" },
                hasBubbles: { type: Type.BOOLEAN, description: "True if gas effervescence / bubbles are produced" },
                gasName: { type: Type.STRING, description: "Name/Formula of gas released e.g. CO2, H2, O2, NO2 or none" },
                flameColor: { type: Type.STRING, description: "Flame color if burning/combustion or flame test occurs (e.g. 'crimson', 'violet', 'yellow', 'green', 'none')" },
                smokeLevel: { type: Type.INTEGER, description: "0 to 10 smoke intensity" },
                isExplosive: { type: Type.BOOLEAN, description: "True if violent or explosive reaction occurs" }
              },
              required: ["liquidColor", "hasBubbles", "isExplosive"]
            },
            thermodynamics: {
              type: Type.OBJECT,
              properties: {
                temperatureDelta: { type: Type.NUMBER, description: "Temperature change in °C (positive for exothermic, negative for endothermic)" },
                finalpH: { type: Type.NUMBER, description: "Calculated final pH of the solution from 0 to 14" },
                enthalpyEstimate: { type: Type.STRING, description: "Estimated enthalpy change e.g. '-57.1 kJ/mol (Exothermic)'" }
              },
              required: ["temperatureDelta", "finalpH"]
            },
            products: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  formula: { type: Type.STRING },
                  name: { type: Type.STRING },
                  state: { type: Type.STRING, description: "'s', 'l', 'g', or 'aq'" },
                  amount: { type: Type.STRING }
                },
                required: ["formula", "name", "state"]
              }
            },
            explanation: { type: Type.STRING, description: "Detailed scientific explanation in English of mechanism and bonding" },
            hinglishExplanation: { type: Type.STRING, description: "Friendly Hinglish explanation for students (e.g. Jab aap HCl aur NaOH ko milaate hain...)" },
            safetyWarnings: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Safety guidelines and hazards (e.g. Wear eye protection, toxic fumes)"
            }
          },
          required: ["occurs", "balancedEquation", "reactionType", "visuals", "thermodynamics", "products", "explanation", "hinglishExplanation", "safetyWarnings"]
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    return res.json(result);
  } catch (err: any) {
    console.warn("Gemini API prediction rate limited or unavailable, falling back to rule engine:", err?.message || err);
    return res.status(200).json({
      fallback: true,
      error: "rate_limited_or_unavailable",
      message: "API quota exceeded. Using local deterministic lab reaction engine."
    });
  }
});

// API: AI Chemistry Tutor / Q&A Assistant
app.post("/api/ai-tutor", async (req, res) => {
  try {
    const { query, language = "hinglish" } = req.body;
    if (!query) {
      return res.status(400).json({ error: "Query is required" });
    }

    const ai = getGenAI();
    if (!ai) {
      return res.status(200).json({
        answer: "Offline Mode: AI service is currently unavailable. Please check chemical reactions on the 3D Workbench!"
      });
    }

    const prompt = `You are a virtual chemistry lab professor and interactive tutor. Answer the student's question clearly, concisely, and with engaging examples.
Question: ${query}
Preferred Language: ${language} (if hinglish, mix Hindi written in Latin script with clear English chemistry terms so Indian high school and college students can easily grasp).

Include:
1. Direct answer with clear chemical logic
2. Balanced equations if applicable
3. Real-world applications or lab tips
4. Safety / precautions if relevant`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are a warm, knowledgeable, interactive virtual Chemistry Professor. Give clear, formatted, accessible answers."
      }
    });

    return res.json({ answer: response.text });
  } catch (err: any) {
    console.warn("Gemini API Tutor error or rate limit:", err?.message || err);
    return res.status(200).json({
      answer: "Note: AI service is currently in local offline mode due to API quota limits. For chemistry questions: ensure proper balance of chemical equations according to law of conservation of mass, wear protective goggles when handling acids and bases, and check the pH level on the 3D probe!"
    });
  }
});

// Start Express server with Vite middleware in development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
