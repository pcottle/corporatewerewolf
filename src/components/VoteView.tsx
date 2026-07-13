import { useMemo, useState } from "react";
import { PERSONAS } from "@shared/gameData";
import { submitVote } from "../services/gameService";
import type { Player, Vote } from "../types";
import { PlayerAvatar } from "./PlayerList";

const MAX_ACCUSATIONS = 2;

export default function VoteView({
  code,
  checkpoint,
  players,
  votes,
  meUid,
}: {
  code: string;
  checkpoint: 1 | 2;
  players: Player[];
  votes: Vote[];
  meUid: string | undefined;
}) {
  const [selected, setSelected] = useState<Map<string, string | undefined>>(new Map());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const checkpointVotes = useMemo(
    () => votes.filter((v) => v.checkpoint === checkpoint),
    [votes, checkpoint]
  );
  const myVote = checkpointVotes.find((v) => v.voterUid === meUid);

  const tally = useMemo(() => {
    const counts = new Map<string, number>();
    for (const v of checkpointVotes) {
      const seen = new Set<string>();
      for (const a of v.accusations) {
        if (!seen.has(a.suspectUid)) {
          seen.add(a.suspectUid);
          counts.set(a.suspectUid, (counts.get(a.suspectUid) ?? 0) + 1);
        }
      }
    }
    return counts;
  }, [checkpointVotes]);

  function toggleSuspect(uid: string) {
    setSelected((prev) => {
      const next = new Map(prev);
      if (next.has(uid)) {
        next.delete(uid);
      } else if (next.size < MAX_ACCUSATIONS) {
        next.set(uid, undefined);
      }
      return next;
    });
  }

  function setPersona(uid: string, personaId: string) {
    setSelected((prev) => {
      const next = new Map(prev);
      next.set(uid, personaId || undefined);
      return next;
    });
  }

  async function handleSubmit() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await submitVote(
        code,
        checkpoint,
        [...selected.entries()].map(([suspectUid, personaId]) => ({
          suspectUid,
          ...(personaId ? { personaId } : {}),
        }))
      );
    } catch (err) {
      console.error(err);
      setError("Vote didn't go through — try again.");
    }
    setBusy(false);
  }

  const others = players.filter((p) => p.uid !== meUid);

  if (myVote) {
    return (
      <div className="space-y-6">
        <div className="glass-card p-6 text-center">
          <div className="text-3xl">🗳️</div>
          <h2 className="mt-2 font-display text-xl font-bold">Vote locked in</h2>
          <p className="mt-1 text-sm text-moon-400">
            {checkpointVotes.length}/{players.length} players have voted
          </p>
        </div>
        <div className="glass-card p-6">
          <h3 className="mb-3 font-display text-sm font-semibold uppercase tracking-widest text-moon-400">
            Live suspicion tally
          </h3>
          <div className="space-y-2">
            {players
              .slice()
              .sort((a, b) => (tally.get(b.uid) ?? 0) - (tally.get(a.uid) ?? 0))
              .map((p) => {
                const count = tally.get(p.uid) ?? 0;
                return (
                  <div key={p.uid} className="flex items-center gap-3">
                    <PlayerAvatar player={p} size="sm" />
                    <span className="w-28 truncate text-sm">{p.name}</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/5">
                      <div
                        className="h-full rounded-full bg-blood-500 transition-all"
                        style={{ width: `${players.length > 1 ? (count / players.length) * 100 : 0}%` }}
                      />
                    </div>
                    <span className="w-6 text-right font-display text-sm font-bold">{count}</span>
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="glass-card p-6">
        <div className="font-display text-xs font-semibold uppercase tracking-widest text-blood-400">
          Checkpoint {checkpoint} — lightning vote
        </div>
        <h2 className="mt-1 font-display text-2xl font-bold">Who's sabotaging this meeting?</h2>
        <p className="mt-1 text-sm text-moon-400">
          Accuse up to {MAX_ACCUSATIONS} players. Persona guess is optional flair.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {others.map((p) => {
          const isSelected = selected.has(p.uid);
          return (
            <div
              key={p.uid}
              className={`rounded-xl border p-3 transition ${
                isSelected
                  ? "border-blood-400/70 bg-blood-900/30"
                  : "border-white/10 bg-white/5"
              }`}
            >
              <button className="flex w-full items-center gap-3 text-left" onClick={() => toggleSuspect(p.uid)}>
                <PlayerAvatar player={p} />
                <span className="font-display font-semibold">{p.name}</span>
                <span className="ml-auto text-xl">{isSelected ? "🐺" : ""}</span>
              </button>
              {isSelected && (
                <select
                  className="input-field mt-2 !py-2 text-sm"
                  value={selected.get(p.uid) ?? ""}
                  onChange={(e) => setPersona(p.uid, e.target.value)}
                >
                  <option value="">Persona guess (optional)</option>
                  {PERSONAS.map((persona) => (
                    <option key={persona.id} value={persona.id}>
                      {persona.emoji} {persona.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          );
        })}
      </div>

      {error && <p className="text-sm text-blood-400">{error}</p>}
      <button className="btn-primary w-full" disabled={busy} onClick={handleSubmit}>
        {busy
          ? "Submitting…"
          : selected.size === 0
            ? "Submit (no accusations)"
            : `Accuse ${selected.size} player${selected.size > 1 ? "s" : ""}`}
      </button>
    </div>
  );
}
