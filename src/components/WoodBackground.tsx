import React from "react";

/**
 * 2. Görseldeki Gün Batımı / Doğal Ahşap Dokulu (Warm Wood Timber) Arka Plan Tasarımı
 * Sıcak sedir/kiraz ağacı rengi, dikey ahşap damarları, doğal lif hatları ve organik budak dokusu.
 */
export default function WoodBackground() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* 2. Görselle birebir eşleşen sıcak sedir ağacı baz rengi ve radyal ışık */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 25%, #c56a47 0%, #b85f3c 45%, #a24b2b 100%)",
        }}
      />

      {/* Dikey Ahşap Kalas ve Doğal Lif Çizgileri (SVG Vector) */}
      <svg
        className="absolute inset-0 w-full h-full"
        preserveAspectRatio="none"
        viewBox="0 0 400 800"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Dikey Kalas Birleşim Çizgileri (Subtle Wood Plank Seams) */}
        <line x1="80" y1="0" x2="80" y2="800" stroke="#682a12" strokeWidth="1.2" opacity="0.35" />
        <line x1="81" y1="0" x2="81" y2="800" stroke="#f6a079" strokeWidth="0.8" opacity="0.25" />

        <line x1="160" y1="0" x2="160" y2="800" stroke="#682a12" strokeWidth="1.2" opacity="0.35" />
        <line x1="161" y1="0" x2="161" y2="800" stroke="#f6a079" strokeWidth="0.8" opacity="0.25" />

        <line x1="240" y1="0" x2="240" y2="800" stroke="#682a12" strokeWidth="1.2" opacity="0.35" />
        <line x1="241" y1="0" x2="241" y2="800" stroke="#f6a079" strokeWidth="0.8" opacity="0.25" />

        <line x1="320" y1="0" x2="320" y2="800" stroke="#682a12" strokeWidth="1.2" opacity="0.35" />
        <line x1="321" y1="0" x2="321" y2="800" stroke="#f6a079" strokeWidth="0.8" opacity="0.25" />

        {/* Dikey Doğal Ahşap Damar Hatları (Vertical Organic Wood Grain Fibers) */}
        {/* 1. Kalas Damarları */}
        <path d="M 22 0 Q 32 180 20 400 T 26 800" fill="none" stroke="#63250d" strokeWidth="1.1" opacity="0.3" />
        <path d="M 45 0 Q 38 240 52 480 T 42 800" fill="none" stroke="#ffd2b8" strokeWidth="0.8" opacity="0.22" />
        <path d="M 68 0 Q 60 210 72 450 T 64 800" fill="none" stroke="#5a200a" strokeWidth="0.9" opacity="0.25" />

        {/* 2. Kalas Damarları */}
        <path d="M 102 0 Q 116 200 98 420 T 108 800" fill="none" stroke="#63250d" strokeWidth="1.1" opacity="0.3" />
        <path d="M 132 0 Q 120 250 138 490 T 128 800" fill="none" stroke="#ffd2b8" strokeWidth="0.8" opacity="0.25" />

        {/* 3. Kalas (Orta Alan) & Doğal Budak Kıvrımı (Wood Knot) */}
        <path d="M 188 0 Q 206 180 182 390 T 194 800" fill="none" stroke="#63250d" strokeWidth="1.1" opacity="0.3" />
        <path d="M 218 0 Q 198 270 224 530 T 212 800" fill="none" stroke="#ffd2b8" strokeWidth="0.9" opacity="0.22" />
        <ellipse cx="200" cy="270" rx="12" ry="22" fill="none" stroke="#5d220b" strokeWidth="1" opacity="0.35" />
        <ellipse cx="200" cy="270" rx="6" ry="12" fill="none" stroke="#481604" strokeWidth="1.2" opacity="0.4" />

        {/* 4. Kalas Damarları */}
        <path d="M 265 0 Q 252 230 270 460 T 260 800" fill="none" stroke="#63250d" strokeWidth="1.1" opacity="0.3" />
        <path d="M 292 0 Q 306 250 286 510 T 298 800" fill="none" stroke="#ffd2b8" strokeWidth="0.8" opacity="0.24" />

        {/* 5. Kalas Damarları */}
        <path d="M 345 0 Q 358 190 342 410 T 352 800" fill="none" stroke="#63250d" strokeWidth="1.1" opacity="0.3" />
        <path d="M 375 0 Q 365 260 382 500 T 370 800" fill="none" stroke="#ffd2b8" strokeWidth="0.8" opacity="0.22" />
      </svg>

      {/* Doğal ortam aydınlatması ve sıcak ahşap derinliği */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 50% 18%, rgba(255, 230, 200, 0.18) 0%, transparent 60%), linear-gradient(to bottom, rgba(0,0,0,0.02) 0%, transparent 30%, rgba(55, 18, 5, 0.28) 100%)",
        }}
      />
    </div>
  );
}
