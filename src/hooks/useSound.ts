import { useCallback, useRef, useEffect } from 'react';
import { SoundSettings, SoundEffectType, DEFAULT_SOUND_SETTINGS } from '../types/chess';

interface UseSoundOptions {
  settings?: SoundSettings;
}

interface UseSoundReturn {
  playSound: (type: SoundEffectType) => void;
  playMoveSound: (isCapture: boolean, isCheck: boolean, isCheckmate: boolean) => void;
}

// Sound synthesis using Web Audio API - no external files needed
function createAudioContext(): AudioContext | null {
  try {
    return new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  } catch {
    return null;
  }
}

// Sound configurations for different game events
interface SoundConfig {
  frequency: number;
  duration: number;
  type: OscillatorType;
  attack: number;
  decay: number;
  volume: number;
  harmonics?: { freq: number; vol: number }[];
}

const SOUND_CONFIGS: Record<SoundEffectType, SoundConfig> = {
  move: {
    frequency: 440,
    duration: 0.08,
    type: 'sine',
    attack: 0.005,
    decay: 0.075,
    volume: 0.3,
  },
  capture: {
    frequency: 200,
    duration: 0.15,
    type: 'square',
    attack: 0.01,
    decay: 0.14,
    volume: 0.4,
    harmonics: [{ freq: 150, vol: 0.2 }],
  },
  check: {
    frequency: 660,
    duration: 0.2,
    type: 'triangle',
    attack: 0.01,
    decay: 0.19,
    volume: 0.4,
    harmonics: [{ freq: 880, vol: 0.15 }],
  },
  checkmate: {
    frequency: 220,
    duration: 0.5,
    type: 'sawtooth',
    attack: 0.02,
    decay: 0.48,
    volume: 0.5,
    harmonics: [
      { freq: 277, vol: 0.3 },
      { freq: 330, vol: 0.25 },
    ],
  },
  illegal: {
    frequency: 150,
    duration: 0.15,
    type: 'square',
    attack: 0.01,
    decay: 0.14,
    volume: 0.35,
  },
  gameStart: {
    frequency: 523,
    duration: 0.3,
    type: 'sine',
    attack: 0.02,
    decay: 0.28,
    volume: 0.35,
    harmonics: [
      { freq: 659, vol: 0.2 },
      { freq: 784, vol: 0.15 },
    ],
  },
  gameEnd: {
    frequency: 392,
    duration: 0.4,
    type: 'sine',
    attack: 0.02,
    decay: 0.38,
    volume: 0.35,
    harmonics: [{ freq: 262, vol: 0.2 }],
  },
  draw: {
    frequency: 349,
    duration: 0.35,
    type: 'triangle',
    attack: 0.02,
    decay: 0.33,
    volume: 0.3,
    harmonics: [{ freq: 440, vol: 0.15 }],
  },
};

export function useSound({ settings = DEFAULT_SOUND_SETTINGS }: UseSoundOptions = {}): UseSoundReturn {
  const audioContextRef = useRef<AudioContext | null>(null);
  const settingsRef = useRef(settings);

  // Keep settings ref up to date
  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  // Clean up AudioContext on unmount to prevent resource leaks
  useEffect(() => {
    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close().catch((err) => {
          console.warn('Failed to close audio context:', err);
        });
        audioContextRef.current = null;
      }
    };
  }, []);

  // Initialize audio context on first user interaction
  const getAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = createAudioContext();
    }
    // Resume audio context if suspended (browser autoplay policy)
    if (audioContextRef.current?.state === 'suspended') {
      // Handle promise properly - catch errors but don't block
      audioContextRef.current.resume().catch((err) => {
        console.warn('Failed to resume audio context:', err);
      });
    }
    return audioContextRef.current;
  }, []);

  // Synthesize and play a sound
  const playSound = useCallback((type: SoundEffectType) => {
    if (!settingsRef.current.enabled) return;

    const ctx = getAudioContext();
    if (!ctx) return;

    const config = SOUND_CONFIGS[type];
    const masterVolume = settingsRef.current.volume;
    const now = ctx.currentTime;

    // Create main oscillator
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.type = config.type;
    oscillator.frequency.setValueAtTime(config.frequency, now);

    // ADSR envelope
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(config.volume * masterVolume, now + config.attack);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + config.duration);

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.start(now);
    oscillator.stop(now + config.duration);

    // Clean up nodes when oscillator ends to prevent memory leaks
    oscillator.onended = () => {
      oscillator.disconnect();
      gainNode.disconnect();
    };

    // Add harmonics if specified
    if (config.harmonics) {
      config.harmonics.forEach(harmonic => {
        const harmOsc = ctx.createOscillator();
        const harmGain = ctx.createGain();

        harmOsc.type = config.type;
        harmOsc.frequency.setValueAtTime(harmonic.freq, now);

        harmGain.gain.setValueAtTime(0, now);
        harmGain.gain.linearRampToValueAtTime(harmonic.vol * masterVolume, now + config.attack);
        harmGain.gain.exponentialRampToValueAtTime(0.001, now + config.duration);

        harmOsc.connect(harmGain);
        harmGain.connect(ctx.destination);

        harmOsc.start(now);
        harmOsc.stop(now + config.duration);

        // Clean up harmonic nodes when they end
        harmOsc.onended = () => {
          harmOsc.disconnect();
          harmGain.disconnect();
        };
      });
    }
  }, [getAudioContext]);

  // Smart sound for moves - plays the most appropriate sound based on move context
  const playMoveSound = useCallback((isCapture: boolean, isCheck: boolean, isCheckmate: boolean) => {
    if (!settingsRef.current.enabled) return;

    // Priority: checkmate > check > capture > regular move
    if (isCheckmate) {
      playSound('checkmate');
    } else if (isCheck) {
      playSound('check');
    } else if (isCapture) {
      playSound('capture');
    } else {
      playSound('move');
    }
  }, [playSound]);

  return {
    playSound,
    playMoveSound,
  };
}
