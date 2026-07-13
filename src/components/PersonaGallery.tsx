import { PERSONAS } from "@shared/gameData";

/** Dossier-style cards for the 9 saboteur archetypes. */
export default function PersonaGallery() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {PERSONAS.map((p, i) => (
        <div
          key={p.id}
          className="group relative overflow-hidden rounded-xl border border-white/10 bg-night-800/80 p-5 transition duration-300 hover:-translate-y-1 hover:border-blood-400/50"
          style={{ animationDelay: `${i * 60}ms` }}
        >
          <div className="absolute -right-3 top-3 rotate-12 rounded border border-blood-400/40 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-widest text-blood-400/60 transition group-hover:text-blood-400">
            SABOTEUR
          </div>
          <div className="text-3xl">{p.emoji}</div>
          <h3 className="mt-3 font-display text-xl font-bold">{p.name}</h3>
          <p className="mt-0.5 font-mono text-xs text-badge-400">“{p.tagline}”</p>
          <p className="mt-3 text-sm leading-relaxed text-moon-400">{p.description}</p>
        </div>
      ))}
    </div>
  );
}
