import { SchoolCrest } from "./SchoolCrest";

export function SplashScreen({ onFinish }: { onFinish: () => void }) {
  return (
    <div
      onClick={onFinish}
      role="button"
      tabIndex={0}
      aria-label="Skip splash screen and continue to login"
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onFinish();
      }}
      className="relative flex min-h-dvh cursor-pointer flex-col items-center justify-between overflow-hidden bg-primary px-6 py-10 text-primary-foreground select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
    >
      {/* Ambient glowing orbs */}
      <div className="pointer-events-none animate-float-slow absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-gold/20 blur-3xl" />
      <div className="pointer-events-none animate-float-slow absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-primary-foreground/10 blur-3xl" />

      {/* Top Brand */}
      <div className="relative z-10 flex flex-col items-center gap-3 pt-4 text-center animate-fade-up">
        <SchoolCrest initials="MF" size="lg" />
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-wide">MERLINFLOW</h1>
          <p className="text-xs font-semibold tracking-[0.22em] text-brand-gold">SCHOOL IMS</p>
        </div>
      </div>

      {/* Neat Animated School Building Illustration */}
      <div className="relative z-10 my-6 w-full max-w-xs animate-fade-up" style={{ animationDelay: "120ms" }}>
        <svg viewBox="0 0 320 210" className="h-auto w-full drop-shadow-xl" aria-label="Animated school campus illustration">
          {/* Drifting clouds */}
          <g className="animate-drift-cloud" opacity="0.32">
            <ellipse cx="64" cy="44" rx="24" ry="10" fill="white" />
            <ellipse cx="78" cy="40" rx="16" ry="8" fill="white" />
            <ellipse cx="256" cy="52" rx="22" ry="9" fill="white" />
            <ellipse cx="240" cy="48" rx="14" ry="7" fill="white" />
          </g>

          {/* Golden rising sun / swoosh */}
          <circle cx="242" cy="76" r="28" fill="var(--brand-gold)" opacity="0.2" className="animate-pulse" />
          <circle cx="242" cy="76" r="20" fill="var(--brand-gold)" opacity="0.95" />
          <path d="M18 178 Q160 154 302 178 L302 198 L18 198 Z" fill="var(--status-present)" opacity="0.9" />
          <rect x="24" y="182" width="272" height="10" rx="5" fill="#1b4332" opacity="0.3" />

          {/* Left & Right Campus Wings */}
          <rect x="44" y="106" width="64" height="68" rx="4" fill="#eef4ff" />
          <rect x="212" y="106" width="64" height="68" rx="4" fill="#eef4ff" />
          <polygon points="38,108 76,84 114,108" fill="var(--brand-gold)" />
          <polygon points="206,108 244,84 282,108" fill="var(--brand-gold)" />

          {/* Main Center Building */}
          <rect x="102" y="84" width="116" height="90" rx="4" fill="#ffffff" />
          <polygon points="94,86 160,48 226,86" fill="#d97706" />
          <polygon points="104,86 160,55 216,86" fill="var(--brand-gold)" />

          {/* School Signboard */}
          <rect x="128" y="92" width="64" height="14" rx="3" fill="var(--primary)" />
          <text x="160" y="102" textAnchor="middle" fill="#ffffff" fontSize="8" fontWeight="800" fontFamily="var(--font-display)">
            SCHOOL
          </text>

          {/* Animated Flag on Roof */}
          <line x1="160" y1="22" x2="160" y2="50" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M160 23 Q174 20 184 26 Q174 32 160 33 Z" fill="#ef4444" className="animate-wave-flag" />

          {/* Glowing Windows */}
          <g fill="#60a5fa">
            <rect x="56" y="118" width="14" height="16" rx="2" />
            <rect x="80" y="118" width="14" height="16" rx="2" />
            <rect x="56" y="144" width="14" height="16" rx="2" />
            <rect x="80" y="144" width="14" height="16" rx="2" />
            <rect x="226" y="118" width="14" height="16" rx="2" />
            <rect x="250" y="118" width="14" height="16" rx="2" />
            <rect x="226" y="144" width="14" height="16" rx="2" />
            <rect x="250" y="144" width="14" height="16" rx="2" />
            <rect x="116" y="114" width="16" height="18" rx="2" />
            <rect x="188" y="114" width="16" height="18" rx="2" />
          </g>

          {/* Grand Entrance Arch */}
          <path d="M144 174 L144 136 Q160 124 176 136 L176 174 Z" fill="var(--primary)" />
          <rect x="136" y="172" width="48" height="6" rx="2" fill="#cbd5e1" />

          {/* Campus Trees */}
          <rect x="27" y="156" width="5" height="18" fill="#78350f" />
          <circle cx="30" cy="148" r="12" fill="#22c55e" />
          <rect x="288" y="156" width="5" height="18" fill="#78350f" />
          <circle cx="290" cy="148" r="12" fill="#22c55e" />

          {/* Animated School Bus gliding along campus road */}
          <g className="animate-drive-bus">
            <rect x="136" y="176" width="44" height="15" rx="3" fill="var(--brand-gold)" />
            <rect x="140" y="179" width="8" height="5" rx="1" fill="#e0f2fe" />
            <rect x="151" y="179" width="8" height="5" rx="1" fill="#e0f2fe" />
            <rect x="162" y="179" width="12" height="5" rx="1" fill="#e0f2fe" />
            <circle cx="146" cy="192" r="3.5" fill="#0f172a" />
            <circle cx="170" cy="192" r="3.5" fill="#0f172a" />
          </g>
        </svg>
        <p className="mt-2 text-center text-xs font-medium text-primary-foreground/80">
          A Complete Digital School Management Platform
        </p>
      </div>

      {/* Bottom Powered By */}
      <div className="relative z-10 flex flex-col items-center gap-3 pb-2 text-center animate-fade-up" style={{ animationDelay: "220ms" }}>
        <div className="h-1.5 w-36 overflow-hidden rounded-full bg-primary-foreground/20">
          <div className="h-full w-full rounded-full bg-brand-gold animate-progress-fill" />
        </div>
        <p className="text-xs font-medium tracking-wide text-primary-foreground/85">
          Powered by <span className="font-display font-bold text-brand-gold">Merlinflow Technologies Pvt Ltd</span>
        </p>
      </div>
    </div>
  );
}