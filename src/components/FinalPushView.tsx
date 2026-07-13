import { useEffect, useRef, useState } from "react";
import { updateFinalStrategy } from "../services/gameService";
import type { Game } from "../types";

/**
 * Shared 3-bullet strategy editor. Debounced last-write-wins on the whole
 * finalStrategy field — good enough for a small group dictating on a call.
 */
export default function FinalPushView({
  code,
  game,
  meUid,
}: {
  code: string;
  game: Game;
  meUid: string | undefined;
}) {
  const [bullets, setBullets] = useState<[string, string, string]>(
    game.finalStrategy.bullets
  );
  const dirtyRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Pull in remote edits unless we have unsaved local changes.
  useEffect(() => {
    if (!dirtyRef.current && game.finalStrategy.updatedBy !== meUid) {
      setBullets(game.finalStrategy.bullets);
    }
  }, [game.finalStrategy, meUid]);

  function handleChange(index: number, value: string) {
    const next = [...bullets] as [string, string, string];
    next[index] = value;
    setBullets(next);
    dirtyRef.current = true;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(async () => {
      dirtyRef.current = false;
      try {
        await updateFinalStrategy(code, next);
      } catch (err) {
        console.error(err);
      }
    }, 500);
  }

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="glass-card p-6">
        <div className="font-display text-xs font-semibold uppercase tracking-widest text-badge-400">
          Final push — lock it in
        </div>
        <h2 className="mt-1 font-display text-2xl font-bold">{game.scenario.prompt}</h2>
        <p className="mt-1 text-sm text-moon-400">
          This editor is shared — everyone sees edits live. Nominate a scribe or fight over it.
        </p>
      </div>

      <div className="space-y-3">
        {bullets.map((b, i) => (
          <div key={i} className="glass-card flex items-start gap-3 p-4">
            <span className="mt-3 font-display text-lg font-bold text-blood-400">
              {i + 1}
            </span>
            <textarea
              className="input-field min-h-20 !bg-transparent !border-0 !ring-0 !p-2"
              placeholder={`Bullet ${i + 1} of your strategy…`}
              value={b}
              onChange={(e) => handleChange(i, e.target.value)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
