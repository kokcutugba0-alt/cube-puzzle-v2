import React from "react";

/**
 * Gün Batımı (Ahşap Masaüstü) Teması Arka Planı
 * 1. Görseldeki orijinal sıcak bal-kestane ahşap masa dokusu, doğal kavisli damarlar ve organik budak halkaları
 */
export default function SunsetWoodBackground() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* 1. Sıcak Doğal Ahşap Baz Gradyanı */}
      <div
        className="absolute inset-0"
        style={{
          background: "radial-gradient(closest-side at 50% 32%, #be6239 0%, #ad542c 45%, #94421d 78%, #7d3314 100%)",
        }}
      />

      {/* 2. Görsel 1 ile Birebir Uyumlu Doğal Ahşap Dalga ve Damar Katmanı */}
      <svg
        className="absolute inset-0 w-full h-full opacity-30"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
        viewBox="0 0 400 800"
      >
        <defs>
          <linearGradient id="wood-dark-stroke" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#451605" stopOpacity="0.45" />
            <stop offset="50%" stopColor="#300d02" stopOpacity="0.30" />
            <stop offset="100%" stopColor="#250901" stopOpacity="0.45" />
          </linearGradient>
          <linearGradient id="wood-light-stroke" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fed7aa" stopOpacity="0.35" />
            <stop offset="50%" stopColor="#ffedd5" stopOpacity="0.20" />
            <stop offset="100%" stopColor="#fed7aa" stopOpacity="0.30" />
          </linearGradient>
        </defs>

        {/* Üst Kısım Dikey Doğal Lifler */}
        <g stroke="url(#wood-dark-stroke)" strokeWidth="1.1" fill="none">
          <path d="M 30,0 C 45,150 15,350 35,500" />
          <path d="M 75,0 C 60,180 85,380 70,520" />
          <path d="M 120,0 C 135,160 110,340 125,500" />
          <path d="M 170,0 C 155,200 180,390 165,510" />
          <path d="M 225,0 C 240,170 215,360 230,510" />
          <path d="M 275,0 C 260,190 285,370 270,520" />
          <path d="M 325,0 C 340,160 315,350 330,500" />
          <path d="M 370,0 C 355,180 380,380 365,520" />
        </g>
        <g stroke="url(#wood-light-stroke)" strokeWidth="0.8" fill="none">
          <path d="M 31.5,0 C 46.5,150 16.5,350 36.5,500" />
          <path d="M 76.5,0 C 61.5,180 86.5,380 71.5,520" />
          <path d="M 121.5,0 C 136.5,160 111.5,340 126.5,500" />
          <path d="M 171.5,0 C 156.5,200 181.5,390 166.5,510" />
          <path d="M 226.5,0 C 241.5,170 216.5,360 231.5,510" />
          <path d="M 276.5,0 C 261.5,190 286.5,370 271.5,520" />
          <path d="M 326.5,0 C 341.5,160 316.5,350 331.5,500" />
          <path d="M 371.5,0 C 356.5,180 381.5,380 366.5,520" />
        </g>

        {/* Görsel 1'in Alt Kısmındaki Geniş Doğal Ahşap Büyüme Halkaları & Kavisleri */}
        <g stroke="url(#wood-dark-stroke)" strokeWidth="1.2" fill="none">
          <path d="M -40,550 Q 200,470 440,550" />
          <path d="M -40,610 Q 200,530 440,610" />
          <path d="M -40,670 Q 200,590 440,670" />
          <path d="M -40,730 Q 200,650 440,730" />
          <path d="M -40,790 Q 200,710 440,790" />
        </g>
        <g stroke="url(#wood-light-stroke)" strokeWidth="0.9" fill="none">
          <path d="M -40,551.5 Q 200,471.5 440,551.5" />
          <path d="M -40,611.5 Q 200,531.5 440,611.5" />
          <path d="M -40,671.5 Q 200,591.5 440,671.5" />
          <path d="M -40,731.5 Q 200,651.5 440,731.5" />
          <path d="M -40,791.5 Q 200,711.5 440,791.5" />
        </g>

        {/* Sol ve Sağ Alt Ahşap Budak / Girdap Detayları (Görsel 1'deki gibi) */}
        <g stroke="rgba(50, 15, 5, 0.35)" strokeWidth="1.2" fill="none">
          <path d="M 50,680 Q 80,640 120,670 Q 145,710 110,750 Q 70,740 50,680 Z" />
          <path d="M 40,670 Q 80,620 135,660 Q 160,725 110,770 Q 55,755 40,670 Z" />
        </g>
        <g stroke="rgba(255, 230, 200, 0.22)" strokeWidth="0.8" fill="none">
          <path d="M 51,681 Q 81,641 121,671 Q 146,711 111,751 Q 71,741 51,681 Z" />
          <path d="M 41,671 Q 81,621 136,661 Q 161,726 111,771 Q 56,756 41,671 Z" />
        </g>
      </svg>

      {/* 3. Masanın Üst Sıcak Güneş Işığı Pırıltısı */}
      <div
        className="absolute inset-0 pointer-events-none opacity-25"
        style={{
          background: "radial-gradient(closest-side at 50% 18%, rgba(255, 245, 225, 0.52) 0%, transparent 100%)",
        }}
      />
    </div>
  );
}
