import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useGame } from "../hooks/useGame";
import { joinGame } from "../services/gameService";

export default function JoinGame() {
  const { code: rawCode } = useParams();
  const code = (rawCode ?? "").toUpperCase();
  const navigate = useNavigate();
  const { loading, notFound, game, hasJoined, players } = useGame(code);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleJoin() {
    if (!name.trim() || busy) return;
    setBusy(true);
    setError("");
    try {
      await joinGame(code, name.trim());
      navigate(`/game/${code}`);
    } catch (err) {
      console.error(err);
      setError("Could not join. The game may have already started.");
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-6 py-10">
      <Link to="/" className="mb-8 font-display text-sm text-moon-400 hover:text-moon-100">
        ← Corporate Werewolf
      </Link>

      {loading ? (
        <p className="text-moon-400">Sniffing out game {code}…</p>
      ) : notFound || !game ? (
        <div className="glass-card p-8 text-center">
          <div className="mb-3 text-4xl">🌑</div>
          <h1 className="mb-2 font-display text-2xl font-bold">No game at {code}</h1>
          <p className="mb-6 text-moon-400">
            Double-check the code with your facilitator, or start a fresh one.
          </p>
          <Link to="/new" className="btn-primary">Create a game</Link>
        </div>
      ) : hasJoined ? (
        <div className="glass-card p-8 text-center">
          <h1 className="mb-2 font-display text-2xl font-bold">You're already in</h1>
          <p className="mb-6 text-moon-400">Game {code} · {players.length} players</p>
          <Link to={`/game/${code}`} className="btn-primary">Enter the room</Link>
        </div>
      ) : game.phase !== "lobby" ? (
        <div className="glass-card p-8 text-center">
          <div className="mb-3 text-4xl">🐺</div>
          <h1 className="mb-2 font-display text-2xl font-bold">This game already started</h1>
          <p className="mb-6 text-moon-400">
            Roles are dealt and the clock is running. Ask the facilitator for a new round.
          </p>
          <Link to="/new" className="btn-secondary">Start your own</Link>
        </div>
      ) : (
        <div className="glass-card p-8">
          <p className="mb-1 font-display text-sm uppercase tracking-widest text-blood-400">
            Joining game {code}
          </p>
          <h1 className="mb-1 font-display text-3xl font-bold">{game.scenario.title}</h1>
          <p className="mb-6 text-moon-400">
            {players.length} player{players.length === 1 ? "" : "s"} in the lobby
          </p>
          <label className="mb-2 block font-display text-sm font-semibold text-moon-200">
            Your name
          </label>
          <input
            className="input-field mb-4"
            placeholder="e.g. Jordan"
            value={name}
            maxLength={24}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleJoin()}
            autoFocus
          />
          {error && <p className="mb-3 text-sm text-blood-400">{error}</p>}
          <button className="btn-primary w-full" disabled={!name.trim() || busy} onClick={handleJoin}>
            {busy ? "Joining…" : "Join the meeting"}
          </button>
        </div>
      )}
    </div>
  );
}
