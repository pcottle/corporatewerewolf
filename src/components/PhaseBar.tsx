import { PHASE_LABELS, PHASE_ORDER, type Phase } from "@shared/gameData";

const VISIBLE_PHASES = PHASE_ORDER.filter((p) => p !== "lobby" && p !== "judging");

export default function PhaseBar({ phase }: { phase: Phase }) {
  const effective: Phase = phase === "judging" ? "reveal" : phase;
  const currentIdx = VISIBLE_PHASES.findIndex((p) => p === effective);

  return (
    <div className="flex items-center gap-1 overflow-x-auto pb-1">
      {VISIBLE_PHASES.map((p, i) => {
        const state = i < currentIdx ? "done" : i === currentIdx ? "active" : "todo";
        return (
          <div key={p} className="flex items-center gap-1">
            {i > 0 && <div className={`h-px w-4 ${state === "todo" ? "bg-white/10" : "bg-blood-400/60"}`} />}
            <div
              className={`whitespace-nowrap rounded-full px-3 py-1 font-display text-xs font-semibold ${
                state === "active"
                  ? "bg-blood-500 text-white"
                  : state === "done"
                    ? "bg-white/10 text-moon-200"
                    : "bg-white/5 text-moon-500"
              }`}
            >
              {PHASE_LABELS[p]}
            </div>
          </div>
        );
      })}
    </div>
  );
}
