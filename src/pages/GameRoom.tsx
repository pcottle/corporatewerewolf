import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { PHASE_DURATIONS, PHASE_LABELS } from "@shared/gameData";
import { useGame } from "../hooks/useGame";
import { useCountdown } from "../hooks/useCountdown";
import { advancePhase, judgeStrategy } from "../services/gameService";
import PhaseBar from "../components/PhaseBar";
import CountdownTimer from "../components/CountdownTimer";
import PlayerList from "../components/PlayerList";
import RoleCard from "../components/RoleCard";
import LobbyView from "../components/LobbyView";
import DiscussionView from "../components/DiscussionView";
import VoteView from "../components/VoteView";
import FinalPushView from "../components/FinalPushView";
import RevealView from "../components/RevealView";

export default function GameRoom() {
  const { code: rawCode } = useParams();
  const code = (rawCode ?? "").toUpperCase();
  const state = useGame(code);
  const { loading, notFound, game, players, myRole, votes, isAdmin, user } = state;
  const remaining = useCountdown(game?.phaseEndsAt ?? null);
  const [advancing, setAdvancing] = useState(false);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-moon-400">
        Entering the boardroom…
      </div>
    );
  }

  if (notFound || !game) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
        <div className="text-4xl">🌑</div>
        <h1 className="font-display text-2xl font-bold">No game at {code}</h1>
        <Link to="/" className="btn-secondary">Back home</Link>
      </div>
    );
  }

  // Spectators who haven't joined get bounced to the join form during lobby.
  if (!state.hasJoined && game.phase === "lobby") {
    return <Navigate to={`/join/${code}`} replace />;
  }

  const phase = game.phase;
  const timed = phase in PHASE_DURATIONS;
  const expired = timed && remaining === 0;

  async function handleAdvance() {
    if (advancing) return;
    setAdvancing(true);
    try {
      if (phase === "finalPush") {
        await judgeStrategy(code);
      } else {
        await advancePhase(code, phase);
      }
    } catch (err) {
      console.error(err);
    }
    setAdvancing(false);
  }

  const advanceLabel: Record<string, string> = {
    brainstorm: "Open Checkpoint 1",
    vote1: "Resume discussion",
    discussion: "Open Checkpoint 2",
    vote2: "Start the final push",
    finalPush: "Lock in & judge",
  };

  return (
    <div className="mx-auto min-h-screen max-w-3xl px-4 py-6 sm:px-6">
      <header className="mb-6 space-y-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="font-display text-sm font-bold tracking-wide text-moon-400 hover:text-moon-100">
            🐺 CORPORATE WEREWOLF
          </Link>
          <span className="rounded-lg border border-white/10 bg-white/5 px-3 py-1 font-display text-sm font-bold tracking-widest">
            {code}
          </span>
        </div>
        {phase !== "lobby" && <PhaseBar phase={phase} />}
      </header>

      {timed && (
        <div className="mb-6 flex flex-col items-center gap-2">
          <CountdownTimer remaining={remaining} total={PHASE_DURATIONS[phase]} />
          <div className="font-display text-sm font-semibold uppercase tracking-widest text-moon-400">
            {PHASE_LABELS[phase]}
          </div>
        </div>
      )}

      {/* Private role, always at hand once dealt */}
      {myRole && phase !== "lobby" && phase !== "reveal" && (
        <div className="mb-6">
          <RoleCard role={myRole} />
        </div>
      )}

      <main>
        {phase === "lobby" && (
          <LobbyView code={code} game={game} players={players} isAdmin={isAdmin} meUid={user?.uid} />
        )}
        {phase === "brainstorm" && (
          <DiscussionView
            game={game}
            phaseTitle="The Kickoff"
            guidance="Start brainstorming your 3-bullet solution. Everyone contributes — including the two saboteurs among you."
          />
        )}
        {(phase === "vote1" || phase === "vote2") && (
          <VoteView
            code={code}
            checkpoint={phase === "vote1" ? 1 : 2}
            players={players}
            votes={votes}
            meUid={user?.uid}
          />
        )}
        {phase === "discussion" && (
          <DiscussionView
            game={game}
            phaseTitle="The Pivot"
            guidance="Discussion resumes. Saboteurs: dial it back or double down. Everyone else: keep the plan on the rails."
          />
        )}
        {phase === "finalPush" && (
          <FinalPushView code={code} game={game} meUid={user?.uid} />
        )}
        {phase === "judging" && (
          <div className="glass-card flex flex-col items-center gap-3 p-10 text-center">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-moon-500 border-t-blood-400" />
            <h2 className="font-display text-xl font-bold">The AI judge is deliberating…</h2>
            <p className="text-sm text-moon-400">
              Grading creativity, feasibility, impact — and checking whether any bad ideas landed.
            </p>
          </div>
        )}
        {phase === "reveal" && <RevealView code={code} game={game} isAdmin={isAdmin} />}
      </main>

      {/* Admin phase controls */}
      {isAdmin && timed && (
        <div className="sticky bottom-4 mt-8">
          <button
            onClick={handleAdvance}
            disabled={advancing}
            className={`btn-primary w-full ${expired ? "animate-pulse-glow" : ""}`}
          >
            {advancing ? "…" : advanceLabel[phase] ?? "Advance"}
            {!expired && " (early)"}
          </button>
        </div>
      )}
      {!isAdmin && timed && expired && (
        <p className="mt-8 text-center text-sm text-moon-500">
          Time's up — waiting for the facilitator…
        </p>
      )}

      {phase !== "lobby" && (
        <footer className="mt-10 border-t border-white/5 pt-4">
          <PlayerList players={players} meUid={user?.uid} />
        </footer>
      )}
    </div>
  );
}
