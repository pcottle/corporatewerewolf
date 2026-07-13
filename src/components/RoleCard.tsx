import { useState } from "react";
import type { PrivateRole } from "../types";

/**
 * Private role reveal. Hidden by default (shoulder-surfing on video calls);
 * hold-to-peek style toggle with an instant hide "shield".
 */
export default function RoleCard({ role }: { role: PrivateRole }) {
  const [revealed, setRevealed] = useState(false);
  const saboteur = role.role === "saboteur";

  if (!revealed) {
    return (
      <button
        onClick={() => setRevealed(true)}
        className="glass-card w-full p-5 text-left transition hover:bg-white/10"
      >
        <div className="flex items-center justify-between">
          <div>
            <div className="font-display text-sm font-semibold uppercase tracking-widest text-moon-400">
              Your secret role
            </div>
            <div className="mt-1 text-sm text-moon-500">Tap to reveal — make sure nobody's watching your screen.</div>
          </div>
          <div className="text-3xl">🂠</div>
        </div>
      </button>
    );
  }

  return (
    <div
      className={`relative animate-flip-in rounded-2xl border p-5 ${
        saboteur
          ? "border-blood-400/50 bg-blood-900/40 animate-pulse-glow"
          : "border-clean-500/40 bg-clean-500/5"
      }`}
    >
      <button
        onClick={() => setRevealed(false)}
        className="absolute right-3 top-3 rounded-lg border border-white/15 bg-night-900/80 px-2 py-1 text-xs text-moon-300 hover:bg-night-800"
        title="Hide instantly"
      >
        🛡 Hide
      </button>

      {saboteur ? (
        <>
          <div className="font-display text-xs font-semibold uppercase tracking-widest text-blood-400">
            You are a saboteur
          </div>
          <div className="mt-1 font-display text-2xl font-bold">
            {role.personaName}
          </div>
          {role.behaviors && (
            <ul className="mt-3 space-y-1 text-sm text-moon-200">
              {role.behaviors.map((b) => (
                <li key={b}>• {b}</li>
              ))}
            </ul>
          )}
          <div className="mt-4 rounded-xl border border-blood-400/40 bg-night-900/60 p-3">
            <div className="font-display text-xs font-semibold uppercase tracking-widest text-badge-400">
              Your mission — land this in the final plan
            </div>
            <p className="mt-1 text-sm">{role.badIdea}</p>
          </div>
          <p className="mt-3 text-xs text-moon-500">
            Stay subtle. If the team votes you out at a checkpoint, they score off you.
          </p>
        </>
      ) : (
        <>
          <div className="font-display text-xs font-semibold uppercase tracking-widest text-clean-400">
            You are clean
          </div>
          <div className="mt-1 font-display text-2xl font-bold">Play it straight</div>
          <p className="mt-2 text-sm text-moon-200">
            Push for the best possible 3-bullet strategy — and watch for the two
            saboteurs steering the team off a cliff.
          </p>
        </>
      )}
    </div>
  );
}
