import { useEffect, useRef } from "react";
import { Particle } from "../types";

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  alpha: number;
}

export interface BurstOptions {
  squaresOnly?: boolean;
  speedScale?: number;
  bigBurst?: boolean;
  palette?: string[];
}

interface ParticleCanvasProps {
  isLowPerfMode?: boolean;
  className?: string;
  onRef: (ref: {
    spawnBurst: (x: number, y: number, color: string, count?: number, isRainbow?: boolean, options?: BurstOptions) => void;
    spawnConfetti: (color: string) => void;
  }) => void;
}

const RAINBOW_PARTICLE_COLORS = [
  "#fde047", // Parlak Sarı
  "#fef08a", // Altın Işıltı
  "#ff841f", // Canlı Turuncu
  "#3b66cf", // Zengin Lacivert
  "#6ee7b7", // Açık Mint Yeşili
  "#26c25e", // Zengin Yeşil
  "#ffffff", // Saf Işık
];

const BIG_BURST_PALETTE = [
  "#fde047", // Parlak Sarı
  "#fef08a", // Parlak Altın
  "#6ee7b7", // Açık Mint Yeşili
  "#a7f3d0", // Parlak Mint
  "#ffffff", // Beyaz Işık
  "#facc15", // Enerji Sarısı
];

export default function ParticleCanvas({ onRef, isLowPerfMode, className }: ParticleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const shockwavesRef = useRef<Shockwave[]>([]);
  const onRefSaved = useRef(onRef);

  // Update saved onRef ref on change
  useEffect(() => {
    onRefSaved.current = onRef;
  }, [onRef]);

  // If low performance mode is enabled, provide empty handlers so game logic doesn't fail
  useEffect(() => {
    if (isLowPerfMode) {
      onRefSaved.current({
        spawnBurst: () => {},
        spawnConfetti: () => {},
      });
    }
  }, [isLowPerfMode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (isLowPerfMode) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    let animationId = 0;

    let dpr = 1;
    let cssWidth = 0;
    let cssHeight = 0;

    const resizeCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const parent = canvas.parentElement;
      const w = parent ? parent.clientWidth : window.innerWidth;
      const h = parent ? parent.clientHeight : window.innerHeight;
      if (w <= 0 || h <= 0) return;
      cssWidth = w;
      cssHeight = h;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined" && canvas.parentElement) {
      resizeObserver = new ResizeObserver(resizeCanvas);
      resizeObserver.observe(canvas.parentElement);
    }

    const isMobile = typeof window !== "undefined" && (window.innerWidth < 640 || (navigator && navigator.maxTouchPoints > 1));
    const maxAmbient = isMobile ? 0 : 18;

    // Initial ambient particles
    const particles = particlesRef.current;
    for (let i = 0; i < maxAmbient; i++) {
      particles.push(createAmbientParticle(cssWidth || canvas.width, cssHeight || canvas.height));
    }

    function createAmbientParticle(w: number, h: number): Particle {
      return {
        id: Math.random().toString(),
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: -0.18 - Math.random() * 0.35,
        color: `rgba(167, 243, 208, ${0.06 + Math.random() * 0.09})`,
        size: 2 + Math.random() * 4.5,
        alpha: 0.1 + Math.random() * 0.25,
        life: 0,
        maxLife: 1, // infinite respawn flag
        isSquare: true,
      };
    }

    let isAnimating = false;
    let lastTime = performance.now();

    const animate = (currentTime: number = performance.now()) => {
      const elapsed = currentTime - lastTime;
      const delta = Math.max(0.05, Math.min(isNaN(elapsed) || elapsed < 0 ? 1.0 : elapsed / 16.667, 2.0));
      lastTime = currentTime;

      const parts = particlesRef.current;
      const waves = shockwavesRef.current;

      if (parts.length === 0 && waves.length === 0) {
        isAnimating = false;
        ctx.clearRect(0, 0, cssWidth || canvas.width, cssHeight || canvas.height);
        return;
      }

      ctx.clearRect(0, 0, cssWidth || canvas.width, cssHeight || canvas.height);

      // 1. Draw Shockwaves
      for (let i = waves.length - 1; i >= 0; i--) {
        const w = waves[i];
        w.radius = Math.max(0, w.radius + (w.maxRadius - w.radius) * 0.16 * delta);
        w.alpha -= 0.045 * delta;

        if (w.alpha <= 0 || w.radius >= w.maxRadius - 1) {
          waves.splice(i, 1);
          continue;
        }

        const safeRadius = Math.max(0, w.radius);
        if (safeRadius <= 0) continue;

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, w.alpha));
        ctx.strokeStyle = w.color;
        ctx.lineWidth = 3.2;
        if (!isMobile) {
          ctx.shadowColor = w.color;
          ctx.shadowBlur = 14;
        }
        ctx.beginPath();
        ctx.arc(w.x, w.y, safeRadius, 0, Math.PI * 2);
        ctx.stroke();

        if (safeRadius > 10) {
          ctx.globalAlpha = Math.max(0, Math.min(1, w.alpha * 0.72));
          ctx.strokeStyle = "#fef9c3";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(w.x, w.y, Math.max(0, safeRadius * 0.72), 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.restore();
      }

      // 2. Draw Particles (varied square particles that shrink naturally & decay brightness)
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];

        p.x += p.vx * delta;
        p.y += p.vy * delta;
        if (p.rotation !== undefined && p.rotationSpeed !== undefined) {
          p.rotation += p.rotationSpeed * delta;
        }

        let sizeScale = 1;

        if (p.maxLife > 1) {
          p.vy += 0.11 * delta;
          p.vx *= Math.pow(0.955, delta);
          p.vy *= Math.pow(0.975, delta);
          p.life -= delta;

          if (p.life <= 0) {
            parts.splice(i, 1);
            continue;
          }

          const lifeRatio = Math.max(0, Math.min(1, p.life / p.maxLife));
          // Brightness decays smoothly and particle naturally shrinks as it disappears
          p.alpha = Math.pow(lifeRatio, 1.25);
          sizeScale = 0.18 + 0.82 * Math.pow(lifeRatio, 0.65);
        } else {
          const boundW = cssWidth || canvas.width;
          const boundH = cssHeight || canvas.height;
          if (p.y < -20) {
            p.y = boundH + 20;
            p.x = Math.random() * boundW;
          }
          if (p.x < -20 || p.x > boundW + 20) {
            p.x = Math.random() * boundW;
          }
        }

        const safeSize = Math.max(0, p.size * sizeScale);
        if (safeSize <= 0.2) continue;

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
        ctx.fillStyle = p.color;

        if (p.maxLife > 1 && !isMobile) {
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 10;
        }

        if (p.isSquare) {
          ctx.translate(p.x, p.y);
          if (p.rotation !== undefined) {
            ctx.rotate(p.rotation);
          }
          const half = safeSize / 2;
          ctx.fillRect(-half, -half, safeSize, safeSize);
          // Crisp luminous inner specular highlight for depth & energy
          if (p.maxLife > 1 && safeSize >= 2.5) {
            ctx.fillStyle = "rgba(255, 255, 255, 0.42)";
            ctx.fillRect(-half + safeSize * 0.15, -half + safeSize * 0.15, safeSize * 0.35, safeSize * 0.35);
          }
        } else {
          ctx.translate(p.x, p.y);
          if (p.rotation !== undefined) {
            ctx.rotate(p.rotation);
          }
          const s = safeSize;
          ctx.beginPath();
          ctx.moveTo(0, -s * 1.45);
          ctx.quadraticCurveTo(0, 0, s * 1.45, 0);
          ctx.quadraticCurveTo(0, 0, 0, s * 1.45);
          ctx.quadraticCurveTo(0, 0, -s * 1.45, 0);
          ctx.quadraticCurveTo(0, 0, 0, -s * 1.45);
          ctx.fill();

          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(0, 0, Math.max(0, s * 0.4), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      animationId = requestAnimationFrame(animate);
    };

    const ensureAnimating = () => {
      if (!isAnimating) {
        isAnimating = true;
        lastTime = performance.now();
        animationId = requestAnimationFrame(animate);
      }
    };

    const spawnBurst = (
      x: number,
      y: number,
      color: string,
      count?: number,
      isRainbow?: boolean,
      options?: BurstOptions
    ) => {
      const parts = particlesRef.current;
      const waves = shockwavesRef.current;

      let finalCount = count !== undefined ? count : 16;
      if (isMobile) {
        finalCount = Math.max(4, Math.ceil(finalCount * 0.55));
      }

      // Cap total active burst particles so mobile stays locked at 60 FPS
      if (parts.length > 260) {
        parts.splice(0, parts.length - 200);
      }

      const speedScale = options?.speedScale ?? 1;
      const activePalette = options?.palette
        ? options.palette
        : options?.bigBurst
        ? BIG_BURST_PALETTE
        : isRainbow
        ? RAINBOW_PARTICLE_COLORS
        : [color, "#fde047", "#fef08a", "#ffffff"];

      // Shockwave ring
      waves.push({
        x,
        y,
        radius: 3,
        maxRadius: (isMobile ? 46 : 72) * (options?.bigBurst ? 1.25 : 1),
        color: options?.bigBurst ? "#a7f3d0" : "#fde047",
        alpha: options?.bigBurst ? 0.82 : 0.65,
      });

      for (let i = 0; i < finalCount; i++) {
        // Distribute angles evenly + random jitter so particles scatter across all directions cleanly
        const baseAngle = (i / finalCount) * Math.PI * 2;
        const angle = baseAngle + (Math.random() - 0.5) * 0.65;

        // Varied travel distances and speeds (fast outer burst + lingering inner squares)
        const tier = i % 3;
        const baseSpeed =
          tier === 0
            ? 4.6 + Math.random() * 3.4 // fast far-reaching squares
            : tier === 1
            ? 2.6 + Math.random() * 2.4 // medium squares
            : 1.4 + Math.random() * 1.6; // close bright sparks
        const speed = baseSpeed * speedScale;

        const maxLife = 24 + Math.random() * 20;
        const isSquare = options?.squaresOnly ? true : i % 5 !== 4; // 80%+ crisp squares of varied sizes
        const pColor = activePalette[i % activePalette.length];

        // Varied sizes of square particles (3px micro -> 6px mid -> 10px chunky)
        const squareSize =
          tier === 0
            ? 3.5 + Math.random() * 2.2
            : tier === 1
            ? 5.5 + Math.random() * 3.0
            : 8.0 + Math.random() * 3.5;

        parts.push({
          id: Math.random().toString(),
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.65,
          color: pColor,
          size: isSquare ? squareSize : 2.5 + Math.random() * 2.5,
          alpha: 1,
          life: maxLife,
          maxLife,
          isSquare,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.22,
        });
      }
      ensureAnimating();
    };

    const spawnConfetti = (color: string) => {
      if (!canvas) return;
      const parts = particlesRef.current;
      const w = cssWidth || canvas.width;
      const h = cssHeight || canvas.height;
      const finalCount = isMobile ? 10 : 24;

      for (let i = 0; i < finalCount; i++) {
        parts.push({
          id: Math.random().toString(),
          x: 0,
          y: h * 0.28 + Math.random() * 140,
          vx: 4 + Math.random() * 6.5,
          vy: -3 - Math.random() * 5.5,
          color,
          size: 5 + Math.random() * 6,
          alpha: 1,
          life: 75,
          maxLife: 75,
          isSquare: true,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.2,
        });

        parts.push({
          id: Math.random().toString(),
          x: w,
          y: h * 0.28 + Math.random() * 140,
          vx: -4 - Math.random() * 6.5,
          vy: -3 - Math.random() * 5.5,
          color,
          size: 5 + Math.random() * 6,
          alpha: 1,
          life: 75,
          maxLife: 75,
          isSquare: true,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.2,
        });
      }
      ensureAnimating();
    };

    onRefSaved.current({ spawnBurst, spawnConfetti });

    if (maxAmbient > 0) {
      ensureAnimating();
    }

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      cancelAnimationFrame(animationId);
    };
  }, [isLowPerfMode]);

  return (
    <canvas
      id="particle-canvas"
      ref={canvasRef}
      className={className || "absolute inset-0 w-full h-full pointer-events-none z-[38]"}
    />
  );
}
