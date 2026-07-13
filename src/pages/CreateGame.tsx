import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { SEED_SCENARIOS } from "@shared/gameData";
import { createGame } from "../services/gameService";

export default function CreateGame() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [scenarioId, setScenarioId] = useState(SEED_SCENARIOS[0].id);
  const [customPrompt, setCustomPrompt] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const isCustom = scenarioId === "custom";
  const canSubmit =
    name.trim().length > 0 && (!isCustom || customPrompt.trim().length > 10);

  async function handleCreate() {
    if (!canSubmit || busy) return;
    setBusy(true);
    setError("");
    try {
      const scenario = isCustom
        ? { title: "Custom Scenario", prompt: customPrompt.trim() }
        : (() => {
            const s = SEED_SCENARIOS.find((s) => s.id === scenarioId)!;
            return { title: s.title, prompt: s.prompt };
          })();
      const code = await createGame(name.trim(), scenario);
      navigate(`/game/${code}`);
    } catch (err) {
      console.error(err);
      setError("Could not create the game. Check your connection and try again.");
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col px-6 py-10">
      <Link to="/" className="mb-8 font-display text-sm text-moon-400 hover:text-moon-100">
        ← Corporate Werewolf
      </Link>

      <h1 className="mb-2 font-display text-4xl font-bold">Set up the room</h1>
      <p className="mb-8 text-moon-400">
        You'll be the facilitator — you deal the roles, run the clock, and play too.
      </p>

      <div className="glass-card space-y-6 p-6">
        <div>
          <label className="mb-2 block font-display text-sm font-semibold text-moon-200">
            Your name
          </label>
          <input
            className="input-field"
            placeholder="e.g. Alex"
            value={name}
            maxLength={24}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div>
          <label className="mb-2 block font-display text-sm font-semibold text-moon-200">
            Scenario
          </label>
          <div className="grid gap-2 sm:grid-cols-2">
            {SEED_SCENARIOS.map((s) => (
              <button
                key={s.id}
                onClick={() => setScenarioId(s.id)}
                className={`rounded-xl border p-3 text-left transition ${
                  scenarioId === s.id
                    ? "border-blood-400/70 bg-blood-900/30"
                    : "border-white/10 bg-white/5 hover:bg-white/10"
                }`}
              >
                <div className="font-display text-sm font-semibold">{s.title}</div>
                <div className="mt-1 text-xs text-moon-400">{s.prompt}</div>
              </button>
            ))}
            <button
              onClick={() => setScenarioId("custom")}
              className={`rounded-xl border p-3 text-left transition ${
                isCustom
                  ? "border-blood-400/70 bg-blood-900/30"
                  : "border-white/10 bg-white/5 hover:bg-white/10"
              }`}
            >
              <div className="font-display text-sm font-semibold">✍️ Write your own</div>
              <div className="mt-1 text-xs text-moon-400">
                Paste any strategic prompt for your team.
              </div>
            </button>
          </div>
        </div>

        {isCustom && (
          <textarea
            className="input-field min-h-24"
            placeholder="e.g. Design a mentorship program that pairs senior and junior engineers..."
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
          />
        )}

        {error && <p className="text-sm text-blood-400">{error}</p>}

        <button className="btn-primary w-full" disabled={!canSubmit || busy} onClick={handleCreate}>
          {busy ? "Summoning the boardroom..." : "Create game"}
        </button>
      </div>
    </div>
  );
}
