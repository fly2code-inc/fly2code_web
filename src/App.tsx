import { useEffect, useState } from "react";
import Plane3D from "./components/Plane3D";

type Theme = "day" | "night";

const STORAGE_KEY = "fly2code-theme";

// Tiny seeded random generator: same star pattern on every load, and it's pure.
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(2026);

// Built once when the module loads, not during render.
const STARS = Array.from({ length: 80 }, () => ({
  x: rand() * 100,
  y: rand() * 75,
  size: 1 + rand() * 2,
  delay: rand() * 4,
}));

function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="f2c-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#22d3ee" />
          <stop offset="1" stopColor="#2563eb" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#f2c-g)" />
      <path
        d="M10 21.5 30 11l-6.5 19-4-7.5L10 21.5Z"
        fill="#fff"
        fillOpacity="0.95"
      />
      <path d="m19.5 22.5 5-5" stroke="#2563eb" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function ThemeToggle({ theme, onToggle }: { theme: Theme; onToggle: () => void }) {
  const night = theme === "night";
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={night ? "Switch to day sky" : "Switch to night sky"}
      className="glass font-tech inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs uppercase tracking-[0.18em] transition hover:scale-105 active:scale-95"
    >
      {night ? (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
        </svg>
      )}
      {night ? "Day" : "Night"}
    </button>
  );
}

function BoardingPass() {
  return (
    <div className="glass font-tech rise w-full max-w-md rounded-2xl p-5 sm:p-6" style={{ animationDelay: "0.45s" }}>
      <div className="fg-muted flex justify-between text-[11px] uppercase tracking-[0.22em]">
        <span>Flight F2C-001</span>
        <span>Gate 01</span>
      </div>

      <div className="mt-4 flex items-center gap-4">
        <div>
          <div className="text-3xl font-bold tracking-tight">FLY</div>
          <div className="fg-muted text-[11px] uppercase tracking-widest">Idea</div>
        </div>

        <div className="route" aria-hidden="true">
          <svg viewBox="0 0 24 24" className="route__plane" fill="currentColor">
            <path d="M21 3 3 10.5l6 2.5 2.5 6L21 3Z" />
          </svg>
        </div>

        <div className="text-right">
          <div className="text-3xl font-bold tracking-tight">CODE</div>
          <div className="fg-muted text-[11px] uppercase tracking-widest">Launch</div>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between text-[11px] uppercase tracking-[0.22em]">
        <span className="fg-muted">Status</span>
        <span className="inline-flex items-center gap-2 font-medium">
          <span className="pulse-dot" /> Boarding
        </span>
      </div>
      <div className="progress mt-2" role="progressbar" aria-label="Launch preparation" aria-valuenow={72} aria-valuemin={0} aria-valuemax={100}>
        <div className="progress__bar" />
      </div>
    </div>
  );
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === "day" ? "day" : "night";
    } catch {
      return "night";
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      /* storage unavailable — ignore */
    }
  }, [theme]);

  return (
    <div className="fly-root" data-theme={theme}>
      {/* background layers */}
      <div className="sky sky--day" />
      <div className="sky sky--night" />
      <div className="stars" aria-hidden="true">
        {STARS.map((s, i) => (
          <span
            key={i}
            className="star"
            style={{
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: s.size,
              height: s.size,
              animationDelay: `${s.delay}s`,
            }}
          />
        ))}
      </div>
      <div className="grid-overlay" aria-hidden="true" />

      {/* the 3D plane */}
      <Plane3D />

      {/* content */}
      <div className="relative z-10 flex min-h-screen flex-col px-6 py-6 sm:px-10 lg:px-16 lg:py-8" style={{ minHeight: "100svh" }}>
        <header className="flex items-center justify-between">
          <a href="/" className="flex items-center gap-3" aria-label="Fly2Code home">
            <LogoMark className="h-9 w-9" />
            <span className="text-xl font-bold tracking-tight">
              Fly2<span className="gradient-text">Code</span>
            </span>
          </a>
          <ThemeToggle theme={theme} onToggle={() => setTheme(theme === "night" ? "day" : "night")} />
        </header>

        <main className="flex flex-1 items-end pb-6 pt-10 lg:items-center lg:pb-0">
          <div className="w-full max-w-xl">
            <div
              className="glass font-tech rise inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[11px] uppercase tracking-[0.2em]"
            >
              <span className="pulse-dot" />
              Pre-flight checks in progress
            </div>

            <h1 className="rise mt-5 text-5xl font-bold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl" style={{ animationDelay: "0.15s" }}>
              Something <span className="gradient-text">big</span> is coming soon.
            </h1>

            <p className="fg-muted rise mt-5 max-w-md text-base leading-relaxed sm:text-lg" style={{ animationDelay: "0.3s" }}>
              Fly2Code is a new software company turning bold ideas into shipped
              products. Clearance for takeoff is almost here.
            </p>

            <div className="mt-8">
              <BoardingPass />
            </div>
          </div>
        </main>

        <footer className="font-tech fg-muted flex items-center justify-between text-[11px] uppercase tracking-[0.2em]">
          <span>fly2code.com</span>
          <span>© {new Date().getFullYear()} Fly2Code</span>
        </footer>
      </div>
    </div>
  );
}