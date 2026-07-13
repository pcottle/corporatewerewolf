import { useState } from "react";
import { MIN_PLAYERS, MIN_PLAYERS_DEV } from "@shared/gameData";
import { startGame } from "../services/gameService";
import type { Game, Player } from "../types";
import PlayerList from "./PlayerList";

export default function LobbyView({
  code,
  game,
  players,
  isAdmin,
  meUid,
}: {
  code: string;
  game: Game;
  players: Player[];
  isAdmin: boolean;
  meUid: string | undefined;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const joinUrl = `${window.location.origin}${window.location.pathname}#/join/${code}`;
  const devMode = players.length < MIN_PLAYERS;
  const canStart = players.length >= MIN_PLAYERS_DEV;

  async function handleStart() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await startGame(code, devMode);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Could not start the game.");
      setBusy(false);
    }
  }

  function copyLink() {
    navigator.clipboard.writeText(joinUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="space-y-6">
      <div className="glass-card p-6">
        <div className="font-display text-xs font-semibold uppercase tracking-widest text-badge-400">
          The prompt
        </div>
        <h2 className="mt-1 font-display text-2xl font-bold">{game.scenario.title}</h2>
        <p className="mt-2 text-moon-200">{game.scenario.prompt}</p>
      </div>

      <div className="glass-card p-6">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold">
            Players ({players.length})
          </h3>
          <button onClick={copyLink} className="btn-secondary !px-4 !py-2 text-sm">
            {copied ? "✓ Copied" : "Copy invite link"}
          </button>
        </div>
        <PlayerList players={players} meUid={meUid} />
        <p className="mt-4 text-sm text-moon-500">
          Share the invite link on your video call. Ideal size: 7 players.
        </p>
      </div>

      {isAdmin ? (
        <div className="glass-card p-6">
          {error && <p className="mb-3 text-sm text-blood-400">{error}</p>}
          <button className="btn-primary w-full" disabled={!canStart || busy} onClick={handleStart}>
            {busy
              ? "Dealing secret roles…"
              : canStart
                ? `Start the game${devMode ? " (small group)" : ""}`
                : `Need at least ${MIN_PLAYERS_DEV} players`}
          </button>
          <p className="mt-3 text-center text-xs text-moon-500">
            Two players will secretly become saboteurs. Even you won't know who.
          </p>
        </div>
      ) : (
        <p className="text-center text-moon-400">
          Waiting for the facilitator to start the game…
        </p>
      )}
    </div>
  );
}
