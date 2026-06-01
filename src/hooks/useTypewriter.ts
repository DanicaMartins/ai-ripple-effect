"use client";

import { useEffect, useState } from "react";

const TYPE_MS = 36;
const PAUSE_MS = 1200;

type UseTypewriterOptions = {
  enabled?: boolean;
  loop?: boolean;
};

export function useTypewriter(
  text: string,
  { enabled = true, loop = false }: UseTypewriterOptions = {},
) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!enabled) {
      setDisplayed("");
      setDone(false);
      return;
    }

    setDisplayed("");
    setDone(false);
    let index = 0;
    let pauseTimer: ReturnType<typeof setTimeout> | undefined;

    const tick = () => {
      if (index < text.length) {
        setDisplayed(text.slice(0, index + 1));
        index += 1;
      } else {
        setDone(true);
        if (loop) {
          pauseTimer = setTimeout(() => {
            index = 0;
            setDisplayed("");
            setDone(false);
            tick();
          }, PAUSE_MS);
        }
        return;
      }
      pauseTimer = setTimeout(tick, TYPE_MS);
    };

    pauseTimer = setTimeout(tick, TYPE_MS);
    return () => {
      if (pauseTimer) clearTimeout(pauseTimer);
    };
  }, [enabled, loop, text]);

  return { displayed, done };
}
