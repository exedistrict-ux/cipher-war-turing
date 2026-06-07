import { Level } from "./types";

export const CIPHER_LEVELS: Level[] = [
  {
    id: 1,
    name: "LEVEL 1: CAESAR INTERCEPT",
    cipherName: "Caesar Cipher",
    encryptType: "caesar",
    encryptedText: "W)LIQv",
    plaintext: "TURING",
    shift: 3,
    description: "The simplest classical cipher, where each letter of the message has been offset by a constant index value shift of 3. Alan Turing's desk notes advise verifying standard ASCII-character boundaries.",
    hints: [
      "Alan Turing's team suggests that 'W' maps to 'T'. Subtracting 3 indices in the alphabet yields the plaintext.",
      "The symbol ')' is charcode 41. Shifting around standard print lines or simply testing letters starting from 'TURING' is advised.",
      "Decode to the name of our lead mathematician!"
    ],
    bombeSettings: {
      rotor1State: "03",
      rotor2State: "00",
      rotor3State: "00",
    }
  },
  {
    id: 2,
    name: "LEVEL 2: ATBASH RECONNAISSANCE",
    cipherName: "Atbash Cipher",
    encryptType: "atbash",
    encryptedText: "YOVGXSIVB",
    plaintext: "BLETCHLEY",
    description: "A Hebrew classical substitution cipher where the alphabet is flipped mirror-style. 'A' becomes 'Z', 'B' becomes 'Y', 'C' becomes 'X', and so on.",
    hints: [
      "Mirror character mapping: A -> Z, B -> Y, C -> X, etc.",
      "This is the name of our very own top secret station in Milton Keynes, England.",
      "The first letters are Y (reverse of B), O (reverse of L), V (reverse of E)... Try typing our headquarters!"
    ],
    bombeSettings: {
      rotor1State: "MIR",
      rotor2State: "00",
      rotor3State: "00",
    }
  },
  {
    id: 3,
    name: "LEVEL 3: VIGENÈRE CORRESPONDENCE",
    cipherName: "Vigenère Cipher",
    encryptType: "vigenere",
    encryptedText: "TWWYVJ",
    plaintext: "BOMBE",
    key: "KEY",
    description: "A polyalphabetic substitution cipher utilizing repeating key characters. Our codebreakers have identified the active key is 'KEY', causing sequential shifting based on K, E, and Y.",
    hints: [
      "The active Vigenère encryption key is 'K-E-Y'.",
      "Vigenère adds the key indices: Letter + Key Offset = Ciphertext. Subtracting Key from Ciphertext pulls the raw letters.",
      "The decoded keyword is our electromagnetic machine itself!"
    ],
    bombeSettings: {
      rotor1State: "K",
      rotor2State: "E",
      rotor3State: "Y",
    }
  },
  {
    id: 4,
    name: "LEVEL 4: ROTOR PROGRESSIVE ENCRYPT",
    cipherName: "Rotor Shift Cipher",
    encryptType: "rotor",
    encryptedText: "ZSVOKB",
    plaintext: "PATTON",
    description: "A mechanical progressive prototype where each successive letter shift advances incrementally by +1, +2, +3, +4, etc.",
    hints: [
      "First character 'Z' is shifted by +1 (A starts offset), Second character 'S' by +2, 'V' by +3, and so forth.",
      "We are decoding the name of America's legendary armored general who will lead the landing tanks.",
      "Try decoding the shift sequence: Z(-1)->Y? No, Z(-10)? Let's check: P(+10)=Z? Think about General PATTON!"
    ],
    bombeSettings: {
      rotor1State: "I",
      rotor2State: "V",
      rotor3State: "IX",
    }
  },
  {
    id: 5,
    name: "LEVEL 5: ULTRA ENIGMA PROTOCOL",
    cipherName: "Enigma Protocol",
    encryptType: "enigma",
    encryptedText: "GCZOOQ",
    plaintext: "ENIGMA",
    description: "Kriegsmarine command-level rotor encryption network where character substitution is mediated by reflecting rotors, guaranteeing no letter maps to itself.",
    hints: [
      "A fundamental vulnerability of the Enigma Machine is that a key never encodes to itself.",
      "The output plaintext is the name of the system itself.",
      "German high command's crown jewel. Decrypt 'GCZOOQ'!"
    ],
    bombeSettings: {
      rotor1State: "XI",
      rotor2State: "X",
      rotor3State: "IV",
    }
  }
];
