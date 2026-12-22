import React from "react";

interface MiniCubeProps {
  center: string;
  top: string;
  left: string;
  right: string;
  bottom: string;
  className?: string;
}

const Mini3DBevelCube: React.FC<MiniCubeProps> = ({
  center,
  top,
  left,
  right,
  bottom,
  className = "",
}) => (
  <div
    className={`relative rounded-[4px] overflow-hidden shadow-[0_4px_10px_rgba(0,0,0,0.5)] ${className}`}
    style={{ backgroundColor: center }}
  >
    <div
      className="absolute inset-0 pointer-events-none"
      style={{
        borderTop: `3.5px solid ${top}`,
        borderLeft: `3px solid ${left}`,
        borderRight: `3px solid ${right}`,
        borderBottom: `3.5px solid ${bottom}`,
      }}
    />
    <div
      className="absolute inset-x-[3px] top-[3px] h-[25%] pointer-events-none opacity-45"
      style={{
        background: "linear-gradient(180deg, rgba(255,255,255,0.65) 0%, transparent 100%)",
      }}
    />
  </div>
);

export const CosmicCubeHeroWordmark: React.FC = () => {
  return (
    <div className="relative w-full max-w-[360px] sm:max-w-[395px] mx-auto select-none pointer-events-none">
      {/* Subtle Cosmic Glow Behind Title */}
      <div
        className="absolute inset-x-6 inset-y-2 rounded-full blur-xl opacity-55 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at 32% 50%, rgba(56, 189, 248, 0.45), transparent 55%), radial-gradient(ellipse at 70% 50%, rgba(245, 158, 11, 0.42), transparent 55%)",
        }}
      />

      {/* Left Mini 3D Beveled Cube Cluster (Matches BlockTile 3D style) */}
      <div className="absolute -left-0.5 sm:left-0 top-1/2 -translate-y-1/2 flex flex-col items-end gap-0.5 rotate-[-10deg]">
        <Mini3DBevelCube
          center="#2f6af5"
          top="#93c5fd"
          left="#60a5fa"
          right="#1d4ed8"
          bottom="#1e3a8a"
          className="w-4 h-4 sm:w-4.5 sm:h-4.5 translate-x-1"
        />
        <div className="flex gap-0.5">
          <Mini3DBevelCube
            center="#15beff"
            top="#cffafe"
            left="#67e8f9"
            right="#0891b2"
            bottom="#0e7490"
            className="w-4 h-4 sm:w-4.5 sm:h-4.5"
          />
          <Mini3DBevelCube
            center="#7e22ce"
            top="#e9d5ff"
            left="#a855f7"
            right="#6b21a8"
            bottom="#4c1d95"
            className="w-4 h-4 sm:w-4.5 sm:h-4.5"
          />
        </div>
      </div>

      {/* Right Mini 3D Beveled Cube Cluster */}
      <div className="absolute -right-0.5 sm:right-0 top-1/2 -translate-y-1/2 flex flex-col items-start gap-0.5 rotate-[10deg]">
        <div className="flex gap-0.5">
          <Mini3DBevelCube
            center="#f59e0b"
            top="#fef08a"
            left="#fcd34d"
            right="#d97706"
            bottom="#92400e"
            className="w-4 h-4 sm:w-4.5 sm:h-4.5"
          />
          <Mini3DBevelCube
            center="#22c55e"
            top="#bbf7d0"
            left="#4ade80"
            right="#16a34a"
            bottom="#14532d"
            className="w-4 h-4 sm:w-4.5 sm:h-4.5"
          />
        </div>
        <Mini3DBevelCube
          center="#ef4444"
          top="#fecaca"
          left="#f87171"
          right="#dc2626"
          bottom="#7f1d1d"
          className="w-4 h-4 sm:w-4.5 sm:h-4.5 translate-x-1"
        />
      </div>

      {/* Crisp 3D Extruded Glossy Wordmark */}
      <svg
        viewBox="0 0 430 88"
        className="relative z-10 w-full h-auto overflow-visible drop-shadow-[0_6px_16px_rgba(4,6,28,0.85)]"
        aria-label="CUBE PUZZLE"
      >
        <defs>
          <linearGradient id="cosmicCubeLetterFill" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="52%" stopColor="#e0f2fe" />
            <stop offset="100%" stopColor="#7dd3fc" />
          </linearGradient>

          <linearGradient id="cosmicPuzzleLetterFill" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fef9c3" />
            <stop offset="48%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#ea580c" />
          </linearGradient>

          <linearGradient id="cosmicWordmarkBevel" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1e295e" />
            <stop offset="100%" stopColor="#090c26" />
          </linearGradient>
        </defs>

        <g
          fontFamily="'Fredoka', 'Space Grotesk', system-ui, sans-serif"
          fontWeight="800"
          fontSize="50"
          letterSpacing="1.5"
          textAnchor="middle"
        >
          {/* Deep 3D Extrusion Base Shadow */}
          <text
            x="215"
            y="64"
            fill="#07091f"
            stroke="#07091f"
            strokeWidth="12"
            strokeLinejoin="round"
            strokeLinecap="round"
          >
            CUBE PUZZLE
          </text>

          {/* Crisp Dark Cosmic Rim */}
          <text
            x="215"
            y="59.5"
            fill="url(#cosmicWordmarkBevel)"
            stroke="#0f1742"
            strokeWidth="8.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          >
            CUBE PUZZLE
          </text>

          {/* Glossy Top Face Letters */}
          <text
            x="215"
            y="58.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          >
            <tspan fill="url(#cosmicCubeLetterFill)" stroke="#ffffff" strokeWidth="0.6">
              CUBE
            </tspan>
            <tspan> </tspan>
            <tspan fill="url(#cosmicPuzzleLetterFill)" stroke="#fef08a" strokeWidth="0.6">
              PUZZLE
            </tspan>
          </text>
        </g>
      </svg>
    </div>
  );
};
