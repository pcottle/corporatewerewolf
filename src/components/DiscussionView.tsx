import type { Game } from "../types";

/** Shared view for the two open-discussion phases (brainstorm + pivot). */
export default function DiscussionView({
  game,
  phaseTitle,
  guidance,
}: {
  game: Game;
  phaseTitle: string;
  guidance: string;
}) {
  return (
    <div className="space-y-6">
      <div className="glass-card p-6">
        <div className="font-display text-xs font-semibold uppercase tracking-widest text-blood-400">
          {phaseTitle}
        </div>
        <h2 className="mt-1 font-display text-2xl font-bold">{game.scenario.title}</h2>
        <p className="mt-2 text-lg text-moon-100">{game.scenario.prompt}</p>
      </div>
      <div className="glass-card p-5">
        <p className="text-moon-200">{guidance}</p>
        <p className="mt-2 text-sm text-moon-500">
          Talk it out on the call — the clock is ticking. You'll lock in 3 bullets at the end.
        </p>
      </div>
    </div>
  );
}
