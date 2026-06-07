import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialize Gemini API client to avoid startup crash if key is missing
let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      throw new Error("GEMINI_API_KEY environment variable is not set up");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Success & Failure fallback generators
const successFallbacks = [
  "TOP SECRET: decrypted reports confirm the Panzer Division has halted advance. Turing's team has broken the cipher, giving allied high command crucial tactical advantage.",
  "DECRYPTION ADVANTAGE: intercept data suggests Admiral Dönitz is redeploying Kriegsmarine U-boats to grid Quadrant 4. Team Turing secures the Atlantic supply lines.",
  "CLASSIFIED REVELATION: broken transmission exposes German infantry movements near El Alamein. Intelligence has forwarded precise coordinates to strategic command.",
  "MILITARY TRIUMPH: cipher cracked. Station X has successfully read the high-frequency Luftwaffe command codes, shifting the balance of air defense."
];

const failureFallbacks = [
  "You play with children's toys, Englishman; our rotors are far beyond your primitive machines!",
  "A million years of your mechanical 'Bomba' would not pierce the unbreakable system of our high command!",
  "Are these the brilliant minds of Bletchley? My grandmother decodes telegraphs faster than your team!",
  "Keep spinning your rusty wheels, Turing — the Enigma remains a heavy lock you have no key for!"
];

app.post("/api/gemini/generate-dispatch", async (req, res) => {
  const { status, level, cipherName, plaintext, encrypted } = req.body;
  
  try {
    const ai = getAiClient();
    
    let prompt = "";
    if (status === "success") {
      prompt = `You are an expert military historian. Generate a 2-sentence 1942 WWII military dispatch intelligence report celebrating the decoding of the message "${encrypted}" into the plaintext "${plaintext}" on Level ${level} (${cipherName}) by Alan Turing's team at Bletchley Park. Keep it intense, authentic, historical, and written in a "TOP SECRET // ULTRA" army dispatch style. Do not use any markdown formatting or asterisks, just plain text with a dramatic intelligence tone. No quotes.`;
    } else {
      prompt = `You are a proud, highly confident Axis Enigma Commander in 1942. Generate a 1-sentence sarcastic, arrogant, and mocking peak taunt directed at the Allied / British codebreakers at Bletchley Park who failed to decode a Level ${level} (${cipherName}) message where the encrypted text was "${encrypted}". The tone should be theatrical, superior, and period-accurate. Do not use any markdown or asterisks, and do not use quotes, just plain text.`;
    }
    
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        temperature: 0.8,
      }
    });
    
    const text = response.text || (status === "success" ? successFallbacks[Math.floor(Math.random() * successFallbacks.length)] : failureFallbacks[Math.floor(Math.random() * failureFallbacks.length)]);
    res.json({ text: text.trim() });
    
  } catch (error: any) {
    console.error("Gemini API call failed or key is missing. Using pre-fabricated fallback dispatch.");
    // Graceful fallback behavior
    const fallbackText = status === "success" 
      ? successFallbacks[Math.floor(Math.random() * successFallbacks.length)]
      : failureFallbacks[Math.floor(Math.random() * failureFallbacks.length)];
    res.json({ text: fallbackText });
  }
});

app.post("/api/gemini/generate-bombe-hint", async (req, res) => {
  const { level, cipherName, plaintext, encrypted } = req.body;
  
  try {
    const ai = getAiClient();
    
    const prompt = `You are the Bletchley Park Bombe Machine Analysis Engine in 1942.
The codebreaker is trying to decrypt an encrypted signal.
Current details:
- Level ${level}
- Cipher Type: ${cipherName}
- Encrypted signal: "${encrypted}"
- Real plaintext: "${plaintext}"

Generate a short, smart, highly contextual cryptographic analysis hint. Let it read like a mechanical intelligence computation printout. Suggest structural clues (e.g. for Caesar, mention alphabetical offsets of 3; for Atbash, mention mirror-flips 'B' to 'Y'; for Vigenere, how key letters cycle; for Rotor Shift, explain progressive step shifts; for Enigma, how letters never encrypt to themselves).
Keep the tip brief (1 or 2 lines maximum), tense, authentic to 1942 military codebreaking, and in plain text (no markdown formatting, no stars, no quotes, no hashes).`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        temperature: 0.7,
      }
    });
    
    const text = response.text || "BOMBE ENGINE CLUE CORRELATED: CHECK SHIFT PATTERNS OPERATOR.";
    res.json({ text: text.trim() });
    
  } catch (error: any) {
    console.error("Bombe hint API key is missing or failed:", error);
    const fallbackHints: Record<number, string> = {
      1: "BOMBE DECRYPTION CORRELATION: Standard offset index of 3 detected. This is a classical Caesar Cipher. Subtracting 3 values from character values should reveal Professor Turing's name.",
      2: "BOMBE DECRYPTION CORRELATION: Flipped mirror-style mapping recorded. Key offsets correspond to character inversion (A<->Z, B<->Y). The result is where we are stationed.",
      3: "BOMBE DECRYPTION CORRELATION: Polyalphabetic shift based on key characters 'K', 'E', and 'Y'. Cycle through these keys to subtract values from the ciphertext T-W-W-Y-V-J.",
      4: "BOMBE DECRYPTION CORRELATION: Incremental progressive shifts (+1 for index 1, +2 for index 2, +3 for index 3) detected. Subtract current index from ciphertext character position.",
      5: "BOMBE DECRYPTION CORRELATION: Standard Enigma rotor pathway. Remember the machine's fatal flaw: no character is ever mapped onto itself in any rotor state."
    };
    const text = fallbackHints[level] || "BOMBE GENERAL SYNC: Adjust matching registers to index values.";
    res.json({ text });
  }
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
