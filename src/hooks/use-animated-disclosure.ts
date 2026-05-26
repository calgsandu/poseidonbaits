"use client";

import { useEffect, useState } from "react";

export function useAnimatedDisclosure(open: boolean, durationMs = 220) {
  const [shouldRender, setShouldRender] = useState(open);
  const [state, setState] = useState<"open" | "closed">(open ? "open" : "closed");

  useEffect(() => {
    let frame = 0;
    let unmountTimeout = 0;

    const stateTimeout = window.setTimeout(() => {
      if (open) {
        setShouldRender(true);
        setState("closed");
        frame = window.requestAnimationFrame(() => setState("open"));
        return;
      }

      setState("closed");
      unmountTimeout = window.setTimeout(() => {
        setShouldRender(false);
      }, durationMs);
    }, 0);

    return () => {
      window.clearTimeout(stateTimeout);
      window.clearTimeout(unmountTimeout);
      window.cancelAnimationFrame(frame);
    };
  }, [durationMs, open]);

  return {
    shouldRender,
    state,
  } as const;
}
