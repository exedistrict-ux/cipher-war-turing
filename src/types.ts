export interface Level {
  id: number;
  name: string;
  cipherName: string;
  encryptType: 'caesar' | 'atbash' | 'vigenere' | 'rotor' | 'enigma';
  encryptedText: string;
  plaintext: string;
  shift?: number;
  key?: string;
  hints: string[];
  description: string;
  bombeSettings: {
    rotor1State: string;
    rotor2State: string;
    rotor3State: string;
  };
}

export interface Score {
  name: string;
  score: number;
  levelReached: number;
  timestamp: string;
}

export interface ConsoleLog {
  time: string;
  text: string;
  type: 'system' | 'success' | 'alert' | 'error';
}
