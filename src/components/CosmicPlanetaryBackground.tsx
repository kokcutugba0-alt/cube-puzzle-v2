import React from "react";
import cosmicSpaceBg from "../assets/images/cosmic_space_stars_clean_1795178490346.jpg";

interface CosmicPlanetaryBackgroundProps {
  opacityClass?: string;
  style?: React.CSSProperties;
  className?: string;
}

export const CosmicPlanetaryBackground: React.FC<CosmicPlanetaryBackgroundProps> = ({
  opacityClass = "opacity-100",
  style,
  className = "transition-opacity duration-[220ms] ease-out",
}) => {
  return (
    <div
      aria-hidden="true"
      className={`absolute inset-0 pointer-events-none z-0 overflow-hidden select-none ${className} ${opacityClass}`}
      style={{
        backgroundImage: `url(${cosmicSpaceBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        ...style,
      }}
    >
      <img
        src={cosmicSpaceBg}
        alt="Cosmic Planetary Background"
        loading="eager"
        decoding="sync"
        fetchPriority="high"
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover object-center absolute inset-0 select-none pointer-events-none"
      />
    </div>
  );
};

export default CosmicPlanetaryBackground;
