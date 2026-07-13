import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PersonaGallery from "../components/PersonaGallery";

const AGENDA = [
  { time: "0:00", title: "The Kickoff", desc: "Roles are dealt in secret. The team starts brainstorming a 3-bullet strategy." },
  { time: "2:00", title: "Checkpoint 1", desc: "Clock pauses. 60-second lightning vote: who's acting suspicious?" },
  { time: "2:00", title: "The Pivot", desc: "Saboteurs choose — dial it back to hide, or double down to derail." },
  { time: "4:00", title: "Checkpoint 2", desc: "One more lightning vote. Last chance to catch them." },
  { time: "4:00", title: "Final Push", desc: "Lock your 3 bullets into the shared dashboard before the clock hits zero." },
  { time: "6:00", title: "The Reveal", desc: "The AI judge grades the plan. Saboteurs are unmasked. Scores are settled." },
];

export default function Landing() {
  const navigate = useNavigate();
  const [joinCode, setJoinCode] = useState("");

  function handleJoin() {
    const code = joinCode.trim().toUpperCase();
    if (code) navigate(`/join/${code}`);
  }

  return (
    <div className="grain min-h-screen overflow-x-hidden">
      {/* Nav */}
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
        <span className="font-mono text-sm font-semibold tracking-widest text-moon-200">
          🐺 CORPORATE WEREWOLF
        </span>
        <Link to="/new" className="btn-secondary !px-4 !py-2 text-sm">
          Start a game
        </Link>
      </nav>

      {/* Hero */}
      <header className="relative mx-auto max-w-5xl px-6 pb-24 pt-16 sm:pt-24">
        {/* Moon */}
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-10 h-72 w-72 rounded-full sm:h-96 sm:w-96"
          style={{
            background:
              "radial-gradient(circle at 38% 38%, rgba(242,244,248,0.16), rgba(242,244,248,0.05) 55%, transparent 70%)",
            boxShadow: "0 0 120px 10px rgba(242,244,248,0.06)",
          }}
        />

        <p className="animate-fade-up font-mono text-xs font-semibold tracking-[0.3em] text-blood-400">
          INTERNAL MEMO · CONFIDENTIAL · DO NOT DISTRIBUTE
        </p>

        <h1 className="mt-6 max-w-3xl animate-fade-up font-display text-5xl font-black leading-[1.05] sm:text-7xl" style={{ animationDelay: "120ms" }}>
          Your offsite
          <br />
          has a <span className="redact italic text-blood-400">mole</span>.
        </h1>

        <p className="mt-6 max-w-xl animate-fade-up text-lg text-moon-400" style={{ animationDelay: "240ms" }}>
          Corporate Werewolf is a 6-minute hidden-role game for virtual offsites.
          Seven colleagues, one strategic prompt, two secret saboteurs smuggling
          terrible ideas into your plan. Catch them — or ship their nonsense.
        </p>

        <div className="mt-10 flex animate-fade-up flex-col gap-4 sm:flex-row sm:items-center" style={{ animationDelay: "360ms" }}>
          <Link to="/new" className="btn-primary text-lg">
            Convene the meeting
          </Link>
          <div className="flex items-center gap-2">
            <input
              className="input-field w-36 !py-3 text-center font-mono uppercase tracking-[0.3em]"
              placeholder="CODE"
              maxLength={6}
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleJoin()}
            />
            <button className="btn-secondary" onClick={handleJoin} disabled={!joinCode.trim()}>
              Join
            </button>
          </div>
        </div>

        <div className="mt-14 flex animate-fade-up flex-wrap gap-x-8 gap-y-2 font-mono text-xs text-moon-500" style={{ animationDelay: "480ms" }}>
          <span>⏱ 6 MINUTES</span>
          <span>👥 4–12 PLAYERS (7 IS PERFECT)</span>
          <span>🎥 PLAYS OVER ANY VIDEO CALL</span>
          <span>🤖 AI-JUDGED</span>
        </div>
      </header>

      {/* Agenda */}
      <section className="border-t border-white/5 bg-night-950/60">
        <div className="mx-auto max-w-5xl px-6 py-20">
          <p className="font-mono text-xs font-semibold tracking-[0.3em] text-badge-400">
            THE AGENDA
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
            Six minutes. No safe answers.
          </h2>
          <div className="mt-10 space-y-0">
            {AGENDA.map((item, i) => (
              <div
                key={i}
                className="group flex gap-6 border-b border-white/5 py-5 transition hover:bg-white/[0.02] sm:gap-10"
              >
                <span className="w-14 shrink-0 pt-0.5 font-mono text-sm font-semibold text-blood-400">
                  {item.time}
                </span>
                <div>
                  <h3 className="font-display text-lg font-bold">{item.title}</h3>
                  <p className="mt-1 text-sm text-moon-400">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Personas */}
      <section className="mx-auto max-w-5xl px-6 py-20">
        <p className="font-mono text-xs font-semibold tracking-[0.3em] text-blood-400">
          PERSONNEL FILES
        </p>
        <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
          Know your saboteurs
        </h2>
        <p className="mt-3 max-w-2xl text-moon-400">
          Every round, two players are secretly assigned a disruptive corporate
          persona. They win by landing one bad idea in your final plan. You've
          met all of them in real meetings.
        </p>
        <div className="mt-10">
          <PersonaGallery />
        </div>
      </section>

      {/* Scoring */}
      <section className="border-t border-white/5 bg-night-950/60">
        <div className="mx-auto max-w-5xl px-6 py-20">
          <p className="font-mono text-xs font-semibold tracking-[0.3em] text-badge-400">
            THE SETTLEMENT
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
            Scored out of seven
          </h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            <div className="glass-card p-6">
              <div className="font-display text-4xl font-black text-badge-400">1–5</div>
              <p className="mt-2 text-sm text-moon-400">
                An AI judge grades your strategy on creativity, feasibility, and
                impact. Your facilitator can overrule it.
              </p>
            </div>
            <div className="glass-card p-6">
              <div className="font-display text-4xl font-black text-clean-400">+1</div>
              <p className="mt-2 text-sm text-moon-400">
                For every saboteur your team correctly calls out at a checkpoint vote.
              </p>
            </div>
            <div className="glass-card p-6">
              <div className="font-display text-4xl font-black text-blood-400">−1</div>
              <p className="mt-2 text-sm text-moon-400">
                For every saboteur who slips through undetected. They were in the
                room the whole time.
              </p>
            </div>
          </div>
          <p className="mt-8 max-w-2xl text-sm text-moon-500">
            Why it works: by laughing at extreme versions of the HiPPO or the
            Historian, your team builds a shared vocabulary for calling out the
            same patterns in real meetings — politely.
          </p>
        </div>
      </section>

      {/* Footer CTA */}
      <footer className="mx-auto max-w-5xl px-6 py-24 text-center">
        <h2 className="font-display text-4xl font-black sm:text-5xl">
          The meeting could have been
          <br />
          <span className="italic text-blood-400">an ambush.</span>
        </h2>
        <Link to="/new" className="btn-primary mt-8 text-lg">
          Start a game — it's free
        </Link>
        <p className="mt-10 font-mono text-xs text-moon-500">
          CORPORATE WEREWOLF · A BEHAVIOR-DRIVEN FEEDBACK GAME FOR VIRTUAL OFFSITES
        </p>
      </footer>
    </div>
  );
}
