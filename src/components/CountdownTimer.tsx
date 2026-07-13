import { formatSeconds } from "../hooks/useCountdown";

/** Full-moon countdown ring. */
export default function CountdownTimer({
  remaining,
  total,
}: {
  remaining: number;
  total: number;
}) {
  const fraction = total > 0 ? Math.min(1, Math.max(0, remaining / total)) : 0;
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const urgent = remaining <= 10 && remaining > 0;

  return (
    <div className="relative h-32 w-32">
      <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
        <circle cx="64" cy="64" r={radius} fill="rgba(242,244,248,0.04)" stroke="rgba(255,255,255,0.08)" strokeWidth="6" />
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke={urgent ? "#E63946" : "#F2F4F8"}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - fraction)}
          className="transition-[stroke-dashoffset] duration-300 ease-linear"
        />
      </svg>
      <div
        className={`absolute inset-0 flex items-center justify-center font-display text-3xl font-bold ${
          urgent ? "animate-pulse text-blood-400" : "text-moon-100"
        }`}
      >
        {formatSeconds(remaining)}
      </div>
    </div>
  );
}
