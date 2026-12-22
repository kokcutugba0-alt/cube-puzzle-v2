import React, { useEffect, useRef, useState } from "react";
import RocketShuttle from "./RocketShuttle";
import MeteorRock from "./MeteorRock";
import { audio } from "../utils/audio";

export interface RocketExplosionData {
  id: string;
  seq?: number;
  rows: number[];
  cols: number[];
  color?: string;
  variant?: "rocket" | "meteor";
}

// Geriye dönük uyumluluk için alias
export type MeteorExplosionData = RocketExplosionData;

interface RocketExplosionOverlayProps {
  data: RocketExplosionData | null;
  onComplete?: () => void;
}

interface ActiveVehicle {
  id: string;
  type: "row" | "col";
  index: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  birthTime: number;
  lifetime: number;
  length: number;
  width: number;
  color: string;
  isNeedle: boolean;
  angle: number;
}

export const RocketExplosionOverlay: React.FC<RocketExplosionOverlayProps> = ({
  data,
  onComplete,
}) => {
  const [vehicles, setVehicles] = useState<ActiveVehicle[]>([]);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const activeIdRef = useRef<string | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const timersRef = useRef<NodeJS.Timeout[]>([]);

  const clearAllTimers = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  };

  const isMeteor = data?.variant === "meteor";

  useEffect(() => {
    if (!data || (data.rows.length === 0 && data.cols.length === 0)) {
      audio.stopFlightSound();
      clearAllTimers();
      activeIdRef.current = null;
      setVehicles([]);
      return;
    }

    if (activeIdRef.current === data.id) {
      return;
    }
    activeIdRef.current = data.id;
    clearAllTimers();

    const newVehicles: ActiveVehicle[] = [
      ...data.rows.map((r) => ({
        id: `fly-row-${data.id}-${r}`,
        type: "row" as const,
        index: r,
      })),
      ...data.cols.map((c) => ({
        id: `fly-col-${data.id}-${c}`,
        type: "col" as const,
        index: c,
      })),
    ];

    setVehicles(newVehicles);

    // Ses efekti: Meteor ise derin sonik patlama, Roket ise itki roket sesi
    try {
      if (data.variant === "meteor") {
        audio.playMeteorFlight();
      } else {
        audio.playRocketFlight();
      }
    } catch {
      // ignore
    }

    // 350ms'de roket/meteor tahtayı geçer geçmez sesi anında kes
    const stopSoundTimer = setTimeout(() => {
      audio.stopFlightSound();
    }, 350);
    timersRef.current.push(stopSoundTimer);

    // 360ms uçuş bittiğinde state'i temizle ve bitir
    const completeTimer = setTimeout(() => {
      audio.stopFlightSound();
      setVehicles([]);
      if (onCompleteRef.current) onCompleteRef.current();
    }, 360);
    timersRef.current.push(completeTimer);

    return () => {
      clearAllTimers();
      audio.stopFlightSound();
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext("2d");
        if (ctx) {
          ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        }
      }
    };
  }, [data?.id]);

  // Kıvılcım & Alev Tuvali
  useEffect(() => {
    if (vehicles.length === 0) {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext("2d");
        if (ctx) {
          ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        }
      }
      return;
    }

    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = container.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const displayWidth = rect.width;
    const displayHeight = rect.height;

    canvas.width = displayWidth * dpr;
    canvas.height = displayHeight * dpr;
    ctx.scale(dpr, dpr);

    const startTime = performance.now();
    const SWEEP_MS = 400;
    let sparks: Spark[] = [];

    // Kıvılcımlar patlayan bloğun rengine sadık kalsın (örneğin kırmızıyla patlayınca sarı yerine kırmızı alev ve kıvılcım)
    const baseColor = data?.color || "#ff8500";
    const sparkColors = [
      "#ffffff",
      baseColor,
      baseColor,
      "#ffffff",
    ];

    const render = (now: number) => {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, displayWidth, displayHeight);

      // Uçuş sona yaklaştığında (340ms) yeni üretim derhal durur, sonda kıvılcım kalmaz
      const isSpawnActive = elapsed <= 340;

      vehicles.forEach((veh) => {
        let exhaustX = 0;
        let exhaustY = 0;
        let isOnScreen = false;

        const el = document.getElementById(veh.id);
        if (el && container) {
          const mRect = el.getBoundingClientRect();
          const cRect = container.getBoundingClientRect();
          const cx = mRect.left + mRect.width * 0.5 - cRect.left;
          const cy = mRect.top + mRect.height * 0.5 - cRect.top;

          if (veh.type === "row") {
            exhaustX = cx - mRect.width * (isMeteor ? 0.75 : 0.85);
            exhaustY = cy;
            isOnScreen = cx > -20 && cx < displayWidth * 0.94;
          } else {
            exhaustX = cx;
            exhaustY = cy - mRect.height * (isMeteor ? 0.75 : 0.85);
            isOnScreen = cy > -20 && cy < displayHeight * 0.94;
          }
        } else {
          const u = Math.min(1, Math.max(0, elapsed / SWEEP_MS));
          if (veh.type === "row") {
            const cellW = displayWidth / 8;
            const rx = (-2.2 + 11.8 * u) * cellW;
            exhaustX = rx - cellW * 0.8;
            exhaustY = (veh.index + 0.5) * (displayHeight / 8);
            isOnScreen = rx > -20 && rx < displayWidth * 0.94;
          } else {
            const cellH = displayHeight / 8;
            const ry = (-2.2 + 11.8 * u) * cellH;
            exhaustX = (veh.index + 0.5) * (displayWidth / 8);
            exhaustY = ry - cellH * 0.8;
            isOnScreen = ry > -20 && ry < displayHeight * 0.94;
          }
        }

        if (isSpawnActive && isOnScreen) {
          // Alev kuyruk şeridi (meteorda dengeli ve zengin)
          ctx.save();
          const plumeLen = Math.min(
            displayWidth * (isMeteor ? 0.22 : 0.26),
            (displayWidth / 8) * (isMeteor ? 1.5 : 1.8)
          );
          const halfTail = isMeteor ? 2.9 : 3.5;
          if (veh.type === "row") {
            const grad = ctx.createLinearGradient(exhaustX, exhaustY, exhaustX - plumeLen, exhaustY);
            grad.addColorStop(0, isMeteor ? "rgba(255, 255, 255, 0.85)" : "rgba(255, 255, 255, 0.95)");
            grad.addColorStop(0.35, `${baseColor}${isMeteor ? "bb" : "dd"}`);
            grad.addColorStop(0.7, `${baseColor}${isMeteor ? "4d" : "66"}`);
            grad.addColorStop(1, `${baseColor}00`);

            ctx.beginPath();
            ctx.moveTo(exhaustX + 5, exhaustY);
            ctx.lineTo(exhaustX - plumeLen, exhaustY - halfTail);
            ctx.lineTo(exhaustX - plumeLen, exhaustY + halfTail);
            ctx.closePath();
            ctx.fillStyle = grad;
            ctx.shadowColor = baseColor;
            ctx.shadowBlur = isMeteor ? 4.5 : 6;
            ctx.fill();
          } else {
            const grad = ctx.createLinearGradient(exhaustX, exhaustY, exhaustX, exhaustY - plumeLen);
            grad.addColorStop(0, isMeteor ? "rgba(255, 255, 255, 0.85)" : "rgba(255, 255, 255, 0.95)");
            grad.addColorStop(0.35, `${baseColor}${isMeteor ? "bb" : "dd"}`);
            grad.addColorStop(0.7, `${baseColor}${isMeteor ? "4d" : "66"}`);
            grad.addColorStop(1, `${baseColor}00`);

            ctx.beginPath();
            ctx.moveTo(exhaustX, exhaustY + 5);
            ctx.lineTo(exhaustX - halfTail, exhaustY - plumeLen);
            ctx.lineTo(exhaustX + halfTail, exhaustY - plumeLen);
            ctx.closePath();
            ctx.fillStyle = grad;
            ctx.shadowColor = baseColor;
            ctx.shadowBlur = isMeteor ? 4.5 : 6;
            ctx.fill();
          }
          ctx.restore();

          // Kıvılcım közleri ve iğne ışıkları
          const sparksPerFrame = isMeteor ? 5 : 6;
          for (let i = 0; i < sparksPerFrame; i++) {
            const isNeedle = Math.random() < 0.55;
            const lifetime = 160 + Math.random() * 40;
            const color = sparkColors[Math.floor(Math.random() * sparkColors.length)];

            if (veh.type === "row") {
              const spreadY = (Math.random() - 0.5) * ((displayHeight / 8) * 0.38);
              sparks.push({
                x: exhaustX - Math.random() * 5,
                y: exhaustY + spreadY,
                vx: -(30 + Math.random() * 45),
                vy: (Math.random() - 0.5) * 12,
                birthTime: now,
                lifetime,
                length: 8 + Math.random() * 14,
                width: 1.2 + Math.random() * 1.0,
                color,
                isNeedle,
                angle: (Math.random() - 0.5) * 0.1,
              });
            } else {
              const spreadX = (Math.random() - 0.5) * ((displayWidth / 8) * 0.38);
              sparks.push({
                x: exhaustX + spreadX,
                y: exhaustY - Math.random() * 5,
                vx: (Math.random() - 0.5) * 12,
                vy: -(30 + Math.random() * 45),
                birthTime: now,
                lifetime,
                length: 8 + Math.random() * 14,
                width: 1.2 + Math.random() * 1.0,
                color,
                isNeedle,
                angle: Math.PI / 2 + (Math.random() - 0.5) * 0.1,
              });
            }
          }
        }
      });

      // FIFO yok oluş: süresi biten kıvılcımlar anında silinir
      sparks = sparks.filter((spark) => {
        const age = now - spark.birthTime;
        if (age >= spark.lifetime || elapsed >= 390) {
          return false;
        }

        const progress = age / spark.lifetime;
        const opacity = Math.pow(Math.max(0, 1 - progress), 1.5);

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, opacity));

        if (spark.isNeedle) {
          const halfLen = (spark.length * (1 - progress * 0.3)) * 0.5;
          const dx = Math.cos(spark.angle) * halfLen;
          const dy = Math.sin(spark.angle) * halfLen;

          ctx.beginPath();
          ctx.moveTo(spark.x - dx, spark.y - dy);
          ctx.lineTo(spark.x + dx, spark.y + dy);
          ctx.strokeStyle = spark.color;
          ctx.lineWidth = spark.width * (1 - progress * 0.25) + 0.8;
          ctx.lineCap = "round";
          ctx.shadowColor = spark.color;
          ctx.shadowBlur = 4;
          ctx.stroke();
        } else {
          const r = spark.width * (1 - progress * 0.4);
          ctx.beginPath();
          ctx.arc(spark.x, spark.y, Math.max(0.4, r), 0, Math.PI * 2);
          ctx.fillStyle = spark.color;
          ctx.shadowColor = spark.color;
          ctx.shadowBlur = 3;
          ctx.fill();
        }

        ctx.restore();

        const dt = 0.016;
        spark.x += spark.vx * dt;
        spark.y += spark.vy * dt;

        return true;
      });

      if (elapsed < 410 && (isSpawnActive || sparks.length > 0)) {
        animFrameRef.current = requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, displayWidth, displayHeight);
      }
    };

    animFrameRef.current = requestAnimationFrame(render);

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
      ctx.clearRect(0, 0, displayWidth, displayHeight);
    };
  }, [vehicles, isMeteor]);

  if (vehicles.length === 0) return null;

  const trackColor = data?.color || "#38bdf8";

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 pointer-events-none z-45 overflow-visible"
      style={{ zIndex: 45, willChange: "transform", transform: "translateZ(0)" }}
    >
      {/* Kıvılcım İzleri */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-35"
      />

      {/* Araçlar: Roket VEYA Meteor */}
      {vehicles.map((veh) => {
        if (veh.type === "row") {
          const topPercent = (veh.index / 8) * 100;
          return (
            <div
              id={veh.id}
              key={veh.id}
              className="absolute pointer-events-none overflow-visible animate-rocket-row z-40"
              style={{
                top: `${topPercent}%`,
                height: `${100 / 8}%`,
                width: `${100 / 8}%`,
                transformOrigin: "center center",
              }}
            >
              <div className="w-full h-full relative flex items-center justify-center scale-[3.4] sm:scale-[4.0] origin-center overflow-visible">
                {isMeteor ? (
                  <MeteorRock className="w-full h-full overflow-visible" color={trackColor} showTail={true} />
                ) : (
                  <RocketShuttle className="w-full h-full overflow-visible" showThrusters={true} />
                )}
              </div>
            </div>
          );
        } else {
          const leftPercent = (veh.index / 8) * 100;
          return (
            <div
              id={veh.id}
              key={veh.id}
              className="absolute pointer-events-none overflow-visible animate-rocket-col z-40"
              style={{
                left: `${leftPercent}%`,
                width: `${100 / 8}%`,
                height: `${100 / 8}%`,
                transformOrigin: "center center",
              }}
            >
                <div className="w-full h-full relative flex items-center justify-center rotate-90 scale-[3.4] sm:scale-[4.0] origin-center overflow-visible">
                  {isMeteor ? (
                    <MeteorRock className="w-full h-full overflow-visible" color={trackColor} showTail={true} />
                  ) : (
                    <RocketShuttle className="w-full h-full overflow-visible" showThrusters={true} />
                  )}
                </div>
            </div>
          );
        }
      })}
    </div>
  );
};

export default RocketExplosionOverlay;
