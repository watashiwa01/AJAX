import { useCallback, useEffect, useRef, useState } from 'react';

type AmbientEngine = {
  context: AudioContext;
  master: GainNode;
  timer: number;
  padOscillators: OscillatorNode[];
};

const padFrequencies = [146.83, 220, 293.66];
const melodyFrequencies = [293.66, 369.99, 440, 369.99, 329.63, 246.94];

function playBell(engine: AmbientEngine, frequency: number, delay: number) {
  const { context, master } = engine;
  const startAt = context.currentTime + delay;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const filter = context.createBiquadFilter();

  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(frequency, startAt);
  oscillator.detune.setValueAtTime(4, startAt);
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1300, startAt);
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(0.04, startAt + 0.08);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 3.5);

  oscillator.connect(filter).connect(gain).connect(master);
  oscillator.start(startAt);
  oscillator.stop(startAt + 3.7);
}

function createEngine(): AmbientEngine | null {
  const AudioContextConstructor = window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextConstructor) return null;

  const context = new AudioContextConstructor();
  const master = context.createGain();
  const filter = context.createBiquadFilter();
  const padOscillators = padFrequencies.map((frequency, index) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = index === 1 ? 'triangle' : 'sine';
    oscillator.frequency.setValueAtTime(frequency, context.currentTime);
    oscillator.detune.setValueAtTime(index * 3 - 3, context.currentTime);
    gain.gain.setValueAtTime(index === 1 ? 0.014 : 0.009, context.currentTime);
    oscillator.connect(gain).connect(filter);
    oscillator.start();
    return oscillator;
  });

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(720, context.currentTime);
  master.gain.setValueAtTime(0.0001, context.currentTime);
  master.gain.exponentialRampToValueAtTime(0.12, context.currentTime + 2.2);
  filter.connect(master).connect(context.destination);

  const timer = window.setInterval(() => {
    if (context.state !== 'running') return;
    const index = Math.floor((context.currentTime / 6) % melodyFrequencies.length);
    playBell({ context, master, timer, padOscillators }, melodyFrequencies[index], 0);
  }, 6000);

  return { context, master, timer, padOscillators };
}

export function useAmbientMusic() {
  const engineRef = useRef<AmbientEngine | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSupported, setIsSupported] = useState(true);

  useEffect(() => {
    setIsSupported(Boolean(window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext));

    return () => {
      const engine = engineRef.current;
      if (!engine) return;
      window.clearInterval(engine.timer);
      engine.padOscillators.forEach((oscillator) => oscillator.stop());
      void engine.context.close();
      engineRef.current = null;
    };
  }, []);

  const toggleMusic = useCallback(() => {
    if (!engineRef.current) {
      const engine = createEngine();
      if (!engine) {
        setIsSupported(false);
        return;
      }
      engineRef.current = engine;
      playBell(engine, melodyFrequencies[0], 0.2);
      setIsPlaying(true);
      return;
    }

    const engine = engineRef.current;
    if (engine.context.state === 'running') {
      void engine.context.suspend();
      setIsPlaying(false);
    } else {
      void engine.context.resume();
      setIsPlaying(true);
    }
  }, []);

  return { isPlaying, isSupported, toggleMusic };
}
