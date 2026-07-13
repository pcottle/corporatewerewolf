import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { personaById } from "@shared/gameData";
import { setOverrideGrade } from "../services/gameService";
import type { Game } from "../types";

export default function RevealView({
  code,
  game,
  isAdmin,
}: {
  code: string;
  game: Game;
  isAdmin: boolean;
}) {
  const { judge, reveal } = game;
  const [stage, setStage] = useState(0);

  // Staged reveal: bullets -> saboteur 1 -> saboteur 2 -> score.
  useEffect(() => {
    const timers = [1, 2, 3, 4].map((i) => setTimeout(() => setStage(i), i * 1100));
    return () => timers.forEach(clearTimeout);
  }, []);

  if (!judge || !reveal) {
    return <p className="text-center text-moon-400">Compiling the reveal…</p>;
  }

  const grade = judge.overrideGrade ?? judge.grade;
  const identified = reveal.saboteurs.filter((s) => s.identified).length;
  const missed = reveal.saboteurs.length - identified;
  const totalScore = grade + identified - missed;

  return (
    <div className="space-y-6">
      <div className="glass-card animate-fade-up p-6">
        <div className="font-display text-xs font-semibold uppercase tracking-widest text-badge-400">
          The team's final strategy
        </div>
        <ul className="mt-3 space-y-2">
          {game.finalStrategy.bullets.map((b, i) => (
            <li key={i} className="flex gap-3">
              <span className="font-display font-bold text-blood-400">{i + 1}</span>
              <span className="text-moon-100">{b || <em className="text-moon-500">(left blank)</em>}</span>
            </li>
          ))}
        </ul>
      </div>

      {reveal.saboteurs.map((s, i) => {
        const persona = personaById(s.personaId);
        return (
          stage >= i + 1 && (
            <div
              key={s.uid}
              className="animate-flip-in rounded-2xl border border-blood-400/50 bg-blood-900/40 p-5"
            >
              <div className="flex items-center gap-3">
                <span className="text-3xl">{persona?.emoji ?? "🐺"}</span>
                <div>
                  <div className="font-display text-xs font-semibold uppercase tracking-widest text-blood-400">
                    Saboteur revealed
                  </div>
                  <div className="font-display text-xl font-bold">
                    {s.name} was {s.personaName}
                  </div>
                </div>
                <div className="ml-auto text-right">
                  {s.identified ? (
                    <span className="rounded-full bg-clean-500/20 px-3 py-1 font-display text-xs font-bold text-clean-400">
                      CAUGHT +1
                    </span>
                  ) : (
                    <span className="rounded-full bg-blood-500/20 px-3 py-1 font-display text-xs font-bold text-blood-400">
                      ESCAPED −1
                    </span>
                  )}
                </div>
              </div>
              <div className="mt-3 rounded-xl bg-night-900/60 p-3 text-sm">
                <span className="text-moon-400">Their mission:</span> {s.badIdea}
                {s.badIdeaLanded && (
                  <div className="mt-2 font-display text-xs font-bold text-badge-400">
                    🎯 IT LANDED IN YOUR PLAN. Saboteur wins.
                  </div>
                )}
              </div>
            </div>
          )
        );
      })}

      {stage >= 3 && (
        <div className="glass-card animate-fade-up p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="font-display text-xs font-semibold uppercase tracking-widest text-moon-400">
                Strategy grade {judge.overrideGrade != null && "(facilitator override)"}
              </div>
              <div className="mt-1 font-display text-4xl font-bold text-badge-400">
                {grade}<span className="text-lg text-moon-500">/5</span>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              {(
                [
                  ["Creativity", judge.creativity],
                  ["Feasibility", judge.feasibility],
                  ["Impact", judge.impact],
                ] as const
              ).map(([label, val]) => (
                <div key={label}>
                  <div className="font-display text-xl font-bold">{val}</div>
                  <div className="text-xs text-moon-500">{label}</div>
                </div>
              ))}
            </div>
          </div>
          <p className="mt-3 text-sm text-moon-300">{judge.rationale}</p>

          {isAdmin && (
            <div className="mt-4 border-t border-white/10 pt-4">
              <div className="mb-2 font-display text-xs font-semibold uppercase tracking-widest text-moon-400">
                Facilitator override
              </div>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((g) => (
                  <button
                    key={g}
                    onClick={() => setOverrideGrade(code, g)}
                    className={`h-10 w-10 rounded-lg font-display font-bold transition ${
                      grade === g
                        ? "bg-badge-500 text-night-900"
                        : "bg-white/5 text-moon-300 hover:bg-white/15"
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {stage >= 4 && (
        <div className="animate-fade-up rounded-2xl border border-badge-400/40 bg-badge-500/10 p-6 text-center">
          <div className="font-display text-xs font-semibold uppercase tracking-widest text-moon-400">
            Final team score
          </div>
          <div className="mt-1 font-display text-6xl font-bold text-badge-400">
            {totalScore}<span className="text-2xl text-moon-500">/7</span>
          </div>
          <p className="mt-2 text-sm text-moon-400">
            {grade} strategy {identified > 0 && `+ ${identified} caught`}{" "}
            {missed > 0 && `− ${missed} escaped`}
          </p>
          <Link to="/new" className="btn-primary mt-5">
            Run it back
          </Link>
        </div>
      )}
    </div>
  );
}
