import React from "react";

interface RocketShuttleProps {
  className?: string;
  showThrusters?: boolean;
}

export const RocketShuttle: React.FC<RocketShuttleProps> = ({
  className = "w-full h-full",
  showThrusters = true,
}) => {
  return (
    <div className={`relative flex items-center justify-center select-none pointer-events-none ${className}`}>
      <svg
        viewBox="-130 0 380 130"
        className="w-full h-full overflow-visible drop-shadow-[0_4px_12px_rgba(0,0,0,0.85)]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Intense Thruster Core & Flame Gradients */}
          <linearGradient id="mainJetFlame" x1="100%" y1="50%" x2="0%" y2="50%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="15%" stopColor="#67e8f9" />
            <stop offset="35%" stopColor="#fef08a" />
            <stop offset="65%" stopColor="#f97316" />
            <stop offset="90%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#b91c1c" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="srbFlameGradient" x1="100%" y1="50%" x2="0%" y2="50%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="25%" stopColor="#fde047" />
            <stop offset="55%" stopColor="#f97316" />
            <stop offset="85%" stopColor="#dc2626" />
            <stop offset="100%" stopColor="#7f1d1d" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="plasmaCore" x1="100%" y1="50%" x2="0%" y2="50%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="40%" stopColor="#e0f2fe" />
            <stop offset="75%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
          </linearGradient>

          <radialGradient id="fireAura" cx="40%" cy="50%" r="60%">
            <stop offset="0%" stopColor="#ffedd5" stopOpacity="0.8" />
            <stop offset="30%" stopColor="#fb923c" stopOpacity="0.5" />
            <stop offset="70%" stopColor="#ea580c" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#c2410c" stopOpacity="0" />
          </radialGradient>

          {/* Spark Needle Gradients (Akkor Beyaz Çekirdek, Sarı, Alev Turuncusu ve Yakut Kırmızı) */}
          <linearGradient id="sparkNeedleGrad" x1="100%" y1="50%" x2="0%" y2="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="25%" stopColor="#ffee00" stopOpacity="1" />
            <stop offset="65%" stopColor="#f97316" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="sparkYellowGrad" x1="100%" y1="50%" x2="0%" y2="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="35%" stopColor="#fde047" stopOpacity="1" />
            <stop offset="80%" stopColor="#fb923c" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#ea580c" stopOpacity="0" />
          </linearGradient>

          {/* Shading Gradients */}
          <linearGradient id="boosterShade" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#f1f5f9" />
            <stop offset="45%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#cbd5e1" />
          </linearGradient>

          <linearGradient id="fuselageShade" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="85%" stopColor="#f8fafc" />
            <stop offset="100%" stopColor="#e2e8f0" />
          </linearGradient>

          <linearGradient id="navyTankShade" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0d1b2a" />
            <stop offset="50%" stopColor="#172b4d" />
            <stop offset="100%" stopColor="#1e3a68" />
          </linearGradient>

          {/* Shock Diamond Gradient */}
          <linearGradient id="shockDiamond" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#a5f3fc" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.2" />
          </linearGradient>
        </defs>

        {/* Shuttle Body & Flames - Scaled across width so the airplane is slightly thicker */}
        <g transform="translate(0, 64) scale(1, 1.22) translate(0, -64)">
          {/* ============================================================ */}
          {/* 1. THRUSTER FLAMES & FIRE (Arka Motorlardan Çıkan Güçlü Ateş) */}
          {/* ============================================================ */}
        {showThrusters && (
          <g id="rocket-fire-plumes">
            {/* Ambient Fire Glow Aura behind all engines */}
            <ellipse
              cx="-20"
              cy="64"
              rx="95"
              ry="50"
              fill="url(#fireAura)"
              className="animate-pulse opacity-90"
            />

            {/* --- TOP SRB BOOSTER FLAME (Nozzle at x=18, y=37.5) --- */}
            <g className="animate-rocket-flame-top">
              {/* Outer Roaring Orange-Red Flame Tongue */}
              <path
                d="M 18 29 Q -30 20 -85 35 Q -30 52 18 45 Z"
                fill="url(#srbFlameGradient)"
                opacity="0.95"
              />
              {/* Inner Bright Yellow Flame Tongue */}
              <path
                d="M 18 32 Q -15 25 -60 37 Q -15 47 18 42 Z"
                fill="url(#srbFlameGradient)"
                opacity="1"
              />
              {/* White Hot Core Cone */}
              <path
                d="M 18 34 Q 0 32 -30 37 Q 0 42 18 40 Z"
                fill="#ffffff"
                opacity="0.95"
              />
            </g>

            {/* --- BOTTOM SRB BOOSTER FLAME (Nozzle at x=18, y=90.5) --- */}
            <g className="animate-rocket-flame-bottom">
              {/* Outer Roaring Orange-Red Flame Tongue */}
              <path
                d="M 18 82 Q -30 73 -85 88 Q -30 105 18 98 Z"
                fill="url(#srbFlameGradient)"
                opacity="0.95"
              />
              {/* Inner Bright Yellow Flame Tongue */}
              <path
                d="M 18 85 Q -15 78 -60 90 Q -15 100 18 95 Z"
                fill="url(#srbFlameGradient)"
                opacity="1"
              />
              {/* White Hot Core Cone */}
              <path
                d="M 18 87 Q 0 85 -30 90 Q 0 95 18 93 Z"
                fill="#ffffff"
                opacity="0.95"
              />
            </g>

            {/* --- CENTRAL SSME SHUTTLE MAIN ENGINE JET (3 Engines at y=56.5, y=64, y=71.5) --- */}
            <g className="animate-rocket-flame-main">
              {/* Giant Outer Supersonic Fire Trail */}
              <path
                d="M 30 46 Q -40 38 -125 64 Q -40 90 30 82 Z"
                fill="url(#mainJetFlame)"
                opacity="0.95"
              />
              {/* Mid Fiery Orange-Yellow Plume */}
              <path
                d="M 30 50 Q -25 44 -95 64 Q -25 84 30 78 Z"
                fill="url(#mainJetFlame)"
                opacity="1"
              />
              {/* Inner Superheated Plasma Core Jet */}
              <path
                d="M 30 54 Q 0 50 -60 64 Q 0 78 30 74 Z"
                fill="url(#plasmaCore)"
                opacity="1"
              />
              {/* Brilliant White-Hot Jet Center */}
              <path
                d="M 30 58 Q 10 56 -35 64 Q 10 72 30 70 Z"
                fill="#ffffff"
                opacity="1"
              />

              {/* Supersonic Shock Diamonds (Mach Diamonds) */}
              <polygon points="12,64 6,61 0,64 6,67" fill="url(#shockDiamond)" />
              <polygon points="-10,64 -18,60 -26,64 -18,68" fill="url(#shockDiamond)" />
              <polygon points="-38,64 -47,60 -56,64 -47,68" fill="url(#shockDiamond)" />
            </g>
          </g>
        )}

        {/* ============================================================ */}
        {/* 2. NOZZLES FOR SOLID ROCKET BOOSTERS (LEFT REAR)             */}
        {/* ============================================================ */}
        {/* Top SRB Nozzle */}
        <path
          d="M 28 32 L 18 30 L 18 45 L 28 43 Z"
          fill="#27272a"
          stroke="#09090b"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <ellipse cx="18" cy="37.5" rx="2" ry="7" fill="#18181b" stroke="#09090b" strokeWidth="1.5" />

        {/* Bottom SRB Nozzle */}
        <path
          d="M 28 85 L 18 83 L 18 98 L 28 96 Z"
          fill="#27272a"
          stroke="#09090b"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <ellipse cx="18" cy="90.5" rx="2" ry="7" fill="#18181b" stroke="#09090b" strokeWidth="1.5" />

        {/* ============================================================ */}
        {/* 3. SOLID ROCKET BOOSTERS (SRBs) - TOP & BOTTOM WHITE CYLINDERS */}
        {/* ============================================================ */}
        {/* Top Booster Main Body */}
        <g id="top-booster">
          {/* Base skirt */}
          <path
            d="M 28 31 L 38 31 L 38 44 L 28 44 Z"
            fill="url(#boosterShade)"
            stroke="#09090b"
            strokeWidth="2"
          />
          {/* Navy band 1 */}
          <rect x="38" y="30.5" width="8" height="14" fill="#172b4d" stroke="#09090b" strokeWidth="1.5" />
          {/* Main cylindrical segment */}
          <rect x="46" y="30.5" width="105" height="14" fill="url(#boosterShade)" stroke="#09090b" strokeWidth="2" />
          {/* Navy band 2 */}
          <rect x="151" y="30.5" width="8" height="14" fill="#172b4d" stroke="#09090b" strokeWidth="1.5" />
          {/* Segment before nose cone */}
          <rect x="159" y="30.5" width="8" height="14" fill="url(#boosterShade)" stroke="#09090b" strokeWidth="1.5" />
          {/* Nose cone */}
          <path
            d="M 167 30.5 C 175 31, 185 34, 192 37.5 C 185 41, 175 44, 167 44.5 Z"
            fill="url(#boosterShade)"
            stroke="#09090b"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Dark tip */}
          <path d="M 186 35 C 189 36, 191 37, 192 37.5 C 191 38, 189 39, 186 40 Z" fill="#172b4d" />
        </g>

        {/* Bottom Booster Main Body */}
        <g id="bottom-booster">
          {/* Base skirt */}
          <path
            d="M 28 84 L 38 84 L 38 97 L 28 97 Z"
            fill="url(#boosterShade)"
            stroke="#09090b"
            strokeWidth="2"
          />
          {/* Navy band 1 */}
          <rect x="38" y="83.5" width="8" height="14" fill="#172b4d" stroke="#09090b" strokeWidth="1.5" />
          {/* Main cylindrical segment */}
          <rect x="46" y="83.5" width="105" height="14" fill="url(#boosterShade)" stroke="#09090b" strokeWidth="2" />
          {/* Navy band 2 */}
          <rect x="151" y="83.5" width="8" height="14" fill="#172b4d" stroke="#09090b" strokeWidth="1.5" />
          {/* Segment before nose cone */}
          <rect x="159" y="83.5" width="8" height="14" fill="url(#boosterShade)" stroke="#09090b" strokeWidth="1.5" />
          {/* Nose cone */}
          <path
            d="M 167 83.5 C 175 84, 185 87, 192 90.5 C 185 94, 175 97, 167 97.5 Z"
            fill="url(#boosterShade)"
            stroke="#09090b"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Dark tip */}
          <path d="M 186 88 C 189 89, 191 90, 192 90.5 C 191 91, 189 92, 186 93 Z" fill="#172b4d" />
        </g>

        {/* ============================================================ */}
        {/* 4. CENTRAL MOUNT / EXTERNAL TANK STRUCTURE (DARK NAVY)       */}
        {/* ============================================================ */}
        {/* Dark Navy structure between boosters, protruding at front */}
        <path
          d="M 120 44 L 178 44 C 196 44, 218 52, 238 64 C 218 76, 196 84, 178 84 L 120 84 Z"
          fill="url(#navyTankShade)"
          stroke="#09090b"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* ============================================================ */}
        {/* 5. SHUTTLE MAIN ENGINE NOZZLES (SSMEs)                       */}
        {/* ============================================================ */}
        <g id="ssme-nozzles">
          {/* Top engine */}
          <path
            d="M 40 53 L 31 51 L 31 62 L 40 60 Z"
            fill="#27272a"
            stroke="#09090b"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <ellipse cx="31" cy="56.5" rx="1.8" ry="5.5" fill="#18181b" stroke="#09090b" strokeWidth="1.5" />

          {/* Bottom engine */}
          <path
            d="M 40 68 L 31 66 L 31 77 L 40 75 Z"
            fill="#27272a"
            stroke="#09090b"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <ellipse cx="31" cy="71.5" rx="1.8" ry="5.5" fill="#18181b" stroke="#09090b" strokeWidth="1.5" />

          {/* Center engine */}
          <path
            d="M 38 60 L 29 58 L 29 70 L 38 68 Z"
            fill="#3f3f46"
            stroke="#09090b"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <ellipse cx="29" cy="64" rx="1.8" ry="6" fill="#18181b" stroke="#09090b" strokeWidth="1.5" />
        </g>

        {/* ============================================================ */}
        {/* 6. ORBITER WINGS (DARK NAVY DELTA WINGS WITH WHITE OVERLAY)  */}
        {/* ============================================================ */}
        {/* Dark Navy outer delta wings */}
        <path
          d="M 49 16 L 62 16 L 155 64 L 62 112 L 49 112 L 53 64 Z"
          fill="#172b4d"
          stroke="#09090b"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* White inner delta wing tops */}
        <path
          d="M 52 23 L 64 23 L 148 64 L 64 105 L 52 105 L 56 64 Z"
          fill="url(#fuselageShade)"
          stroke="#09090b"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />

        {/* Wing Details: NASA meatball logo on top wing */}
        <g transform="translate(68, 38)">
          <circle cx="0" cy="0" r="7.5" fill="#1d4ed8" stroke="#09090b" strokeWidth="1" />
          <path d="M -6 1 Q 0 -4 6 -2" stroke="#ef4444" strokeWidth="1.5" strokeLinecap="round" fill="none" />
          <path d="M -5 3 L 5 -3" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" />
          <circle cx="-2" cy="-2" r="0.7" fill="#ffffff" />
          <circle cx="2" cy="2" r="0.7" fill="#ffffff" />
        </g>

        {/* Wing Details: NASA lettering on bottom wing */}
        <text
          x="67"
          y="95"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontWeight="900"
          fontSize="11"
          fill="#09090b"
          letterSpacing="0.8"
          textAnchor="middle"
          dominantBaseline="middle"
          transform="rotate(0 67 95)"
        >
          NASA
        </text>

        {/* ============================================================ */}
        {/* 7. ORBITER FUSELAGE (CENTRAL WHITE SHUTTLE BODY)             */}
        {/* ============================================================ */}
        <path
          d="M 46 51 
             L 138 51 
             C 152 51, 166 55, 175 64 
             C 166 73, 152 77, 138 77 
             L 46 77 
             Z"
          fill="url(#fuselageShade)"
          stroke="#09090b"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Orbiter Payload Bay Doors Seam line */}
        <line x1="50" y1="64" x2="135" y2="64" stroke="#cbd5e1" strokeWidth="1.2" />

        {/* Orbiter Cockpit Windows */}
        {/* Windshield - Black wrap-around cockpit */}
        <path
          d="M 146 56.5 
             C 151 57, 155 60, 156 64 
             C 155 68, 151 71, 146 71.5 
             L 144 70 
             C 148 67, 149 65, 149 64 
             C 149 63, 148 61, 144 58 Z"
          fill="#09090b"
          stroke="#09090b"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        {/* Cockpit glass gloss reflection */}
        <path
          d="M 147 58 C 150 60, 151 62, 152 64 C 151 66, 150 68, 147 70"
          stroke="#38bdf8"
          strokeWidth="1.2"
          strokeLinecap="round"
          fill="none"
        />

        {/* Cockpit top view windows */}
        <ellipse cx="143" cy="60" rx="1.5" ry="1.2" fill="#09090b" />
        <ellipse cx="143" cy="68" rx="1.5" ry="1.2" fill="#09090b" />

        {/* Dark Nose Cap at the front tip of the orbiter */}
        <path
          d="M 168 60 
             C 172 61.5, 174 63, 175 64 
             C 174 65, 172 66.5, 168 68 
             Z"
          fill="#172b4d"
          stroke="#09090b"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        </g>
      </svg>
    </div>
  );
};

export default RocketShuttle;
