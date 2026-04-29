import { createContext, useContext, useMemo, useState } from 'react';
import { Howl } from 'howler';

const SoundContext = createContext(null);

const sounds = {
  clap: new Howl({ src: ['/sounds/clap.mp3'], volume: 0.6 }),
  star: new Howl({ src: ['/sounds/star.mp3'], volume: 0.5 }),
  levelUp: new Howl({ src: ['/sounds/levelup.mp3'], volume: 0.6 }),
  gentle: new Howl({ src: ['/sounds/gentle.mp3'], volume: 0.4 })
};

export function SoundProvider({ children }) {
  const [enabled, setEnabled] = useState(true);

  const value = useMemo(
    () => ({
      enabled,
      setEnabled,
      play(name) {
        if (!enabled) return;
        const s = sounds[name];
        if (s) s.play();
      }
    }),
    [enabled]
  );

  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

export function useSound() {
  const ctx = useContext(SoundContext);
  if (!ctx) throw new Error('useSound must be used within SoundProvider');
  return ctx;
}

