import { useEffect, useState } from "react";
import type { Timestamp } from "firebase/firestore";

/** Seconds remaining until the given deadline, ticking locally. */
export function useCountdown(deadline: Timestamp | null): number {
  const deadlineMs = deadline ? deadline.toMillis() : null;
  const [remaining, setRemaining] = useState(() =>
    deadlineMs === null ? 0 : Math.max(0, Math.ceil((deadlineMs - Date.now()) / 1000))
  );

  useEffect(() => {
    if (deadlineMs === null) {
      setRemaining(0);
      return;
    }
    const tick = () =>
      setRemaining(Math.max(0, Math.ceil((deadlineMs - Date.now()) / 1000)));
    tick();
    const interval = setInterval(tick, 250);
    return () => clearInterval(interval);
  }, [deadlineMs]);

  return remaining;
}

export function formatSeconds(total: number): string {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}
