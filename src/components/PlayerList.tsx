import type { Player } from "../types";

function hueFromUid(uid: string): number {
  let h = 0;
  for (let i = 0; i < uid.length; i++) {
    h = (h * 31 + uid.charCodeAt(i)) % 360;
  }
  return h;
}

export function PlayerAvatar({
  player,
  size = "md",
}: {
  player: Player;
  size?: "sm" | "md" | "lg";
}) {
  const hue = hueFromUid(player.uid);
  const dims =
    size === "lg" ? "h-14 w-14 text-xl" : size === "sm" ? "h-8 w-8 text-xs" : "h-10 w-10 text-sm";
  return (
    <div
      className={`${dims} flex items-center justify-center rounded-full font-display font-bold text-white`}
      style={{
        background: `linear-gradient(135deg, hsl(${hue}, 55%, 42%), hsl(${(hue + 40) % 360}, 55%, 28%))`,
      }}
      title={player.name}
    >
      {player.name.slice(0, 1).toUpperCase()}
    </div>
  );
}

export default function PlayerList({
  players,
  meUid,
}: {
  players: Player[];
  meUid: string | undefined;
}) {
  return (
    <div className="flex flex-wrap gap-3">
      {players.map((p) => (
        <div key={p.uid} className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 py-1 pl-1 pr-3">
          <PlayerAvatar player={p} size="sm" />
          <span className="text-sm">
            {p.name}
            {p.uid === meUid && <span className="text-moon-500"> (you)</span>}
            {p.isAdmin && <span className="ml-1 text-badge-400">★</span>}
          </span>
        </div>
      ))}
    </div>
  );
}
