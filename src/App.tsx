import React, { useState, useEffect, useRef } from "react";
import { 
  ShieldAlert, 
  Terminal, 
  Radio, 
  HelpCircle, 
  Zap, 
  Award, 
  RotateCcw, 
  Send, 
  Sparkles, 
  User, 
  Skull, 
  Lock, 
  Maximize2, 
  Briefcase,
  Play,
  Volume2,
  VolumeX,
  BookOpen
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { CIPHER_LEVELS } from "./data";
import { Level, Score, ConsoleLog } from "./types";

// Retro synthesizer to play WWII period authentic radio click, alarm, and teleprinter audio
class WWIIAudioSynth {
  private ctx: AudioContext | null = null;
  public muted: boolean = false;
  
  // Ambient Sound Nodes
  public ambientMuted: boolean = false;
  private humOsc: OscillatorNode | null = null;
  private humGain: GainNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private noiseGain: GainNode | null = null;
  private marchInterval: any = null;
  private sirenOsc: OscillatorNode | null = null;
  private sirenGain: GainNode | null = null;
  private sirenLFO: any = null;
  private bombeGrindNodes: { oscs: OscillatorNode[], gain: GainNode }[] = [];
  private bombeGrindInterval: any = null;

  private initCtx() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  // Teletype clicking effect
  playTeletypeClick() {
    if (this.muted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      
      // WWII mechanical telegraph or high-pitched clacking clicker
      const randomType = Math.random();
      if (randomType > 0.85) {
        // Authentic Morse beep-click feel
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(750, now);
        gain.gain.setValueAtTime(0.015, now);
        gain.gain.linearRampToValueAtTime(0.001, now + 0.05);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(now + 0.05);
      } else {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(130 + Math.random() * 45, now);
        osc.frequency.exponentialRampToValueAtTime(25, now + 0.04);
        
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.linearRampToValueAtTime(0.001, now + 0.04);
        
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(now + 0.04);
      }
    } catch (e) {
      // Ignored
    }
  }

  // Mechanical error buzz
  playErrorBuzz() {
    if (this.muted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc1.type = "sawtooth";
      osc1.frequency.setValueAtTime(120, this.ctx.currentTime);
      osc2.type = "square";
      osc2.frequency.setValueAtTime(123, this.ctx.currentTime);
      
      gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 0.3);
      
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc1.start();
      osc2.start();
      osc1.stop(this.ctx.currentTime + 0.3);
      osc2.stop(this.ctx.currentTime + 0.3);
    } catch (e) {
      // Ignored
    }
  }

  // Correct passcode unlock mechanical ring
  playVictoryBell() {
    if (this.muted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = "sine";
      osc.frequency.setValueAtTime(600, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(900, this.ctx.currentTime + 0.15);
      
      gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 0.5);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.5);
    } catch (e) {
      // Ignored
    }
  }

  // Priority warning klaxon
  playRedAlert() {
    if (this.muted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.linearRampToValueAtTime(440, now + 0.4);
      osc.frequency.linearRampToValueAtTime(220, now + 0.8);
      
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.linearRampToValueAtTime(0.1, now + 0.7);
      gain.gain.linearRampToValueAtTime(0.001, now + 0.8);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(now + 0.8);
    } catch (e) {
      // Ignored
    }
  }

  // Heavy stamp impact thud simulator
  playThudStamp() {
    if (this.muted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const noise = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      
      osc.type = "triangle";
      osc.frequency.setValueAtTime(90, now);
      osc.frequency.exponentialRampToValueAtTime(10, now + 0.5);
      
      const bufferSize = this.ctx.sampleRate * 0.4;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      noise.buffer = buffer;
      const noiseFilter = this.ctx.createBiquadFilter();
      noiseFilter.type = "lowpass";
      noiseFilter.frequency.setValueAtTime(140, now);
      
      gain.gain.setValueAtTime(0.45, now);
      gain.gain.linearRampToValueAtTime(0.001, now + 0.45);
      
      osc.connect(gain);
      noise.connect(noiseFilter);
      noiseFilter.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.start();
      noise.start();
      osc.stop(now + 0.5);
      noise.stop(now + 0.5);
    } catch (e) {
      // Ignored
    }
  }

  // Start continuous 1942 Bunker Generator Hum, Shortwave static & Dramatic faint march
  startAmbient() {
    try {
      this.initCtx();
      if (!this.ctx) return;
      
      const now = this.ctx.currentTime;
      
      // 1. Double detuned bunker power generator hum
      if (!this.humOsc) {
        this.humOsc = this.ctx.createOscillator();
        const secondHum = this.ctx.createOscillator();
        this.humGain = this.ctx.createGain();
        const humFilter = this.ctx.createBiquadFilter();
        
        this.humOsc.type = "triangle";
        this.humOsc.frequency.setValueAtTime(55, now); 
        
        secondHum.type = "sawtooth";
        secondHum.frequency.setValueAtTime(55.6, now); 
        
        humFilter.type = "lowpass";
        humFilter.frequency.setValueAtTime(110, now); // deeply muffled
        
        this.humGain.gain.setValueAtTime(this.ambientMuted ? 0 : 0.045, now);
        
        this.humOsc.connect(humFilter);
        secondHum.connect(humFilter);
        humFilter.connect(this.humGain);
        this.humGain.connect(this.ctx.destination);
        
        this.humOsc.start();
        secondHum.start();
        
        (this as any).secondHum = secondHum;
      }
      
      // 2. Continuous shortwave radio white-noise static simulation
      if (!this.noiseSource) {
        const bufferSize = this.ctx.sampleRate * 2;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        
        this.noiseSource = this.ctx.createBufferSource();
        this.noiseSource.buffer = buffer;
        this.noiseSource.loop = true;
        
        const noiseFilter = this.ctx.createBiquadFilter();
        noiseFilter.type = "bandpass";
        noiseFilter.frequency.setValueAtTime(950, now);
        noiseFilter.Q.setValueAtTime(1.8, now);
        
        this.noiseGain = this.ctx.createGain();
        this.noiseGain.gain.setValueAtTime(this.ambientMuted ? 0 : 0.012, now);
        
        this.noiseSource.connect(noiseFilter);
        noiseFilter.connect(this.noiseGain);
        this.noiseGain.connect(this.ctx.destination);
        this.noiseSource.start();
        
        // Random static crackles timer
        const triggerRadioCrack = () => {
          if (!this.noiseGain || this.ambientMuted) return;
          const crackTime = this.ctx!.currentTime;
          const crackDuration = 0.06 + Math.random() * 0.12;
          const originalGain = 0.012;
          
          this.noiseGain.gain.setValueAtTime(originalGain, crackTime);
          this.noiseGain.gain.linearRampToValueAtTime(originalGain + 0.025, crackTime + 0.02);
          this.noiseGain.gain.linearRampToValueAtTime(originalGain, crackTime + crackDuration);
        };
        (this as any).radioInterval = setInterval(triggerRadioCrack, 2200);
      }
      
      // 3. Faint, slow automatic dramatic march melody (D-minor scale)
      if (!this.marchInterval) {
        const dMinorMarch = [
          146.83, 146.83, 146.83, 164.81, 174.61, 174.61, 174.61, 196.00,
          220.00, 220.00, 196.00, 174.61, 164.81, 164.81, 146.83, 146.83
        ];
        let noteIndex = 0;
        
        const playMarchNote = () => {
          if (this.ambientMuted || !this.ctx) return;
          try {
            const time = this.ctx.currentTime;
            
            const osc = this.ctx.createOscillator();
            const noteGain = this.ctx.createGain();
            const filter = this.ctx.createBiquadFilter();
            
            osc.type = "sine";
            osc.frequency.setValueAtTime(dMinorMarch[noteIndex], time);
            
            const subOsc = this.ctx.createOscillator();
            subOsc.type = "triangle";
            subOsc.frequency.setValueAtTime(dMinorMarch[noteIndex] / 2, time);
            
            filter.type = "lowpass";
            filter.frequency.setValueAtTime(280, time); // highly muffled / distant
            
            noteGain.gain.setValueAtTime(0, time);
            noteGain.gain.linearRampToValueAtTime(0.01, time + 0.06); 
            noteGain.gain.linearRampToValueAtTime(0.006, time + 0.3);
            noteGain.gain.linearRampToValueAtTime(0.0001, time + 0.6); 
            
            osc.connect(filter);
            subOsc.connect(filter);
            filter.connect(noteGain);
            noteGain.connect(this.ctx.destination);
            
            osc.start(time);
            subOsc.start(time);
            osc.stop(time + 0.65);
            subOsc.stop(time + 0.65);
            
            noteIndex = (noteIndex + 1) % dMinorMarch.length;
          } catch (e) {
            // Ignored
          }
        };
        this.marchInterval = setInterval(playMarchNote, 700); 
      }
    } catch (e) {
      console.error("Failed to start WWII ambience:", e);
    }
  }

  // Toggle ambient mute state
  toggleAmbientMute() {
    this.ambientMuted = !this.ambientMuted;
    const gainValHum = this.ambientMuted ? 0 : 0.045;
    const gainValNoise = this.ambientMuted ? 0 : 0.012;
    
    if (this.humGain) {
      this.humGain.gain.setValueAtTime(gainValHum, this.ctx ? this.ctx.currentTime : 0);
    }
    if (this.noiseGain) {
      this.noiseGain.gain.setValueAtTime(gainValNoise, this.ctx ? this.ctx.currentTime : 0);
    }
    
    return this.ambientMuted;
  }

  // Deep echoing mechanical air-raid siren
  startAirRaidSiren() {
    try {
      this.initCtx();
      if (!this.ctx) return;
      
      const now = this.ctx.currentTime;
      if (this.sirenOsc) return;
      
      this.sirenOsc = this.ctx.createOscillator();
      const sirenOsc2 = this.ctx.createOscillator();
      this.sirenGain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      
      this.sirenOsc.type = "sawtooth";
      this.sirenOsc.frequency.setValueAtTime(260, now);
      
      sirenOsc2.type = "sine";
      sirenOsc2.frequency.setValueAtTime(261, now);
      
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(450, now);
      filter.Q.setValueAtTime(1.2, now);
      
      const initialVol = this.muted ? 0 : 0.05;
      this.sirenGain.gain.setValueAtTime(initialVol, now);
      
      this.sirenOsc.connect(filter);
      sirenOsc2.connect(filter);
      filter.connect(this.sirenGain);
      this.sirenGain.connect(this.ctx.destination);
      
      this.sirenOsc.start();
      sirenOsc2.start();
      
      (this as any).sirenOsc2 = sirenOsc2;
      
      let sirenTick = 0;
      this.sirenLFO = setInterval(() => {
        if (!this.ctx) return;
        const time = this.ctx.currentTime;
        const sweepFreq = 340 + Math.sin(sirenTick) * 120;
        
        if (this.sirenOsc) {
          this.sirenOsc.frequency.linearRampToValueAtTime(sweepFreq, time + 0.12);
        }
        if ((this as any).sirenOsc2) {
          (this as any).sirenOsc2.frequency.linearRampToValueAtTime(sweepFreq + 1, time + 0.12);
        }
        
        sirenTick += 0.3;
      }, 200);
    } catch (e) {
      console.error(e);
    }
  }

  // Smoothly fade out the air-raid siren over 1.5 seconds
  stopAirRaidSiren() {
    try {
      if (this.sirenGain && this.ctx) {
        const time = this.ctx.currentTime;
        this.sirenGain.gain.linearRampToValueAtTime(0, time + 1.5);
        
        setTimeout(() => {
          if (this.sirenOsc) {
            try { this.sirenOsc.stop(); } catch(e){}
            this.sirenOsc = null;
          }
          if ((this as any).sirenOsc2) {
            try { (this as any).sirenOsc2.stop(); } catch(e){}
            (this as any).sirenOsc2 = null;
          }
          if (this.sirenLFO) {
            clearInterval(this.sirenLFO);
            this.sirenLFO = null;
          }
          this.sirenGain = null;
        }, 1600);
      }
    } catch (e) {
      // Ignored
    }
  }

  // Heavy copper rotors grinding & clattering sound effect loop
  startBombeMechanicalGrind() {
    try {
      this.initCtx();
      if (!this.ctx) return;
      
      if (this.bombeGrindInterval) return;
      
      let stepCount = 0;
      const playStep = () => {
        if (this.muted || !this.ctx) return;
        const time = this.ctx.currentTime;
        
        // Rhythmic copper teeth friction sound
        const metalOsc = this.ctx.createOscillator();
        const metalGain = this.ctx.createGain();
        const bandpass = this.ctx.createBiquadFilter();
        
        metalOsc.type = "triangle";
        const baseFreq = stepCount % 4 === 0 ? 90 : (stepCount % 2 === 0 ? 115 : 175);
        metalOsc.frequency.setValueAtTime(baseFreq, time);
        metalOsc.frequency.linearRampToValueAtTime(280, time + 0.08);
        
        bandpass.type = "bandpass";
        bandpass.frequency.setValueAtTime(1100, time);
        bandpass.Q.setValueAtTime(2.2, time);
        
        metalGain.gain.setValueAtTime(0.045, time);
        metalGain.gain.linearRampToValueAtTime(0.001, time + 0.075);
        
        metalOsc.connect(bandpass);
        bandpass.connect(metalGain);
        metalGain.connect(this.ctx.destination);
        metalOsc.start(time);
        metalOsc.stop(time + 0.08);
        
        // Motor vibration drone
        if (stepCount % 2 === 0) {
          const motorOsc = this.ctx.createOscillator();
          const motorGain = this.ctx.createGain();
          
          motorOsc.type = "sawtooth";
          motorOsc.frequency.setValueAtTime(75, time);
          motorGain.gain.setValueAtTime(0.016, time);
          motorGain.gain.linearRampToValueAtTime(0.001, time + 0.12);
          
          motorOsc.connect(motorGain);
          motorGain.connect(this.ctx.destination);
          motorOsc.start(time);
          motorOsc.stop(time + 0.13);
        }
        
        stepCount++;
      };
      this.bombeGrindInterval = setInterval(playStep, 90);
    } catch (e) {
      console.error(e);
    }
  }

  // Terminate rotor mechanical grind simulation
  stopBombeMechanicalGrind() {
    if (this.bombeGrindInterval) {
      clearInterval(this.bombeGrindInterval);
      this.bombeGrindInterval = null;
    }
  }
}

const audio = new WWIIAudioSynth();

interface BonusQuestion {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

const TURING_TRIVIA_QUESTIONS: BonusQuestion[] = [
  {
    question: "Before his wartime codebreaking at Bletchley Park, Alan Turing published a foundational 1936 paper introducing what concept?",
    options: [
      "The Universal Turing Machine / Programmable Computer",
      "The Bombe Rotor Wiring Diagram",
      "The Cybernetic Network Algorithm",
      "The Military Enigma Plugboard"
    ],
    answerIndex: 0,
    explanation: "His landmark paper 'On Computable Numbers' defined the Universal Turing Machine, which is recognized as the blueprint for modern programmable computers."
  },
  {
    question: "Along with Alan Turing, which brilliant mathematician co-designed the Bombe decryption device, refining its performance?",
    options: [
      "Gordon Welchman",
      "Tommy Flowers",
      "John von Neumann",
      "Joan Clarke"
    ],
    answerIndex: 0,
    explanation: "Gordon Welchman co-invented the revolutionary 'Diagonal Board' attachment for the Bombe device, vastly increasing its mathematical decoding speed."
  },
  {
    question: "What was the name of the naval Enigma cipher category broken by Alan Turing's Hut 8 division at Bletchley Park?",
    options: [
      "Dolphin / Shark",
      "Sturgeon / Trout",
      "Eagle / Crow",
      "Iron / Steel"
    ],
    answerIndex: 0,
    explanation: "Turing's team decrypted the critical Kriegsmarine naval Enigma ciphers, code-named 'Dolphin' (and later Shark), saving vital allied shipping convoys."
  },
  {
    question: "Which academic institution did Alan Turing obtain his Ph.D. from in 1938, studying hypercomputation?",
    options: [
      "Princeton University",
      "Cambridge University",
      "Oxford University",
      "University of London"
    ],
    answerIndex: 0,
    explanation: "Turing completed his Ph.D. at Princeton University under Alonzo Church, where he formalized systems of ordinal logic."
  },
  {
    question: "In Bletchley Park history, what was the term for the known or assumed text fragments (like daily weather report routines) used to initiate decryptions?",
    options: [
      "Cribs",
      "Cogs",
      "Loops",
      "Paddles"
    ],
    answerIndex: 0,
    explanation: "A 'crib' is a piece of assumed or guessed plaintext matched against the intercepted ciphertext to set anchor pathways for the Bombe machine."
  }
];

export default function App() {
  const [currentLevelIndex, setCurrentLevelIndex] = useState<number>(0);
  const [plaintextInput, setPlaintextInput] = useState<string>("");
  const [score, setScore] = useState<number>(1000);
  const [mistakesCount, setMistakesCount] = useState<number>(0);
  const [hintsUnlocked, setHintsUnlocked] = useState<number[]>([]); // indexes of hints unlocked on current level
  const [logs, setLogs] = useState<ConsoleLog[]>([]);
  const [geminiDispatch, setGeminiDispatch] = useState<string>("");
  const [geminiLoading, setGeminiLoading] = useState<boolean>(false);
  const [avatarState, setAvatarState] = useState<'neutral' | 'happy' | 'urgent'>('neutral');
  const [isTransmitting, setIsTransmitting] = useState<boolean>(false);
  const [showLeaderboard, setShowLeaderboard] = useState<boolean>(false);
  const [leaderboard, setLeaderboard] = useState<Score[]>([]);
  const [playerNameInput, setPlayerNameInput] = useState<string>("");
  const [bombeHintActive, setBombeHintActive] = useState<boolean>(false);
  const [bombeStep, setBombeStep] = useState<number>(0);
  const [autoAdvanceTimer, setAutoAdvanceTimer] = useState<number | null>(null);
  const [currentShiftSlide, setCurrentShiftSlide] = useState<number>(3); // Demo lab slider
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [flashRedAlert, setFlashRedAlert] = useState<boolean>(false);
  const [gameCompleted, setGameCompleted] = useState<boolean>(false);

  // New States for dynamic Bombe hints and trivia modals
  const [bombeBatteryCharges, setBombeBatteryCharges] = useState<number>(1);
  const [isHintDispatch, setIsHintDispatch] = useState<boolean>(false);
  const [showTriviaModal, setShowTriviaModal] = useState<boolean>(false);
  const [currentTriviaIndex, setCurrentTriviaIndex] = useState<number>(0);
  const [selectedTriviaAnswer, setSelectedTriviaAnswer] = useState<number | null>(null);
  const [answeredTriviaCorrectly, setAnsweredTriviaCorrectly] = useState<boolean | null>(null);
  const [showTriviaExplanation, setShowTriviaExplanation] = useState<boolean>(false);

  // States for pre-launch mission briefing and ambient controls
  const [showPrelaunchOverlay, setShowPrelaunchOverlay] = useState<boolean>(true);
  const [prelaunchTyping, setPrelaunchTyping] = useState<string>("");
  const [stampActive, setStampActive] = useState<boolean>(false);
  const [ambientMuted, setAmbientMuted] = useState<boolean>(false);

  const logsEndRef = useRef<HTMLDivElement>(null);
  const teletypeIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const currentLevel: Level = CIPHER_LEVELS[currentLevelIndex];

  // Load Leaderboard on mount
  useEffect(() => {
    const listStr = localStorage.getItem("Codebreaker Leaderboard");
    if (listStr) {
      setLeaderboard(JSON.parse(listStr));
    } else {
      // Default historic highscores
      const defaults: Score[] = [
        { name: "A. TURING", score: 5500, levelReached: 5, timestamp: "08:42:01" },
        { name: "J. CLARKE", score: 4800, levelReached: 5, timestamp: "09:12:15" },
        { name: "H. WELCHMAN", score: 3900, levelReached: 4, timestamp: "11:58:33" }
      ];
      localStorage.setItem("Codebreaker Leaderboard", JSON.stringify(defaults));
      setLeaderboard(defaults);
    }

    // Initialize custom logs
    addLog("SYSTEM INITIALIZED. ROTORS ONLINE.", "system");
    addLog("BLETCHLEY COMMAND DECRYPTION SUB-SYSTEM DETECTING ACTIVE INBOUND FREQUENCIES.", "system");
    addLog("ROTOR CONFIGURED TO SETTING 03. MECHANICAL CHECKLIST SECURED.", "system");
    
    setGeminiDispatch("Welcome to Bletchley Park, codebreaker. Intercepted military frequencies indicate intense enemy encryption updates. Select individual rotor keys and verify decrypt patterns.");
  }, []);

  // Typewriter effect for prelaunch intro overlay + launch air-raid siren
  useEffect(() => {
    if (showPrelaunchOverlay) {
      audio.startAirRaidSiren();
      
      const fullBriefing = "The rogue AI — NEMESIS — has taken control of global communications, encrypting vital messages using classical ciphers. You are the last codebreaker. Inspired by Alan Turing's legendary work at Bletchley Park, you must crack 5 levels of increasingly complex ciphers before NEMESIS wins.";
      
      let charIdx = 0;
      const typeInterval = setInterval(() => {
        setPrelaunchTyping(prev => {
          // Play click for each characters addition
          audio.playTeletypeClick();
          return prev + fullBriefing.charAt(charIdx - 1);
        });
        charIdx++;
        if (charIdx > fullBriefing.length) {
          clearInterval(typeInterval);
        }
      }, 35);
      
      return () => {
        clearInterval(typeInterval);
        audio.stopAirRaidSiren();
      };
    }
  }, [showPrelaunchOverlay]);

  // Synchronize Bombe rotor engine grinding SFX to spinning state
  useEffect(() => {
    const shouldGrind = isTransmitting || bombeHintActive || (avatarState === 'happy');
    if (shouldGrind) {
      audio.startBombeMechanicalGrind();
    } else {
      audio.stopBombeMechanicalGrind();
    }
    return () => {
      audio.stopBombeMechanicalGrind();
    };
  }, [isTransmitting, bombeHintActive, avatarState]);

  const handleInitiateProtocol = () => {
    setStampActive(true);
    audio.playThudStamp();
    setTimeout(() => {
      audio.stopAirRaidSiren();
      audio.startAmbient();
      setShowPrelaunchOverlay(false);
    }, 700);
  };

  // Update sound mute status
  useEffect(() => {
    audio.muted = isMuted;
  }, [isMuted]);

  // Scroll logs to bottom
  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  // Teletype typewriter simulation for logs / dispatches
  const streamTeletypeOutput = (fullText: string) => {
    setGeminiDispatch("");
    let charIdx = 0;
    if (teletypeIntervalRef.current) clearInterval(teletypeIntervalRef.current);
    
    teletypeIntervalRef.current = setInterval(() => {
      setGeminiDispatch(prev => prev + fullText.charAt(charIdx));
      audio.playTeletypeClick();
      charIdx++;
      if (charIdx >= fullText.length) {
        if (teletypeIntervalRef.current) clearInterval(teletypeIntervalRef.current);
      }
    }, 28);
  };

  const addLog = (text: string, type: 'system' | 'success' | 'alert' | 'error') => {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    setLogs(prev => [...prev, { time: timeStr, text, type }]);
  };

  // Submit decrypt code
  const handleTransmitCode = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isTransmitting || gameCompleted) return;

    const sanitizedInput = plaintextInput.trim().toUpperCase();
    const targetPlain = currentLevel.plaintext.toUpperCase();

    if (!sanitizedInput) {
      addLog("WARNING: TRANSMITTING EMPTY SIGNAL CAN TRIGGER TRACKING SENSORS.", "alert");
      audio.playErrorBuzz();
      return;
    }

    setIsHintDispatch(false); // reset hint dispatch styling back to standard for new logs
    setIsTransmitting(true);
    setGeminiLoading(true);
    addLog(`TRANSMITTING CODE: "${sanitizedInput}" TO OVERLORD COMMAND INTEL ROUTE...`, "system");

    const isCorrect = sanitizedInput === targetPlain;

    try {
      // Call server-side API proxy for Gemini Storytelling
      const response = await fetch("/api/gemini/generate-dispatch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: isCorrect ? "success" : "failure",
          level: currentLevel.id,
          cipherName: currentLevel.cipherName,
          plaintext: currentLevel.plaintext,
          encrypted: currentLevel.encryptedText
        })
      });

      const data = await response.json();
      const generatedText = data.text || "";

      if (isCorrect) {
        // Correct answer branch
        audio.playVictoryBell();
        setAvatarState('happy');
        addLog(`CRITICAL DECRYPTION SUCCESS! Level ${currentLevel.id} broken. Plaintext is: "${targetPlain}".`, "success");
        addLog(`BLETCHLEY COMMAND RECORDED CORRESPONDING DISPATCH RECEIVED FROM THE FRONT.`, "system");
        
        let scoreReward = 1000 - (hintsUnlocked.length * 200) - (mistakesCount * 100);
        if (scoreReward < 200) scoreReward = 200;
        setScore(prev => prev + scoreReward);

        streamTeletypeOutput(generatedText);

        // Auto-show trivia modal instead of auto-advancing
        const countdownTimer = window.setTimeout(() => {
          setCurrentTriviaIndex(currentLevelIndex % TURING_TRIVIA_QUESTIONS.length);
          setSelectedTriviaAnswer(null);
          setAnsweredTriviaCorrectly(null);
          setShowTriviaExplanation(false);
          setShowTriviaModal(true);
        }, 4000);
        setAutoAdvanceTimer(countdownTimer);
      } else {
        // Incorrect answer branch
        audio.playErrorBuzz();
        setAvatarState('urgent');
        setMistakesCount(prev => prev + 1);
        setScore(prev => Math.max(100, prev - 150));
        addLog(`DECRYPTION ERROR: Signal match failure. Intercept checksum rejected by mechanical rotors.`, "error");
        
        streamTeletypeOutput(generatedText);
      }
    } catch (err) {
      console.error(err);
      addLog(`SIGNAL INTELLIGENCE FAULT: API pipeline failure. Static noise generated.`, "error");
    } finally {
      setIsTransmitting(false);
      setGeminiLoading(false);
    }
  };

  const advanceLevel = () => {
    setAutoAdvanceTimer(null);
    setPlaintextInput("");
    setHintsUnlocked([]);
    setMistakesCount(0);
    setAvatarState('neutral');
    setBombeHintActive(false);
    setIsHintDispatch(false);

    if (currentLevelIndex < CIPHER_LEVELS.length - 1) {
      const nextIdx = currentLevelIndex + 1;
      setCurrentLevelIndex(nextIdx);
      addLog(`STATION SYNC: Rotor stack changed. Advancing to LEVEL ${nextIdx + 1}: ${CIPHER_LEVELS[nextIdx].cipherName}.`, "system");
      streamTeletypeOutput(`Rotor configuration modified by enemy command center. Transmitting encrypt signature: "${CIPHER_LEVELS[nextIdx].encryptedText}". Analyze patterns, Operator.`);
    } else {
      addLog("CONGRATULATIONS: ALL MILITARY CHANNELS DECRYPTED. NAZI CODES SHATTERED.", "success");
      setGameCompleted(true);
      setAvatarState('happy');
    }
  };

  // Skip or restart
  const resetGame = () => {
    if (autoAdvanceTimer) clearTimeout(autoAdvanceTimer);
    setCurrentLevelIndex(0);
    setPlaintextInput("");
    setScore(1000);
    setMistakesCount(0);
    setHintsUnlocked([]);
    setAvatarState('neutral');
    setBombeHintActive(false);
    setGameCompleted(false);
    setBombeBatteryCharges(1);
    setIsHintDispatch(false);
    setShowTriviaModal(false);
    addLog("MANUAL RESTART: ROTORS RETURNED TO RECON CONFIGURATION.", "alert");
    streamTeletypeOutput("Bletchley codebreaking terminal resetting. We have re-detected the initial Caesar intercept block. Standard settings operational.");
  };

  // Lock in highscore
  const submitHighScore = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = playerNameInput.trim().toUpperCase() || "RECRUIT";
    
    const newScore: Score = {
      name: cleanName,
      score: score,
      levelReached: currentLevelIndex + 1,
      timestamp: new Date().toLocaleTimeString()
    };

    const updated = [...leaderboard, newScore]
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);

    setLeaderboard(updated);
    localStorage.setItem("Codebreaker Leaderboard", JSON.stringify(updated));
    setPlayerNameInput("");
    setShowLeaderboard(true);
    addLog(`LEADERBOARD TRANSMITTED: Saved highscore for codebreaker ${cleanName}.`, "success");
  };

  // Launch a manual trigger simulation alert
  const handlePriorityAlert = () => {
    setFlashRedAlert(true);
    audio.playRedAlert();
    addLog("EMERGENCY SIGNAL RADAR FLASHED: SCANNING FOR HIGHEST POWER EMISSIONS.", "alert");
    setTimeout(() => {
      setFlashRedAlert(false);
    }, 1500);
  };

  const handleForceAnalysis = () => {
    addLog("MANUAL ROTOR ANALYSIS INITIATED. COMPUTING PARTIAL DIAL PATHWAYS...", "system");
    audio.playTeletypeClick();
    
    // Simulate complex math analysis
    const possibleKey = currentLevel.plaintext.charAt(0);
    const cryptKey = currentLevel.encryptedText.charAt(0);
    setTimeout(() => {
      addLog(`ANALYSIS BREAKTHROUGH: First character of decoded text corresponds heavily to letter '${possibleKey}' encrypted as '${cryptKey}'. Check spacing.`, "success");
    }, 1000);
  };

  const unlockHint = () => {
    const unLockedCount = hintsUnlocked.length;
    if (unLockedCount < currentLevel.hints.length) {
      setHintsUnlocked(prev => [...prev, unLockedCount]);
      setScore(prev => Math.max(50, prev - 100));
      addLog(`INTELLIGENCE CLUE BIND: Received decrypt dispatch. Recess penalty: -100 points.`, "alert");
      audio.playTeletypeClick();
    } else {
      addLog("ALERT: No more intelligence dispatches available for this channel.", "alert");
    }
  };

  // Bombe visual simulator - connects to Gemini API
  const triggerBombeHint = async () => {
    if (bombeHintActive) return;
    
    if (bombeBatteryCharges <= 0) {
      addLog("BOMBE POWER CORES DEPLETED: Battery is dead. Resolve Bletchley Trivia questions to recharge!", "error");
      audio.playErrorBuzz();
      return;
    }

    setBombeHintActive(true);
    setGeminiLoading(true);
    setIsHintDispatch(true); // render dispatch in terminal-green style
    setBombeBatteryCharges(prev => prev - 1);
    addLog("BOMBE MACHINE: POWER CORRELATION ESTABLISHED. INITIATING ROTOR SEQUENCE...", "system");
    
    let intervalCount = 0;
    const interval = setInterval(() => {
      setBombeStep(prev => (prev + 1) % 10);
      audio.playTeletypeClick();
      intervalCount++;
      if (intervalCount > 15) {
        clearInterval(interval);
      }
    }, 120);

    try {
      const response = await fetch("/api/gemini/generate-bombe-hint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          level: currentLevel.id,
          cipherName: currentLevel.cipherName,
          plaintext: currentLevel.plaintext,
          encrypted: currentLevel.encryptedText
        })
      });
      
      const data = await response.json();
      const hintText = data.text || "BOMBE ENGINE CLUE CORRELATED: CHECK ROTOR REGISTERS OPERATOR.";
      
      // Reveal the first and last letters in console logs as machine assistance
      const target = currentLevel.plaintext;
      const hintChar1 = target.charAt(0);
      const hintChar2 = target.charAt(target.length - 1);
      
      addLog(`BOMBE COMPUTED SYNC: First letter is likely '${hintChar1}', last is likely '${hintChar2}'.`, "success");
      
      // Stream output to the Dispatch pane
      streamTeletypeOutput(hintText);
    } catch (err) {
      console.error(err);
      addLog("BOMBE TELEMETRY TIMEOUT: Static interference detected. Operating local sub-system.", "error");
      streamTeletypeOutput("BOMBE LOCAL FALLBACK: Mechanical checks point to the general pattern of " + currentLevel.cipherName + ". Verify rotor states.");
    } finally {
      setBombeHintActive(false);
      setGeminiLoading(false);
    }
  };

  // Decoder Lab sliders
  const cipherShiftSimulate = (char: string, shift: number) => {
    const code = char.toUpperCase().charCodeAt(0);
    if (code >= 65 && code <= 90) {
      return String.fromCharCode(((code - 65 - shift + 26) % 26) + 65);
    }
    return char;
  };

  return (
    <div className="min-h-screen machine-bg text-zinc-300 font-mono antialiased relative crt-overlay overflow-x-hidden selection:bg-amber-950 selection:text-amber-400 p-2 sm:p-4 border-[10px] md:border-[16px] border-zinc-950">
      
      {/* Red Alert Flash Visual Overlay */}
      <AnimatePresence>
        {flashRedAlert && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.35 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-red-800 z-50 pointer-events-none"
          />
        )}
      </AnimatePresence>

      {/* Main Container */}
      <div className="max-w-[1450px] mx-auto p-1 sm:p-2 lg:p-4 flex flex-col min-h-screen gap-4">
        
        {/* Top Control Panel Header */}
        <header className="border-[3px] border-zinc-800 bg-zinc-900 p-4 flex flex-wrap items-center justify-between gap-4 relative shadow-2xl rounded-sm">
          <div className="flex items-center gap-4">
            <div className="w-5 h-5 bg-amber-600 border border-amber-400 animate-pulse shadow-[0_0_8px_rgba(217,119,6,0.6)]"></div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold font-serif tracking-wider text-zinc-100 flex items-center gap-2">
                <Terminal className="w-4 h-4 text-amber-500" />
                OVERLORD_INTELLIGENCE_TERMINAL
              </h1>
              <div className="flex gap-4 text-[9px] font-mono text-zinc-500 uppercase mt-0.5">
                <span>STATION: BLETCHLEY</span>
                <span className="hidden sm:inline">•</span>
                <span>TRANS_ID: 1942-AX-99</span>
                <span className="hidden sm:inline">•</span>
                <span>SECURE REF: ULTRA-0051</span>
              </div>
            </div>
          </div>

          {/* Connected Decryption Level Badge and Security Status */}
          <div className="flex flex-wrap items-center gap-6">
            <div className="p-2 sm:py-2 px-3 bg-black border border-zinc-800 rounded-sm">
              <div className="text-[9px] uppercase tracking-widest text-zinc-500 font-mono">Current Decoder Channel</div>
              <div className="text-sm font-bold text-zinc-100 uppercase tracking-widest">
                CH 0{currentLevel.id} : {currentLevel.name}
              </div>
            </div>

            <div className="p-2 sm:py-2 px-3 bg-black border border-zinc-800 rounded-sm">
              <div className="text-[9px] uppercase tracking-widest text-zinc-500 font-mono">Rotor Security Link</div>
              <div 
                className={`h-2.5 w-16 mt-1.5 rounded-full border transition-all duration-300 ${
                  avatarState === 'happy'
                    ? "bg-[#22c55e] border-[#22c55e] shadow-[0_0_12px_rgba(34,197,94,0.78)]"
                    : avatarState === 'urgent'
                      ? "bg-[#ef4444] border-[#ef4444] shadow-[0_0_12px_rgba(239,68,68,0.78)] animate-pulse"
                      : "bg-amber-600 border-amber-500 shadow-[0_0_8px_rgba(217,119,6,0.52)]"
                }`}
              />
            </div>

            <div className="flex items-center gap-3">
              {/* Radio Comms Toggle */}
              <button 
                onClick={() => {
                  const isNowMuted = audio.toggleAmbientMute();
                  setAmbientMuted(isNowMuted);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 border text-[11px] font-mono font-bold uppercase transition-all duration-300 cursor-pointer ${
                  ambientMuted 
                    ? "bg-red-950/20 border-red-900/60 text-red-400 hover:border-red-500" 
                    : "bg-emerald-950/10 border-emerald-900/60 text-emerald-400 hover:border-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.15)]"
                }`}
                title="Toggle Background 1942 Radio Ambience & Generator Hum"
              >
                <Radio className={`w-3.5 h-3.5 ${ambientMuted ? "" : "animate-pulse"}`} />
                <span>{ambientMuted ? "🔇 RADIO COMMS OFFLINE" : "🔊 RADIO COMMS ON/OFF"}</span>
              </button>

              {/* Audio Toggle */}
              <button 
                onClick={() => setIsMuted(prev => !prev)}
                className="p-1.5 border border-zinc-700 bg-black/40 hover:border-amber-500 hover:text-amber-500 text-zinc-400 transition-colors"
                title="Toggle Teleprinter Morse Audio"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>

              {/* Top Secret Stamp stamp */}
              <div className="military-stamp text-red-500 border-red-500/80 text-xs py-1 px-3 select-none font-bold bg-red-950/20">
                TOP SECRET // ULTRA
              </div>
            </div>
          </div>
        </header>

        {/* Three Columns Main Section Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1">
          
          {/* Column 1: Turing Profile Card & Gemini Inteligences Telegram [L - 3cols] */}
          <div className="lg:col-span-3 flex flex-col gap-4">
            
            {/* Alan Turing Avatar Panel */}
            <div className="border-2 border-zinc-800 bg-zinc-900 p-4 flex flex-col items-center shadow-lg rounded-sm">
              <div className={`relative border-2 border-zinc-800 select-none bg-black p-2 w-[160px] h-[160px] flex items-center justify-center overflow-hidden transition-all duration-500 ${
                avatarState === 'happy' 
                  ? 'happy-state bg-emerald-950/25 border-emerald-900/60' 
                  : avatarState === 'urgent' 
                    ? 'urgent-state urgent-state-bg border-rose-900/60' 
                    : 'thinking bg-zinc-950/30'
              }`}>
                {/* Dynamically drawing Alan Turing expressively inside an SVG box with complete styling, gradients & layers */}
                <svg className="w-full h-full select-none" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    {/* Coordinate references */}
                    <pattern id="turing-grid" width="10" height="10" patternUnits="userSpaceOnUse">
                      <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#2c2c2e" strokeWidth="0.5" opacity="0.35" />
                    </pattern>

                    {/* skin tone linear and radial gradients (3D shadows) */}
                    <linearGradient id="turingSkin" x1="50%" y1="0%" x2="50%" y2="100%">
                      <stop offset="0%" stopColor="#ffd9b3" />
                      <stop offset="70%" stopColor="#ffd2b3" />
                      <stop offset="100%" stopColor="#e5a880" />
                    </linearGradient>
                    <radialGradient id="noseShadow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#cc8a66" stopOpacity="0.6" />
                      <stop offset="100%" stopColor="#cc8a66" stopOpacity="0" />
                    </radialGradient>
                    <radialGradient id="cheekBlush" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#ff8566" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#ff8566" stopOpacity="0" />
                    </radialGradient>

                    {/* sleek parted dark brown/black slicked-back hair */}
                    <linearGradient id="slickHair" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#121214" />
                      <stop offset="45%" stopColor="#252528" />
                      <stop offset="55%" stopColor="#36363a" />
                      <stop offset="100%" stopColor="#08080a" />
                    </linearGradient>
                    <linearGradient id="hairHighlight" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#555" stopOpacity="0" />
                      <stop offset="50%" stopColor="#888" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="#555" stopOpacity="0" />
                    </linearGradient>

                    {/* British wartime Tweed Blazer */}
                    <linearGradient id="tweedBlazer" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#4f4a3e" />
                      <stop offset="50%" stopColor="#3d372e" />
                      <stop offset="100%" stopColor="#29241e" />
                    </linearGradient>
                    <linearGradient id="lapelLeftGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#5a5447" />
                      <stop offset="100%" stopColor="#221e18" />
                    </linearGradient>
                    <linearGradient id="lapelRightGrad" x1="100%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#5a5447" />
                      <stop offset="100%" stopColor="#221e18" />
                    </linearGradient>

                    {/* Burgundy Tie */}
                    <linearGradient id="burgundyTie" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#990022" />
                      <stop offset="40%" stopColor="#7a001a" />
                      <stop offset="100%" stopColor="#4d0010" />
                    </linearGradient>

                    {/* Glasses Gold Frames */}
                    <linearGradient id="goldFrame" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#ffd700" />
                      <stop offset="50%" stopColor="#c5a059" />
                      <stop offset="100%" stopColor="#b8860b" />
                    </linearGradient>

                    {/* Lens specular reflections */}
                    <linearGradient id="lensShimmer" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
                      <stop offset="35%" stopColor="#ffffff" stopOpacity="0.1" />
                      <stop offset="45%" stopColor="#ffffff" stopOpacity="0" />
                      <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                    </linearGradient>

                    {/* Shadow overlay under collar/suit */}
                    <linearGradient id="suitShadow" x1="50%" y1="0%" x2="50%" y2="100%">
                      <stop offset="0%" stopColor="#000000" stopOpacity="0.6" />
                      <stop offset="100%" stopColor="#000000" stopOpacity="0" />
                    </linearGradient>

                    {/* Soft chin shadow on neck */}
                    <linearGradient id="chinShadow" x1="50%" y1="0%" x2="50%" y2="100%">
                      <stop offset="0%" stopColor="#80593f" stopOpacity="0.85" />
                      <stop offset="100%" stopColor="#80593f" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  {/* Background structure scanlines/grid */}
                  <rect width="100%" height="100%" fill="url(#turing-grid)" />

                  {/* MAIN PORTRAIT CONTAINER GROUP */}
                  <g id="turing-portrait-group">
                    
                    {/* Ambient light aura */}
                    {avatarState === 'urgent' && (
                      <circle cx="50" cy="50" r="45" fill="#ef4444" opacity="0.12" className="animate-ping" style={{ transformOrigin: "50px 50px" }} />
                    )}

                    {/* Body & Suit Clothing (Wartime tweed blazer, collar & tie) */}
                    <g id="turing-clothing">
                      {/* Base Blazer shoulders */}
                      <path d="M 12 98 C 14 84, 25 76, 34 75 Q 50 81, 66 75 C 75 76, 86 84, 88 98 Z" fill="url(#tweedBlazer)" stroke="#1a1613" strokeWidth="1" />
                      
                      {/* Textured tweed weave patterns (simulated by thin subtle hatch lines to give actual 3D texture depth) */}
                      <path d="M 16 93 L 26 84 M 20 95 L 30 86 M 74 86 L 84 95 M 70 84 L 80 93" stroke="#2b2620" strokeWidth="0.5" opacity="0.4" />

                      {/* Shadow overlay around neck hole */}
                      <path d="M 40 73 C 40 73, 50 82, 60 73 L 60 77 C 60 77, 50 85, 40 77 Z" fill="url(#suitShadow)" opacity="0.45" />

                      {/* Pure White Collar Shirt */}
                      <path d="M 40 72 Q 50 83, 60 72 L 56 65 L 44 65 Z" fill="#ffffff" />
                      {/* Collar triangular folds */}
                      <path d="M 40 72 L 46 72 L 44 65 Z" fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="0.5" />
                      <path d="M 60 72 L 54 72 L 56 65 Z" fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="0.5" />

                      {/* Tailored Dark Burgundy Tie with deep shadow depth */}
                      <g id="burgundy-tie">
                        {/* Tie shadow under collars */}
                        <path d="M 47 70 L 53 70 L 55 98 L 45 98 Z" fill="#110204" opacity="0.25" />
                        {/* Main tie body */}
                        <path d="M 48 70 L 52 70 L 55 98 L 50 100 L 45 98 Z" fill="url(#burgundyTie)" stroke="#3a000a" strokeWidth="0.5" />
                        {/* Tie knot */}
                        <path d="M 47.5 68 L 52.5 68 L 51.5 73 L 48.5 73 Z" fill="url(#burgundyTie)" stroke="#3a000a" strokeWidth="0.5" />
                        {/* Tie shadow creasing */}
                        <path d="M 49 71 L 51 96" stroke="#ffffff" strokeWidth="0.5" opacity="0.15" />
                      </g>

                      {/* Styled Lapels */}
                      {/* Left Lapel */}
                      <path d="M 28 76 L 43 83 L 39 98 L 22 98 Z" fill="url(#lapelLeftGrad)" stroke="#1c1915" strokeWidth="0.7" />
                      <line x1="28" y1="76" x2="39" y2="98" stroke="#716757" strokeWidth="0.6" opacity="0.3" />
                      {/* Right Lapel */}
                      <path d="M 72 76 L 57 83 L 61 98 L 78 98 Z" fill="url(#lapelRightGrad)" stroke="#1c1915" strokeWidth="0.7" />
                      <line x1="72" y1="76" x2="61" y2="98" stroke="#716757" strokeWidth="0.6" opacity="0.3" />
                    </g>

                    {/* Neck with correct shadows */}
                    <g id="turing-neck">
                      <path d="M 43 56 L 57 56 L 58 72 L 42 72 Z" fill="url(#turingSkin)" />
                      {/* Shadow cast by defined chin */}
                      <path d="M 42,56 C 47,60, 53,60, 58,56 L 58,68 C 50,71, 50,71, 42,68 Z" fill="url(#chinShadow)" />
                      {/* Neck side shadows */}
                      <path d="M 42 56 Q 44 64, 42 72 Z" fill="#cc8e5e" opacity="0.5" />
                      <path d="M 58 56 Q 56 64, 58 72 Z" fill="#cc8e5e" opacity="0.5" />
                    </g>

                    {/* Detailed Turing Head Group (Parted dark hair, academic spectacles, facial structure, dynamic expressions) */}
                    <g className="turing-head">
                      {/* Defined Jawline and Face Base with 3D shadow depth */}
                      <path d="M 31 35 C 31 19, 69 19, 69 35 C 69 50, 65 62, 50 66 C 35 62, 31 50, 31 35 Z" fill="url(#turingSkin)" stroke="#cc8a66" strokeWidth="1" />

                      {/* Left/Right cheek blush/3D-depth structure */}
                      <ellipse cx="36" cy="48" rx="6" ry="7" fill="url(#cheekBlush)" />
                      <ellipse cx="64" cy="48" rx="6" ry="7" fill="url(#cheekBlush)" />

                      {/* Defined Chin / Jaw accent paths */}
                      <path d="M 31 38 C 32 48, 35 57, 50 65" stroke="#cc8e5e" strokeWidth="0.8" fill="none" opacity="0.8" />
                      <path d="M 69 38 C 68 48, 65 57, 50 65" stroke="#cc8e5e" strokeWidth="0.8" fill="none" opacity="0.8" />
                      {/* Chin Dimple */}
                      <path d="M 48 61 Q 50 63, 52 61" stroke="#cc8e5e" strokeWidth="1" strokeLinecap="round" fill="none" opacity="0.9" />

                      {/* Ears with inner pinna detail */}
                      <path d="M 31 35 Q 26 35, 27 43 Q 31 46, 31 41 Z" fill="url(#turingSkin)" stroke="#cc8e5e" strokeWidth="0.8" />
                      <path d="M 29 38 Q 28 39, 29 42" stroke="#cc8e5e" strokeWidth="0.5" fill="none" />
                      <path d="M 69 35 Q 74 35, 73 43 Q 69 46, 69 41 Z" fill="url(#turingSkin)" stroke="#cc8e5e" strokeWidth="0.8" />
                      <path d="M 71 38 Q 72 39, 71 42" stroke="#cc8e5e" strokeWidth="0.5" fill="none" />

                      {/* Iconic Neatly Parted, Slicked-Back Dark Hair */}
                      <g id="turing-hair">
                        {/* Rear volume */}
                        <path d="M 31 32 C 26 23, 38 12, 50 14 C 62 12, 74 23, 69 32 Q 65 24, 50 24 Q 35 24, 31 32 Z" fill="url(#slickHair)" stroke="#121214" strokeWidth="0.5" />
                        
                        {/* Slick Highlights */}
                        <path d="M 34 22 C 38 17, 44 16, 48 20 C 43 18, 37 20, 34 22 Z" fill="url(#hairHighlight)" />
                        <path d="M 66 22 C 62 17, 56 16, 52 20 C 57 18, 63 20, 66 22 Z" fill="url(#hairHighlight)" />

                        {/* Side Parting at x=44 */}
                        <path d="M 31 32 C 31 22, 44 20, 44 24 C 44 20, 69 22, 69 32 C 69 32, 65 23, 45 25 C 33 24, 31 32, 31 32 Z" fill="#0c0c0e" />
                        {/* Strands of comb parted hair overlay */}
                        <path d="M 34 26 Q 40 21, 44 25" stroke="#3d3d42" strokeWidth="1" fill="none" opacity="0.65" strokeLinecap="round" />
                        <path d="M 36 28 Q 42 23, 44 26" stroke="#3d3d42" strokeWidth="0.7" fill="none" opacity="0.6" strokeLinecap="round" />
                        <path d="M 65 26 Q 55 21, 46 25" stroke="#3d3d42" strokeWidth="1" fill="none" opacity="0.65" strokeLinecap="round" />
                        <path d="M 61 28 Q 52 23, 46 26" stroke="#3d3d42" strokeWidth="0.7" fill="none" opacity="0.6" strokeLinecap="round" />
                      </g>

                      {/* Forehead worry lines */}
                      <path d="M 42 27 Q 50 25, 58 27" stroke="#cc8a66" strokeWidth="0.8" fill="none" opacity="0.6" strokeLinecap="round" />
                      <path d="M 45 29 Q 50 28, 55 29" stroke="#cc8a66" strokeWidth="0.6" fill="none" opacity="0.5" strokeLinecap="round" />

                      {/* Strong dark intellectual Eyebrows */}
                      <g id="eyebrows">
                        <path d="M 36 34 C 39 31, 43 31, 46 33" stroke="#121214" strokeWidth="1.8" strokeLinecap="round" fill="none" />
                        <path d="M 64 34 C 61 31, 57 31, 54 33" stroke="#121214" strokeWidth="1.8" strokeLinecap="round" fill="none" />
                      </g>

                      {/* Dynamic Eye States */}
                      <g id="turing-eyes-group">
                        {avatarState === 'happy' ? (
                          <>
                            {/* Proud confidenly smiling vector eyes */}
                            <path d="M 38 41 Q 42 38, 45 41" stroke="#121214" strokeWidth="2" strokeLinecap="round" fill="none" />
                            <path d="M 55 41 Q 58 38, 62 41" stroke="#121214" strokeWidth="2" strokeLinecap="round" fill="none" />
                            {/* Proud happy squint crease */}
                            <path d="M 37 43 Q 41.5 45, 45.5 43" stroke="#cc8e5e" strokeWidth="1" fill="none" />
                            <path d="M 54.5 43 Q 58.5 45, 63 43" stroke="#cc8e5e" strokeWidth="1" fill="none" />
                            <circle cx="43" cy="40" r="1" fill="#ffffff" />
                            <circle cx="57" cy="40" r="1" fill="#ffffff" />
                          </>
                        ) : avatarState === 'urgent' ? (
                          <>
                            {/* Widened intense eyes / alert */}
                            <ellipse cx="41.5" cy="41" rx="4.5" ry="3.5" fill="#ffffff" stroke="#121214" strokeWidth="1" />
                            <circle cx="41.5" cy="41" r="2.2" fill="#121214" className="turing-eye-wide" />
                            <circle cx="42.8" cy="39.8" r="0.8" fill="#ffffff" />

                            <ellipse cx="58.5" cy="41" rx="4.5" ry="3.5" fill="#ffffff" stroke="#121214" strokeWidth="1" />
                            <circle cx="58.5" cy="41" r="2.2" fill="#121214" className="turing-eye-wide" />
                            <circle cx="59.8" cy="39.8" r="0.8" fill="#ffffff" />

                            {/* Angry tension overlays */}
                            <path d="M 50 25 L 50 29" stroke="#ef4444" strokeWidth="1" opacity="0.7" />
                          </>
                        ) : (
                          <>
                            {/* Neutral focused intellectual eyes, looking focused at code */}
                            <ellipse cx="41.5" cy="41" rx="4" ry="2.6" fill="#ffffff" stroke="#121214" strokeWidth="1" />
                            <circle cx="42.2" cy="41.5" r="1.6" fill="#1a1c1e" />
                            <circle cx="43.2" cy="40.5" r="0.6" fill="#ffffff" />

                            <ellipse cx="58.5" cy="41" rx="4" ry="2.6" fill="#ffffff" stroke="#121214" strokeWidth="1" />
                            <circle cx="57.8" cy="41.5" r="1.6" fill="#1a1c1e" />
                            <circle cx="57" cy="40.5" r="0.6" fill="#ffffff" />
                            
                            {/* Subtle concentration shadows */}
                            <path d="M 37 45 C 39 47, 43 47, 45 45" stroke="#cc8a66" strokeWidth="0.8" fill="none" opacity="0.7" />
                            <path d="M 55 45 C 57 47, 61 47, 63 45" stroke="#cc8a66" strokeWidth="0.8" fill="none" opacity="0.7" />
                          </>
                        )}
                      </g>

                      {/* 3D Defined Nose (Nose bridge vertical depth) */}
                      <g id="turing-nose">
                        <path d="M 48 34 L 48 51 L 52 51 Z" fill="url(#noseShadow)" />
                        <path d="M 48 49 C 48 49, 50 52, 52 52 C 53.5 52, 54 50, 54 49" stroke="#bd774c" strokeWidth="1.2" strokeLinecap="round" fill="none" />
                        <path d="M 46 50 Q 48 51, 49 50" stroke="#bd774c" strokeWidth="0.8" strokeLinecap="round" fill="none" />
                      </g>

                      {/* Dynamic Mouth and Lips */}
                      <g id="turing-mouth">
                        {avatarState === 'happy' ? (
                          <>
                            {/* Broad confident proud smile */}
                            <path d="M 43 56 Q 50 63, 57 56" stroke="#993322" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                            <path d="M 43 56 Q 50 64, 57 56" stroke="#121214" strokeWidth="1.2" strokeLinecap="round" fill="none" />
                            <circle cx="42" cy="55.5" r="0.7" fill="#1a1a1e" />
                            <circle cx="58" cy="55.5" r="0.7" fill="#1a1a1e" />
                          </>
                        ) : avatarState === 'urgent' ? (
                          <>
                            {/* Distressed serious thin lips */}
                            <path d="M 45 58 Q 50 56, 55 58" stroke="#5a0010" strokeWidth="2.2" strokeLinecap="round" fill="none" />
                            <path d="M 45 58 L 55 58" stroke="#121214" strokeWidth="1" strokeLinecap="round" fill="none" />
                          </>
                        ) : (
                          <>
                            {/* Deep-in-thought focused firm mouth */}
                            <path d="M 44 57 Q 50 57.5, 56 57" stroke="#b26d40" strokeWidth="1.8" strokeLinecap="round" fill="none" />
                            <path d="M 44.5 57 L 55.5 57" stroke="#121214" strokeWidth="1" strokeLinecap="round" />
                            <path d="M 47 60 Q 50 62, 53 60" stroke="#cc8a66" strokeWidth="0.6" strokeLinecap="round" fill="none" opacity="0.8" />
                          </>
                        )}
                      </g>

                      {/* Thin Gold Round Academic Spectacles */}
                      <g id="turing-spectacles">
                        <circle cx="41.5" cy="41" r="7.2" stroke="url(#goldFrame)" strokeWidth="1.4" fill="none" />
                        <path d="M 35 39 C 35 39, 39 34, 45 34 C 47.5 37.5, 42.5 45, 38 46 Q 35 43, 35 39 Z" fill="url(#lensShimmer)" opacity="0.4" />
                        
                        <circle cx="58.5" cy="41" r="7.2" stroke="url(#goldFrame)" strokeWidth="1.4" fill="none" />
                        <path d="M 52 39 C 52 39, 56 34, 62 34 C 64.5 37.5, 59.5 45, 55 46 Q 52 43, 52 39 Z" fill="url(#lensShimmer)" opacity="0.4" />

                        <path d="M 48.7 40.5 Q 50 38.5, 51.3 40.5" stroke="url(#goldFrame)" strokeWidth="1.3" fill="none" />
                        
                        <path d="M 34.3 40 L 31 39" stroke="url(#goldFrame)" strokeWidth="1" fill="none" />
                        <path d="M 65.7 40 L 69 39" stroke="url(#goldFrame)" strokeWidth="1" fill="none" />
                      </g>
                    </g>

                    {/* Interactive 3D Thinking Hand (Taps chin when neutral/thinking mode is active) */}
                    <g className="turing-hand" style={{ opacity: 0 }}>
                      <path d="M 12 100 L 22 84 L 32 87 L 22 105 Z" fill="url(#tweedBlazer)" stroke="#1a1613" strokeWidth="0.8" />
                      <path d="M 22 84 L 25 81 L 28 85 L 24 87 Z" fill="#ffffff" />
                      
                      <path d="M 23 83 C 24 75, 27 71, 31 72 C 34 73, 32 79, 36 78 C 39 77, 37 72, 40 73 C 42 74, 40 78, 43 78 C 45 78, 44 74, 46 75 C 48 76, 46 82, 43 85 C 40 88, 32 90, 27 88 Z" fill="url(#turingSkin)" stroke="#cc8a66" strokeWidth="1" />
                      <path d="M 26 79 Q 29 82, 33 83" stroke="#cc8e5e" strokeWidth="0.8" fill="none" />
                      <path d="M 31 77 Q 34 80, 37 80" stroke="#cc8e5e" strokeWidth="0.8" fill="none" />
                    </g>

                    {/* Watermark "CRACKED" bold rubber overlay stamps when level is CRACKED */}
                    <g className="turing-cracked-stamp" style={{ transformOrigin: "50px 50px" }}>
                      <rect x="18" y="32" width="64" height="20" rx="3" fill="none" stroke="#22c55e" strokeWidth="3" opacity="0.8" strokeDasharray="33 1.5 15 1.5" />
                      <rect x="21" y="35" width="58" height="14" rx="1.5" fill="none" stroke="#22c55e" strokeWidth="1" opacity="0.8" />
                      <text x="50" y="47" fill="#22c55e" fontFamily="'Courier Prime', monospace" fontWeight="900" fontSize="11" letterSpacing="0.12em" textAnchor="middle" opacity="0.9">
                        CRACKED
                      </text>
                    </g>

                    {/* CRT Screen scanline overlay lines */}
                    <g opacity="0.08" pointerEvents="none">
                      <line x1="0" y1="10" x2="100" y2="10" stroke="#fff" strokeWidth="1" />
                      <line x1="0" y1="20" x2="100" y2="20" stroke="#fff" strokeWidth="1" />
                      <line x1="0" y1="30" x2="100" y2="30" stroke="#fff" strokeWidth="1" />
                      <line x1="0" y1="40" x2="100" y2="40" stroke="#fff" strokeWidth="1" />
                      <line x1="0" y1="50" x2="100" y2="50" stroke="#fff" strokeWidth="1" />
                      <line x1="0" y1="60" x2="100" y2="60" stroke="#fff" strokeWidth="1" />
                      <line x1="0" y1="70" x2="100" y2="70" stroke="#fff" strokeWidth="1" />
                      <line x1="0" y1="80" x2="100" y2="80" stroke="#fff" strokeWidth="1" />
                      <line x1="0" y1="90" x2="100" y2="90" stroke="#fff" strokeWidth="1" />
                    </g>
                  </g>
                </svg>

                {/* Status Lamp Badge */}
                <div className="absolute top-2 left-2 bg-black/80 px-1 border border-zinc-800 text-[9px] font-mono select-none text-zinc-400">
                  SECURE_CAM
                </div>

                {avatarState === 'urgent' && (
                  <div className="absolute top-2 right-2 flex items-center gap-1 text-[8px] bg-red-950 border border-red-500 text-red-350 px-1 font-mono uppercase animate-pulse">
                    <ShieldAlert className="w-2.5 h-2.5" /> URGENT
                  </div>
                )}
              </div>

              {/* Character Details label card */}
              <div className="mt-3 text-center w-full">
                <span className="font-serif text-sm tracking-widest text-zinc-100 uppercase block">
                  ALAN TURING
                </span>
                <span className="text-[10px] text-zinc-500 block uppercase font-mono tracking-wider mt-0.5">
                  STATION X • LEVEL ULTRA
                </span>
              </div>
            </div>

            {/* Gemini Intel Box (Dynamic Stories and Teleprinter Broadcast) */}
            <div className="border-[3px] border-zinc-800 bg-zinc-900 p-4 flex-1 flex flex-col gap-2 relative shadow-lg rounded-sm">
              <div className="flex justify-between items-center border-b border-zinc-800 pb-1.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-500 font-serif">
                  <Radio className="w-3.5 h-3.5 animate-pulse" />
                  <span>GEMINI_INTEL_DISPATCH</span>
                </div>
                <div className="flex items-center gap-1 text-[9px] text-zinc-500">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                  <span>ONLINE</span>
                </div>
              </div>

              {/* Text Area simulating old faded raw paper teletype stream */}
              <div className="bg-black/80 border border-zinc-850 flex-1 p-3 flex flex-col justify-start relative overflow-hidden min-h-[140px] shadow-inner text-amber-500/90 font-mono">
                {geminiLoading ? (
                  <div className="flex flex-col items-center justify-center h-full gap-2">
                    <span className="text-xs font-mono text-amber-500 animate-pulse">
                      DECRYPTING HIGH-FREQUENCY MODULATION...
                    </span>
                    <div className="w-full bg-zinc-900 h-1 rounded overflow-hidden">
                      <div className="bg-amber-600 h-full w-[60%] animate-bounce"></div>
                    </div>
                  </div>
                ) : (
                  <p className={`text-xs font-mono leading-relaxed select-text tracking-wide typewriter-deboss whitespace-pre-line teleprinter-text ${
                    isHintDispatch 
                      ? "text-emerald-400 font-extrabold drop-shadow-[0_0_4px_rgba(16,185,129,0.5)]" 
                      : "text-zinc-300"
                  }`}>
                    <span className={geminiDispatch ? "cursor-blink" : ""}>{geminiDispatch}</span>
                  </p>
                )}
                
                {/* Paper texture detail line */}
                <div className="absolute inset-y-0 right-1 border-r border-zinc-800 pointer-events-none"></div>
              </div>

              {/* Extra Utility Command Indicators */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={handleForceAnalysis}
                  disabled={gameCompleted}
                  className="bg-zinc-800 hover:bg-zinc-700 active:translate-y-0.5 border-b-2 border-zinc-950 text-[10px] uppercase font-bold text-zinc-300 py-2 transition-all flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Sparkles className="w-2.5 h-2.5 text-amber-500" />
                  FORCE ANALYSIS
                </button>
                <button
                  onClick={handlePriorityAlert}
                  className="bg-zinc-800 hover:bg-red-950/60 active:translate-y-0.5 border-b-2 border-zinc-950 text-[10px] uppercase font-bold text-red-400 py-2 transition-all flex items-center justify-center gap-1 cursor-pointer"
                >
                  <ShieldAlert className="w-2.5 h-2.5 text-red-500" />
                  PRIORITY ALERT
                </button>
              </div>

              {/* Signal strength indicator */}
              <div className="mt-1">
                <div className="flex justify-between text-[8px] font-mono text-zinc-500 uppercase mb-1">
                  <span>SIGINT_STRENGTH</span>
                  <span>88% STATUS LOCK</span>
                </div>
                <div className="w-full bg-zinc-950 h-1.5 border border-zinc-800">
                  <div className="bg-amber-600 h-full w-[88%] shadow-[0_0_8px_#d97706]"></div>
                </div>
              </div>
            </div>

          </div>

          {/* Column 2: Codebreaker Terminal Console interface [M - 6cols] */}
          <main className="lg:col-span-6 flex flex-col gap-4">
            
            {/* The Main Terminal Core decryption container */}
            <div className="border-[3px] border-zinc-800 bg-zinc-900 p-4 flex flex-col gap-4 shadow-xl rounded-sm">
              
              {/* Terminal Title Bar */}
              <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                <div>
                  <span className="text-[10px] font-mono text-zinc-500 uppercase">ENIGMA_TERMINAL_B7</span>
                  <div className="text-sm font-bold font-serif text-zinc-100 tracking-widest mt-0.5">
                    {currentLevel.name}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="bg-amber-950 border border-amber-800 text-amber-400 text-[10px] font-mono px-2 py-0.5 uppercase rounded-xs">
                    {currentLevel.cipherName}
                  </span>
                  <span className="text-xs font-mono font-bold text-amber-500">
                    SCORE: <span className="text-white font-black">{score}</span>
                  </span>
                </div>
              </div>

              {/* Encrypted Signal display card */}
              <div className="bg-black/90 border-2 border-zinc-850 p-6 rounded-none relative flex flex-col items-center justify-center text-center shadow-inner">
                
                {/* Background radar grid effect overlay */}
                <div className="absolute inset-0 bg-[radial-gradient(rgba(217,119,6,0.15)_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none opacity-40"></div>

                <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block mb-4">
                  --- ENCRYPTED_SIGNAL_INTERCEPT ---
                </span>
                
                {/* Character Spacers block */}
                <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 my-2 z-10">
                  {currentLevel.encryptedText.split("").map((char, index) => (
                    <motion.div 
                      key={index}
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: index * 0.1 }}
                      className="w-11 h-14 bg-zinc-950/80 border-2 border-amber-700/80 flex items-center justify-center font-serif text-lg sm:text-2xl font-black text-amber-500 relative tracking-widest shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)] rounded-xs"
                    >
                      <span>{char}</span>
                      <div className="absolute bottom-0 text-[7px] font-mono text-zinc-600 select-none uppercase">
                        {String(index + 1).padStart(2, '0')}
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="mt-5 text-[11px] font-mono text-zinc-300 max-w-lg leading-relaxed z-10 w-full bg-black/90 p-4 border border-zinc-800 shadow-md">
                  <span className="text-amber-500 font-black uppercase">INTEL DOSSIER:</span> {currentLevel.description}
                </div>
              </div>

              {/* Passcode submit form */}
              <form onSubmit={handleTransmitCode} className="flex flex-col gap-3">
                <div className="flex flex-col">
                  <label className="text-[10px] font-mono text-zinc-400 uppercase mb-1 tracking-wider">
                    INPUT_PLAINTEXT_DECRYPTION
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={plaintextInput}
                      onChange={(e) => {
                        setPlaintextInput(e.target.value);
                        audio.playTeletypeClick();
                      }}
                      placeholder="ENTER PLAINTEXT INTERCEPT..."
                      disabled={isTransmitting || gameCompleted}
                      className="w-full bg-black border-2 border-zinc-700 focus:border-amber-600 focus:outline-none text-zinc-100 placeholder-zinc-700 font-mono text-lg tracking-[0.2em] p-3.5 pl-4 pr-12 uppercase transition-colors rounded-sm"
                      id="passphrase-input"
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                      <span className="hidden sm:inline text-[9px] font-mono text-zinc-600 select-none">
                        PROSECUTE
                      </span>
                      <span className="w-1.5 h-3 bg-amber-600 shadow-[0_0_8px_#d97706] animate-pulse"></span>
                    </div>
                  </div>
                </div>

                {/* Transmit button */}
                <button
                  type="submit"
                  disabled={isTransmitting || gameCompleted}
                  className={`w-full bg-zinc-800 hover:bg-zinc-700 border-b-4 border-zinc-950 py-4 font-bold text-zinc-200 uppercase tracking-widest transition-all relative active:translate-y-0.5 ${
                    isTransmitting ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
                  }`}
                >
                  {isTransmitting ? "TRANSMITTING HIGH-FREQUENCY MODULATION..." : "TRANSMIT CODE"}
                </button>
              </form>

              {/* Dynamic Teleprinter Terminal logs console */}
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider font-bold">
                    LOCAL_TELEPRINTER_DIAGNOSTICS
                  </span>
                  <div className="text-[9px] font-mono text-zinc-500 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-ping"></span>
                    <span>MECHANICAL_DESTRUCTION_PREVENT: ARMED</span>
                  </div>
                </div>

                <div className="paper-roll border-4 border-zinc-800 p-3.5 h-[190px] overflow-y-auto text-[11px] flex flex-col gap-1.5 scrollbar-thin scrollbar-thumb-zinc-400 rounded-sm typewriter-ink-deboss teleprinter-text">
                  {logs.map((log, index) => (
                    <div key={index} className="leading-snug">
                      <span className="text-zinc-650 font-bold">[{log.time}]</span>{" "}
                      <span className={
                        log.type === "success" ? "text-emerald-800 font-extrabold" :
                        log.type === "error" ? "text-rose-800 font-extrabold animate-pulse" :
                        log.type === "alert" ? "text-amber-800 font-semibold" : "text-zinc-900 font-medium"
                      }>
                        {log.text}
                      </span>
                    </div>
                  ))}
                  <div ref={logsEndRef} />
                </div>
              </div>

            </div>

            {/* Simulated Cryptology Lab Slider Panel (Level specific assistance) */}
            <div className="border-[3px] border-zinc-800 bg-zinc-900 p-4 flex flex-col gap-2 shadow-lg rounded-sm">
              <div className="flex gap-1.5 items-center justify-between border-b border-zinc-800 pb-1.5">
                <span className="text-xs font-bold text-amber-500 font-serif uppercase tracking-widest flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5" />
                  Codebreaker's Manual Slider Lab
                </span>
                <span className="text-[9px] font-mono text-zinc-500 uppercase">
                  MANUAL_CRYPTO_HELPER
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div>
                  <p className="text-[11px] text-zinc-500 sm:leading-relaxed mb-2">
                    Slide rotors manually below to test offsets. Shifts the standard English alphabet to quickly identify characters on classical layouts.
                  </p>
                  
                  {currentLevel.encryptType === 'caesar' ? (
                    <div className="flex flex-col gap-2 bg-black/40 p-2 border border-zinc-805">
                      <div className="flex justify-between items-center text-[10px] font-mono text-zinc-400">
                        <span>Caesar Index Shift Selector:</span>
                        <span className="bg-amber-950 border border-amber-800 px-1 text-amber-400 text-xs font-bold">{currentShiftSlide}</span>
                      </div>
                      <input 
                        type="range"
                        min="1"
                        max="25"
                        value={currentShiftSlide}
                        onChange={(e) => {
                          setCurrentShiftSlide(Number(e.target.value));
                          audio.playTeletypeClick();
                        }}
                        className="accent-amber-500 w-full"
                      />
                      <div className="text-[10px] font-mono text-center mt-1 text-zinc-400">
                        Decrypting "W)LIQv" shift {currentShiftSlide}:{" "}
                        <span className="text-amber-400 text-xs font-bold bg-zinc-950/90 border border-zinc-800 px-2 py-0.5">
                          {"W".split("").map(c => cipherShiftSimulate(c, currentShiftSlide))}?L?I?Q?
                        </span>
                      </div>
                    </div>
                  ) : currentLevel.encryptType === 'atbash' ? (
                    <div className="bg-black/40 p-2 border border-zinc-800 text-[10px] font-mono text-center text-zinc-400">
                      <span className="text-amber-500 block mb-1">Mirror layout enabled:</span>
                      A B C D E F G H I ...<br />↕ ↕ ↕ ↕ ↕ ↕ ↕ ↕ ↕ ...<br />Z Y X W V U T S R ...
                    </div>
                  ) : (
                    <div className="bg-black/40 p-2 border border-zinc-800 text-[10px] font-mono flex items-center justify-center min-h-[64px] text-zinc-400">
                      <span>Polyalphabetic simulation active. Select individual rotor keys.</span>
                    </div>
                  )}
                </div>

                {/* Level Clues Panel */}
                <div className="flex flex-col gap-1.5 bg-black/40 p-3 border border-zinc-800">
                  <span className="font-serif text-[10px] text-zinc-300 uppercase font-bold tracking-widest block">
                    Intelligence Clues Opened ({hintsUnlocked.length}/{currentLevel.hints.length})
                  </span>
                  
                  {hintsUnlocked.length === 0 ? (
                    <div className="flex-1 flex items-center justify-center py-2 h-full text-[10px] text-zinc-550 italic border border-dashed border-zinc-800">
                      No clues opened yet. Penalty is -100 points.
                    </div>
                  ) : (
                    <div className="flex flex-col gap-1.5 overflow-y-auto max-h-[85px] text-[10px] pr-1">
                      {hintsUnlocked.map((idx) => (
                        <div key={idx} className="bg-zinc-900 px-2 py-1.5 border-l-2 border-amber-500 text-zinc-300">
                          <span>• {currentLevel.hints[idx]}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <button
                    onClick={unlockHint}
                    className="w-full bg-zinc-800 hover:bg-zinc-700 active:translate-y-0.5 border-b-2 border-zinc-950 font-bold text-zinc-200 py-1.5 text-[10px] uppercase tracking-wide transition-all cursor-pointer"
                  >
                    + Open Clue dispatch (-100 Points)
                  </button>
                </div>
              </div>

            </div>

          </main>

          {/* Column 3: The Bombe Machine Gears & Controls [R - 3cols] */}
          <div className="lg:col-span-3 flex flex-col gap-4">
            
            {/* Bombe Mechanical Controls */}
            <div className="border-[3px] border-zinc-800 bg-zinc-900 p-4 flex flex-col gap-3 relative shadow-lg rounded-sm">
              <span className="text-xs font-serif font-black tracking-widest text-zinc-100 block border-b border-zinc-800 pb-2 uppercase">
                BOMBE MACHINE CONTROL
              </span>
              
              {/* Dynamic gears representation */}
              <div className="flex flex-col gap-4 py-3 items-center justify-center">
                
                {/* Gear Alpha - Rotor I */}
                <div className="w-full flex items-center justify-between pointer-events-none select-none">
                  <div className="flex flex-col">
                    <span className="text-xs font-serif text-amber-500 uppercase font-black">ROTOR I</span>
                    <span className="text-[10px] font-mono text-zinc-500 font-bold">ALPHA</span>
                  </div>
                  
                  <div className="relative">
                    {/* Spinning SVG gear */}
                    <div className={
                      isTransmitting || bombeHintActive 
                      ? "spinning" 
                      : avatarState === "happy" 
                        ? "spinning-fast" 
                        : "rotate-45"
                    }>
                      <svg className="w-16 h-16 text-amber-500" viewBox="0 0 100 100" fill="currentColor">
                        <circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" strokeWidth="10" strokeDasharray="14 8" />
                        <circle cx="50" cy="50" r="12" fill="#09090b" stroke="currentColor" strokeWidth="3" />
                        <line x1="50" y1="20" x2="50" y2="80" stroke="currentColor" strokeWidth="4" />
                        <line x1="20" y1="50" x2="80" y2="50" stroke="currentColor" strokeWidth="4" />
                      </svg>
                    </div>
                    {/* Inner rotor state value */}
                    <div className="absolute inset-0 flex items-center justify-center font-mono text-white text-xs font-black">
                      {bombeHintActive ? bombeStep : currentLevel.bombeSettings.rotor1State}
                    </div>
                  </div>
                </div>

                {/* Gear Beta - Rotor II */}
                <div className="w-full flex items-center justify-between pointer-events-none select-none border-t border-zinc-800 pt-3">
                  <div className="flex flex-col">
                    <span className="text-xs font-serif text-amber-500 uppercase font-black">ROTOR II</span>
                    <span className="text-[10px] font-mono text-zinc-500 font-bold">BETA</span>
                  </div>

                  <div className="relative">
                    <div className={
                      isTransmitting || bombeHintActive 
                      ? "spinning" 
                      : avatarState === "happy" 
                        ? "spinning-fast" 
                        : "rotate-12"
                    }>
                      <svg className="w-16 h-16 text-amber-500/85" viewBox="0 0 100 100" fill="currentColor">
                        <circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" strokeWidth="10" strokeDasharray="14 8" />
                        <circle cx="50" cy="50" r="12" fill="#09090b" stroke="currentColor" strokeWidth="3" />
                        <line x1="50" y1="20" x2="50" y2="80" stroke="currentColor" strokeWidth="4" />
                        <line x1="20" y1="50" x2="80" y2="50" stroke="currentColor" strokeWidth="4" />
                      </svg>
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center font-mono text-white text-xs font-black">
                      {bombeHintActive ? (bombeStep * 3) % 10 : currentLevel.bombeSettings.rotor2State}
                    </div>
                  </div>
                </div>

                {/* Gear Gamma - Rotor III */}
                <div className="w-full flex items-center justify-between pointer-events-none select-none border-t border-zinc-800 pt-3">
                  <div className="flex flex-col">
                    <span className="text-xs font-serif text-amber-500 uppercase font-black">ROTOR III</span>
                    <span className="text-[10px] font-mono text-zinc-500 font-bold">GAMMA</span>
                  </div>

                  <div className="relative">
                    <div className={
                      isTransmitting || bombeHintActive 
                      ? "spinning" 
                      : avatarState === "happy" 
                        ? "spinning-fast" 
                        : "rotate-90"
                    }>
                      <svg className="w-16 h-16 text-amber-500/70" viewBox="0 0 100 100" fill="currentColor">
                        <circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" strokeWidth="10" strokeDasharray="14 8" />
                        <circle cx="50" cy="50" r="12" fill="#09090b" stroke="currentColor" strokeWidth="3" />
                        <line x1="50" y1="20" x2="50" y2="80" stroke="currentColor" strokeWidth="4" />
                        <line x1="20" y1="50" x2="80" y2="50" stroke="currentColor" strokeWidth="4" />
                      </svg>
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center font-mono text-white text-xs font-black">
                      {bombeHintActive ? (bombeStep * 7) % 10 : currentLevel.bombeSettings.rotor3State}
                    </div>
                  </div>
                </div>

              </div>

              {/* Bombe Action buttons */}
              <div className="flex flex-col gap-2 mt-2">
                {/* Bombe Battery Charges Indicator */}
                <div className="flex items-center justify-between bg-black/50 p-2.5 border border-zinc-800 rounded-sm text-[10px] select-none font-mono">
                  <span className="text-zinc-400 font-bold uppercase flex items-center gap-1">
                    <Zap className="w-3 h-3 text-amber-400 animate-pulse" />
                    BOMBE POWER CORES:
                  </span>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(5, Math.max(0, bombeBatteryCharges)) }).map((_, i) => (
                      <div 
                        key={i} 
                        className="w-2.5 h-4 bg-emerald-500 border border-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.55)] animate-pulse"
                        title="Battery Core Charge"
                      />
                    ))}
                    {bombeBatteryCharges === 0 && (
                      <span className="text-red-500 font-black animate-pulse uppercase">CORES COLD</span>
                    )}
                    <span className="text-zinc-300 font-bold ml-1.5 bg-zinc-950 px-1.5 py-0.5 border border-zinc-800 rounded">
                      {bombeBatteryCharges} CHARGE{bombeBatteryCharges !== 1 ? 'S' : ''}
                    </span>
                  </div>
                </div>

                <button
                  onClick={triggerBombeHint}
                  disabled={bombeHintActive || gameCompleted}
                  className="w-full bg-zinc-800 hover:bg-zinc-700 active:bg-zinc-950 border-b-4 border-zinc-950 text-zinc-200 hover:text-white py-3.5 uppercase font-serif text-xs font-black tracking-widest transition-colors select-none active:translate-y-0.5 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Zap className={`w-3.5 h-3.5 text-amber-500 ${bombeHintActive ? 'animate-spin' : ''}`} />
                  {bombeHintActive ? "COMPUTING SYNC..." : "ACTIVATE BOMBE HINT"}
                </button>
              </div>

              {/* Mechanical sync status */}
              <div className="bg-black/90 p-2.5 border border-zinc-800 flex justify-between items-center text-[10px] font-mono mt-1 select-none">
                <span className="text-zinc-500 font-bold uppercase">MECHANICAL_SYNC:</span>
                <span className="text-amber-500 font-black uppercase">ACTIVE</span>
              </div>
            </div>

            {/* Codebreaker Leaderboard Panels */}
            <div className="border-[3px] border-zinc-800 bg-zinc-900 p-4 flex-1 flex flex-col gap-2 shadow-lg rounded-sm">
              <div className="flex gap-1.5 items-center justify-between border-b border-zinc-800 pb-2">
                <span className="text-xs font-serif font-black tracking-widest text-zinc-100 uppercase flex items-center gap-1">
                  <Award className="w-4 h-4 text-zinc-100" />
                  Codebreaker Leaderboard
                </span>
                <span className="text-[9px] font-mono text-zinc-500 uppercase">
                  RECORD_BOOK
                </span>
              </div>

              <div className="flex-1 overflow-y-auto max-h-[190px] lg:max-h-none flex flex-col gap-1.5 bg-black/45 p-2.5 border border-zinc-850">
                {leaderboard.length === 0 ? (
                  <div className="text-[11px] font-mono text-zinc-550 justify-center text-center p-4">
                    NO HIGH SCORES CHRONICLED.
                  </div>
                ) : (
                  leaderboard.slice(0, 5).map((scoreEntry, scoreIdx) => (
                    <div 
                      key={scoreIdx}
                      className="flex items-center justify-between text-[11px] font-mono p-1.5 bg-zinc-900 border-l-2 border-amber-500 text-zinc-350"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-zinc-500 font-bold">0{scoreIdx + 1}.</span>
                        <span className="text-zinc-200 font-bold">{scoreEntry.name}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[9px] text-zinc-500 uppercase font-mono">Lvl {scoreEntry.levelReached}</span>
                        <span className="text-amber-500 font-bold">{scoreEntry.score}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Score Recording trigger */}
              {!gameCompleted && (
                <div className="text-[10px] font-mono text-center text-zinc-500">
                  All scores persist to standard browser cache localStorage automatically.
                </div>
              )}
            </div>

          </div>

        </div>

        {/* Level checklist and overall score tracking info at the footer */}
        <footer className="grid grid-cols-1 md:grid-cols-12 items-center border-[3px] border-zinc-800 bg-zinc-900 p-4 text-xs gap-3 rounded-none shadow-lg">
          
          {/* Progression checklist */}
          <div className="md:col-span-8 flex flex-wrap items-center gap-4">
            <span className="font-serif font-black tracking-widest text-zinc-300 text-[10px] uppercase">
              DECRYPTION STACK SYSTEM STATUS
            </span>
            <div className="flex flex-wrap items-center gap-3 font-mono text-[10px]">
              {CIPHER_LEVELS.map((lvl, index) => {
                const isActive = index === currentLevelIndex;
                const isCompleted = index < currentLevelIndex || gameCompleted;
                
                return (
                  <div 
                    key={lvl.id} 
                    className={`flex items-center gap-1.5 px-2.5 py-1 border transition-colors rounded-xs ${
                      isActive 
                      ? "border-amber-600 bg-zinc-950 text-amber-500 font-bold" 
                      : isCompleted
                        ? "border-zinc-800 bg-zinc-800/50 text-zinc-400"
                        : "border-zinc-800/40 bg-zinc-950/20 text-zinc-550"
                    }`}
                  >
                    <div className={`w-2.5 h-2.5 border flex items-center justify-center text-[8px] font-black ${
                      isCompleted ? "bg-amber-950 border-amber-605 text-amber-400" : "border-zinc-700"
                    }`}>
                      {isCompleted && "X"}
                    </div>
                    <span>CH 0{lvl.id}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="md:col-span-4 flex justify-end gap-3">
            <button
              onClick={resetGame}
              className="bg-zinc-850 hover:bg-zinc-750 active:translate-y-0.5 border border-zinc-750 text-zinc-300 hover:text-white py-2 px-3 uppercase text-[10px] font-mono tracking-wider transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> RE-CALIBRATE ROTORS
            </button>
          </div>

        </footer>

        {/* Modal: Game Completed Winning Screen */}
        <AnimatePresence>
          {gameCompleted && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/90 p-4 flex items-center justify-center z-50 rounded-none overflow-y-auto"
            >
              <motion.div 
                initial={{ scale: 0.95, y: 15 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 15 }}
                className="max-w-lg w-full bg-zinc-950 border-4 border-amber-600 p-6 text-center flex flex-col gap-3.5 relative shadow-2xl rounded-sm"
              >
                
                {/* Stamp */}
                <div className="military-stamp border-emerald-600 text-emerald-400 text-sm py-1 px-4 self-center font-bold tracking-widest my-2 uppercase border-2">
                  DECLASSIFIED // VICTORY
                </div>

                <h3 className="font-serif text-2xl font-black text-zinc-150 tracking-widest uppercase mt-2">
                  ENIGMA PROTOCOL SHATTERED!
                </h3>
                
                <p className="text-xs text-zinc-350 leading-relaxed font-mono">
                  Congratulations, Operator. Your high-stakes numerical and historical cryptanalysis has completely unraveled the Kriegsmarine Command Enigma settings. Alan Turing, Joan Clarke, and high command salute your tactical sharpness!
                </p>

                <div className="bg-black/90 border border-zinc-800 p-4 flex flex-col gap-2 my-1 shadow-inner">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-zinc-500">FINAL SCORE RECORDED:</span>
                    <span className="text-white font-extrabold text-sm">{score} POINTS</span>
                  </div>
                  <div className="flex justify-between text-xs font-mono border-t border-zinc-805 pt-2 lg:pt-3">
                    <span className="text-zinc-500">HIGHEST LEVEL UNLOCKED:</span>
                    <span className="text-emerald-400 font-extrabold text-sm">LEVEL 5 (ULTRA COMPLETED)</span>
                  </div>
                </div>

                {/* Score Recording form */}
                <form onSubmit={submitHighScore} className="flex flex-col gap-2 text-left">
                  <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider block">
                    REGISTER CODEBREAKER IDENTITY KEY
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={10}
                      value={playerNameInput}
                      onChange={(e) => {
                        setPlayerNameInput(e.target.value);
                        audio.playTeletypeClick();
                      }}
                      placeholder="ENTER INITIALS (E.G. A.T.)"
                      required
                      className="flex-1 bg-black text-zinc-100 border-2 border-zinc-700 p-2.5 text-xs font-mono uppercase tracking-widest focus:border-amber-600 focus:outline-none rounded-0"
                    />
                    <button
                      type="submit"
                      className="bg-zinc-800 hover:bg-zinc-705 border-b-2 border-zinc-950 text-zinc-200 hover:text-white px-5 uppercase text-xs font-bold font-mono transition-colors cursor-pointer"
                    >
                      SECURE LOG
                    </button>
                  </div>
                </form>

                <button
                  onClick={resetGame}
                  className="w-full bg-zinc-850 border border-zinc-700 hover:border-amber-600 hover:text-white text-zinc-300 text-xs font-mono py-2.5 uppercase tracking-widest transition-all mt-2 cursor-pointer"
                >
                  RE-RUN DECRYPTION MACHINE
                </button>

              </motion.div>
            </motion.div>
          )}

          {showTriviaModal && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/90 p-4 flex items-center justify-center z-50 rounded-none overflow-y-auto"
            >
              <motion.div 
                initial={{ scale: 0.95, y: 15 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 15 }}
                className="max-w-xl w-full bg-zinc-950 border-4 border-amber-600 p-6 flex flex-col gap-3 relative shadow-2xl rounded-sm"
              >
                {/* Vintage stamp effect */}
                <div className="absolute -top-4 -right-4 bg-emerald-605 text-white border-2 border-emerald-400 py-1.5 px-4 font-mono text-xs font-black tracking-widest uppercase rotate-6 shadow-md select-none">
                  STATION X // CHALLENGE
                </div>

                <div className="flex gap-2 items-center text-amber-500 font-serif font-black tracking-wider text-sm border-b border-zinc-805 pb-2 uppercase">
                  <BookOpen className="w-4 h-4 text-amber-500" />
                  Bletchley Park Trivia Challenge: Level {currentLevel.id} Cleared!
                </div>

                <h3 className="font-sans text-base font-extrabold text-zinc-150 tracking-wide mt-2 leading-snug">
                  {TURING_TRIVIA_QUESTIONS[currentTriviaIndex].question}
                </h3>

                <div className="flex flex-col gap-2.5 mt-3">
                  {TURING_TRIVIA_QUESTIONS[currentTriviaIndex].options.map((option, idx) => {
                    const isSelected = selectedTriviaAnswer === idx;
                    const isCorrectOption = TURING_TRIVIA_QUESTIONS[currentTriviaIndex].answerIndex === idx;
                    const hasAnswered = answeredTriviaCorrectly !== null;
                    
                    let bgClass = "bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-850 hover:border-zinc-700 cursor-pointer";
                    if (hasAnswered) {
                      if (isCorrectOption) {
                        bgClass = "bg-emerald-950/70 border-emerald-500 text-emerald-400 font-bold";
                      } else if (isSelected) {
                        bgClass = "bg-red-950/70 border-red-500 text-red-400";
                      } else {
                        bgClass = "bg-zinc-900/40 border-zinc-900 text-zinc-650 pointer-events-none";
                      }
                    } else if (isSelected) {
                      bgClass = "bg-amber-950/50 border-amber-600 text-amber-400 font-bold";
                    }

                    return (
                      <button
                        key={idx}
                        disabled={hasAnswered}
                        onClick={() => {
                          setSelectedTriviaAnswer(idx);
                          audio.playTeletypeClick();
                        }}
                        className={`text-left p-3 border text-xs font-mono transition-all rounded-xs select-none ${bgClass}`}
                      >
                        <div className="flex justify-between items-center">
                          <span>{String.fromCharCode(65 + idx)}. {option}</span>
                          {!hasAnswered && isSelected && (
                            <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Question results / evaluation actions */}
                {answeredTriviaCorrectly === null ? (
                  <button
                    disabled={selectedTriviaAnswer === null}
                    onClick={() => {
                      if (selectedTriviaAnswer === null) return;
                      const correctIndex = TURING_TRIVIA_QUESTIONS[currentTriviaIndex].answerIndex;
                      const isCorrect = selectedTriviaAnswer === correctIndex;
                      setAnsweredTriviaCorrectly(isCorrect);
                      
                      if (isCorrect) {
                        setScore(prev => prev + 500);
                        setBombeBatteryCharges(prev => Math.min(5, prev + 1));
                        audio.playVictoryBell();
                        addLog(`TRIVIA VERIFIED: Correctly decoded Turing history question. Score: +500. Battery: +1 charge.`, "success");
                      } else {
                        audio.playErrorBuzz();
                        addLog(`TRIVIA DEVIATION: Standard history reference misaligned. Proceeding.`, "alert");
                      }
                    }}
                    className={`w-full py-3 mt-4 uppercase text-center font-serif text-xs font-black tracking-widest border-b-2 active:translate-y-0.5 select-none transition-colors rounded-xs ${
                      selectedTriviaAnswer === null
                        ? "bg-zinc-900 border-zinc-950 text-zinc-550 cursor-not-allowed"
                        : "bg-amber-500 hover:bg-amber-400 text-black border-amber-700 font-bold cursor-pointer"
                    }`}
                  >
                    Transmit Answer Selection
                  </button>
                ) : (
                  <div className="flex flex-col gap-3 mt-3">
                    <div className={`p-3.5 border-l-4 font-mono text-[11px] leading-relaxed select-text ${
                      answeredTriviaCorrectly 
                        ? "bg-emerald-950/20 border-emerald-500 text-emerald-300"
                        : "bg-red-950/20 border-red-500 text-red-300"
                    }`}>
                      <div className="font-bold flex items-center gap-1 uppercase tracking-wide mb-1">
                        {answeredTriviaCorrectly ? (
                          <>
                            <span className="text-emerald-400">● SECURITY CLEARANCE GRANTED</span>
                            <span className="text-zinc-500 font-normal">| +500 BONUS POINTS & +1 BOMBE CORE CHARGE</span>
                          </>
                        ) : (
                          <>
                            <span className="text-red-400">● TRANSMISSION INCORRECT</span>
                            <span className="text-zinc-505 font-normal">| STATION RECORD SYNCHRONIZED</span>
                          </>
                        )}
                      </div>
                      {TURING_TRIVIA_QUESTIONS[currentTriviaIndex].explanation}
                    </div>

                    <button
                      onClick={() => {
                        setShowTriviaModal(false);
                        advanceLevel();
                      }}
                      className="w-full bg-emerald-600 hover:bg-emerald-505 border-b-4 border-emerald-800 text-white font-serif text-xs font-black uppercase tracking-widest py-3.5 mt-2 transition-colors cursor-pointer"
                    >
                      {currentLevelIndex === CIPHER_LEVELS.length - 1 ? "Complete Cryptographic Mission!" : "Proceed to Next Strategic Channel"}
                    </button>
                  </div>
                )}
              </motion.div>
            </motion.div>
          )}

          {showPrelaunchOverlay && (
            <motion.div 
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.6 } }}
              className="fixed inset-0 bg-black/95 z-[999] flex items-center justify-center p-4 md:p-8 select-none"
            >
              <div className="max-w-2xl w-full bg-zinc-950 border-4 border-zinc-800 p-8 flex flex-col gap-6 relative shadow-2xl rounded-sm">
                
                {/* Visual grid backing */}
                <div className="absolute inset-0 bg-[radial-gradient(#1c1917_1px,transparent_1px)] [background-size:16px_16px] opacity-20 pointer-events-none" />

                {/* Top Secret stamp header */}
                <div className="flex justify-between items-start border-b-2 border-zinc-900 pb-4 select-none">
                  <div className="flex flex-col">
                    <span className="text-[20px] font-serif font-black tracking-widest text-[#fc3d3d] uppercase drop-shadow-[0_0_10px_rgba(252,61,61,0.25)]">
                      TOP SECRET // COMMUNIQUE
                    </span>
                    <span className="text-[10px] font-mono text-zinc-500 font-bold uppercase tracking-wider">
                      STATION X // BLETCHLEY PARK WARTIME DIRECTIVE
                    </span>
                  </div>
                  <div className="bg-red-950/20 text-red-500 border-2 border-red-500 text-[10px] uppercase font-black py-0.5 px-2 tracking-wide rotate-3">
                    WAR ROOM
                  </div>
                </div>

                {/* Briefing Text typing out */}
                <div className="min-h-[140px] relative font-mono text-xs md:text-sm text-zinc-300 leading-relaxed select-text typewriter-deboss p-4 bg-black/50 border border-zinc-900 rounded-sm">
                  <div className="uppercase font-bold text-zinc-400 mb-2 font-mono flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                    DECRYPT INTEL BRIEFING:
                  </div>
                  <p className="whitespace-pre-line teleprinter-text select-all">
                    {prelaunchTyping}
                    {prelaunchTyping.length < 248 && (
                      <span className="cursor-blink">|</span>
                    )}
                  </p>
                </div>

                {/* Alan Turing Quote block */}
                <div className="flex flex-col gap-1 border-l-2 border-amber-500/80 pl-4 py-1.5 my-1">
                  <p className="font-serif italic text-sm text-amber-400 font-medium leading-relaxed drop-shadow-[0_0_8px_rgba(217,119,6,0.25)]">
                    "Sometimes it is the people no one imagines anything of who do the things that no one can imagine."
                  </p>
                  <p className="font-sans text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                    — Alan Turing, 1912–1954
                  </p>
                </div>

                {/* Action button representing heavy military stamp */}
                <div className="flex flex-col items-center justify-center mt-4">
                  <motion.button
                    onClick={handleInitiateProtocol}
                    disabled={stampActive}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`relative overflow-hidden font-serif uppercase tracking-widest text-xs font-black transition-all cursor-pointer select-none rounded p-4 border-2 shadow-lg ${
                      stampActive 
                        ? "bg-red-800 text-white border-red-900 shadow-[0_0_30px_rgba(239,68,68,0.6)]"
                        : "bg-black/60 text-[#fc3d3d] border-[#fc3d3d] hover:bg-red-950/20 hover:text-red-400 hover:border-red-400"
                    }`}
                  >
                    {stampActive ? (
                      <motion.div 
                        initial={{ scale: 4, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 300, damping: 15 }}
                        className="font-black text-[16px] tracking-widest text-white flex items-center gap-2"
                      >
                        ● PROTOCOL INITIATED ●
                      </motion.div>
                    ) : (
                      <div className="flex flex-col items-center">
                        <span className="text-[14px] leading-none">⚡ INITIATE PROTOCOL ⚡</span>
                        <span className="text-[8px] font-mono opacity-60 mt-1.5">[ CLICK TO SLAM MILITARY STAMP ]</span>
                      </div>
                    )}
                  </motion.button>
                </div>

              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
