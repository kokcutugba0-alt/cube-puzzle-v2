import React from "react";

/**
 * Gece Mavisi (Twilight Blue): Kullanıcının paylaştığı görseldeki gibi
 * klasik derin çivit/lacivert-mor tonlu gece mavisi arka plan tasarımı
 */
export default function TwilightBlueBackground() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* 1. Görseldeki doygun gece mavisi / çivit-indigo dikey degrade taban */}
      <div
        className="absolute inset-0"
        style={{
          background: "linear-gradient(180deg, #554ea3 0%, #524b9e 30%, #50499a 62%, #4c4392 84%, #4a3f8b 100%)",
        }}
      />

      {/* 2. Tahtanın arkasını yumuşakça aydınlatan merkez ambiyans aurası */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(closest-side at 50% 42%, rgba(114, 108, 206, 0.20) 0%, rgba(80, 73, 154, 0) 100%)",
        }}
      />
    </div>
  );
}
