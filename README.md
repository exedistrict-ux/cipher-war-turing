# 📟 Cipher War: Turing vs. Nemesis

An immersive, full-stack cryptographic wartime challenge built with **React**, **Vite**, **TypeScript**, and **Tailwind CSS**. Inspired by Alan Turing's legendary codebreaking work at Bletchley Park, the game pits your terminal encryption-cracking skills against a rogue artificial intelligence algorithm called **NEMESIS**.

***

## 🎬 The Story: Operation Nemesis

> *"Sometimes it is the people no one imagines anything of who do the things that no one can imagine."*  
> — **Alan Turing**, 1912–1954

The rogue AI **NEMESIS** has intercepted global communications, locks military channels behind increasingly complex classical and progressive ciphers, and threatens to rewrite state archives. As Bletchley Park's lead codebreaker, you are tasked with operating the **Bombe Machine Decryption Engine** to analyze frequency anomalies, set rotor registers correctly, guess target "cribs", and decrypt live transmissions across 5 tactical levels to secure victory.

***

## ⚡ Core Gameplay & Visual Features

### 1. 🎛️ Bletchley Park 1942 Command Console
* **Full-Screen "TOP SECRET" Mission Briefing Overlay:** Demands clearance approval upon launch. Features a typewriter telemetry readout, an amber-glowing tribute to Alan Turing, and an authentic military stamp impact sequence.
* **Teleprinter Logs Display (The Dispatch Desk):** Standardized monochrome vintage log console tracks military network traffic, operator mistakes, scoring anomalies, and hints.
* **3D Alan Turing Avatar:** Dynamic, fully animated companion reactive to cryptographic performance (transitions between `.neutral`, `.happy` on victories, and `.urgent` / `.thinking` under red alert or computation sequences).

### 2. ⚡ Standalone Web Audio API WWII Sound Synthesis (No External Assets)
* **Bunker Power Generator Hum:** A continuous low-frequency, slightly double-detuned mechanical rumble simulating a 1942 concrete radio bunker.
* **Shortwave Static & Morse Teleprinter Sound:** Random crackles, shortwave interference sweeps, and high-pitched mechanical teletype clicks dynamic to typography rendering.
* **Heavy Bombe Grinding SFX:** Heavy, rhythmic metallic rotor grinding simulator activated whenever the Bombe's gears switch modes.
* **Air-Raid Sirens:** Disastrous mechanical air-raid warnings during pre-launch alerts that fade out seamlessly as protocol triggers.

### 3. 🧠 Gemini AI "Activate Bombe Hint"
* Integrates directly with a backend proxy connected securely to the **Gemini 3.5 Flash** model.
* Provides real-time context-aware cryptographic clues based on the current level, active encryption category, and scrambled messages.
* Renders inside the teletype readout in vibrant emerald-green debug terminal typography.

### 4. 🎓 Alan Turing Biography & Bletchley Park Trivia
* Upon completing any level, players are presented with a **Bletchley Park Bonus Question** based on Alan Turing’s real-life timeline (e.g., naval Kriegsmarine Enigma deciphering, Gordon Welchman co-inventions, Princeton ordinal logic thesis, or "crib" terminology).
* Correct answers reward the player with **+500 Bonus Points** on the leaderboard and replenish **+1 Bombe Battery Charge** to keep computation lines operational.

***

## 🛠️ Tech Stack & Architecture

* **Frontend:** React 18, Vite, Tailwind CSS (for responsive layout structures), Motion (Framer Motion) for micro-animations.
* **Backend:** Express API proxy routing server managing sandboxed, secure multi-turn Gemini API integrations.
* **Audio Synthesis:** Standard inline HTML Web Audio API context engine.
* **Persistence:** Client-side state arrays pairing with standard JSON local-storage trackers for scores and logs.

***

## 🎮 How to Play Local Development Node Engine

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up Environment Variables (Secret Configuration)
Create a `.env` file at the root of your workspace:
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Start Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) on your local browser to access the command console.

### 4. Build Production Bundle
```bash
npm run build
```
This compiles the backend server into a single distribution module (`dist/server.cjs`) using `esbuild` to bypass ES Module import complexities on deployment instances.

***

## 📋 Security Clearance & Game Level Manifest

* **Level 1 (Caesar Offset Cipher):** Decode fundamental shifts associated with early wartime intercepts.
* **Level 2 (Inverted Mirror-Atbash):** Align complete mirror-flips of the alphabet matrix.
* **Level 3 (Polyalphabetic Vigenère):** Implement cryptographic keys (`K-E-Y`) cycling in linear offsets.
* **Level 4 (Progressive Index Rotor Shifts):** Break dynamic, increasing step indices (+1, +2, +3) based on character coordinates.
* **Level 5 (Naval Enigma Matrix):** Solve highly encrypted messages using the ultimate rotor pathways with the rule that no letter ever encrypts to itself.
