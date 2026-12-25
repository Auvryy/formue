import { useEffect, useRef } from 'react';

interface Drop {
  x: number;
  y: number;
  startMs: number;
  seed: number;
  maxRadius: number;
}

const DURATION_MS = 1750;
const MAX_DROPS = 6;

const INTERACTIVE_SELECTOR =
  'button, a, input, textarea, select, label, [role="button"], [role="slider"], [role="tab"], [role="dialog"]';

// Draw a softly wobbling organic liquid ring path around (cx, cy)
function traceLiquidLoop(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  t: number,
  seed: number,
  wobbleAmp: number
) {
  const steps = 48;
  ctx.beginPath();
  for (let i = 0; i <= steps; i += 1) {
    const a = (i / steps) * Math.PI * 2;
    const w =
      Math.sin(a * 3 + t * 3.2 + seed) * wobbleAmp +
      Math.cos(a * 5 - t * 2.4 + seed * 1.7) * (wobbleAmp * 0.45);
    const r = Math.max(1, radius + w);
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export function LiquidDropOverlay() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const drops: Drop[] = [];
    let rafId = 0;
    let running = false;
    let width = 0;
    let height = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const render = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      for (let i = drops.length - 1; i >= 0; i -= 1) {
        if (now - drops[i].startMs > DURATION_MS) {
          drops.splice(i, 1);
        }
      }

      if (drops.length === 0) {
        running = false;
        rafId = 0;
        return;
      }

      for (const drop of drops) {
        const ageMs = Math.max(0, now - drop.startMs);
        const life = Math.min(1, ageMs / DURATION_MS);
        const t = ageMs * 0.001;

        // Smooth ease-out expansion — compact & subtle (max ~115px)
        const ease = 1 - Math.pow(1 - life, 3);
        const fadeIn = Math.min(1, life / 0.08);
        const fadeOut = Math.pow(1 - Math.max(0, (life - 0.16) / 0.84), 1.75);
        const alpha = fadeIn * fadeOut;
        if (alpha <= 0.005) continue;

        const rOuter = 10 + ease * drop.maxRadius;
        const rInner = Math.max(4, rOuter * 0.56);

        ctx.save();

        // 1. Subtle iridescent liquid-metal pool glow (glacial blue + warm champagne + silver)
        const bloomGrad = ctx.createRadialGradient(
          drop.x - rOuter * 0.18,
          drop.y - rOuter * 0.16,
          rOuter * 0.05,
          drop.x,
          drop.y,
          rOuter * 1.12
        );
        bloomGrad.addColorStop(0, `rgba(255, 255, 255, ${(0.65 * alpha).toFixed(3)})`);
        bloomGrad.addColorStop(0.36, `rgba(128, 168, 236, ${(0.34 * alpha).toFixed(3)})`);
        bloomGrad.addColorStop(0.66, `rgba(232, 182, 148, ${(0.28 * alpha).toFixed(3)})`);
        bloomGrad.addColorStop(0.86, `rgba(130, 140, 162, ${(0.18 * alpha).toFixed(3)})`);
        bloomGrad.addColorStop(1, 'rgba(245, 245, 244, 0)');

        ctx.filter = 'blur(7px)';
        ctx.fillStyle = bloomGrad;
        traceLiquidLoop(ctx, drop.x, drop.y, rOuter, t, drop.seed, 4.2 * (1 - life * 0.4));
        ctx.fill();

        // 2. Sculpted outer molten-chrome wave crest (linear iridescent metallic stroke)
        const ringGrad = ctx.createLinearGradient(
          drop.x - rOuter,
          drop.y - rOuter,
          drop.x + rOuter,
          drop.y + rOuter
        );
        ringGrad.addColorStop(0, `rgba(98, 144, 228, ${(0.58 * alpha).toFixed(3)})`);
        ringGrad.addColorStop(0.32, `rgba(255, 255, 255, ${(0.88 * alpha).toFixed(3)})`);
        ringGrad.addColorStop(0.62, `rgba(112, 122, 148, ${(0.48 * alpha).toFixed(3)})`);
        ringGrad.addColorStop(0.86, `rgba(232, 174, 136, ${(0.52 * alpha).toFixed(3)})`);
        ringGrad.addColorStop(1, `rgba(134, 154, 206, ${(0.38 * alpha).toFixed(3)})`);

        ctx.filter = 'blur(2px)';
        ctx.strokeStyle = ringGrad;
        ctx.lineWidth = Math.max(1.2, 6.5 * (1 - life * 0.65));
        traceLiquidLoop(ctx, drop.x, drop.y, rOuter * 0.88, t, drop.seed, 3.6 * (1 - life * 0.35));
        ctx.stroke();

        // 3. Delicate inner capillary ripple ring + crisp specular catchlight
        ctx.filter = 'blur(1px)';
        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.62 * alpha * (1 - life * 0.4)).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.8, 2.2 * (1 - life * 0.6));
        traceLiquidLoop(ctx, drop.x, drop.y, rInner, t * 1.15, drop.seed + 2.1, 2.2);
        ctx.stroke();

        ctx.restore();
      }

      rafId = window.requestAnimationFrame(render);
    };

    const spawnDrop = (clientX: number, clientY: number) => {
      if (drops.length >= MAX_DROPS) drops.shift();
      drops.push({
        x: clientX,
        y: clientY,
        startMs: performance.now(),
        seed: Math.random() * Math.PI * 2,
        maxRadius: 96 + Math.random() * 28, // subtle, compact ~96-124px ripple
      });

      if (!running) {
        running = true;
        rafId = window.requestAnimationFrame(render);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest(INTERACTIVE_SELECTOR)) return;
      spawnDrop(e.clientX, e.clientY);
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[5] h-full w-full"
    />
  );
}
