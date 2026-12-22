import React from "react";
import RocketExplosionOverlay, {
  RocketExplosionData,
  MeteorExplosionData,
} from "./RocketExplosionOverlay";

export type { RocketExplosionData, MeteorExplosionData };

export const MeteorExplosionOverlay: React.FC<{
  data: RocketExplosionData | null;
  onComplete?: () => void;
}> = ({ data, onComplete }) => {
  return <RocketExplosionOverlay data={data} onComplete={onComplete} />;
};

export default MeteorExplosionOverlay;
