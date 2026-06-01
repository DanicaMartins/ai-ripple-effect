"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef } from "react";

type Pointer = {
  x: number;
  y: number;
  active: boolean;
};

type Point = {
  x: number;
  y: number;
};

type TrailPoint = {
  x: number;
  y: number;
  time: number;
};

const PIXEL_SIZE = 11;
const ELLIPSE_RADIUS_X = 75;
const ELLIPSE_RADIUS_Y = 100;
const LAG_FACTOR = 0.14;
const TRAIL_LIFETIME_MS = 500;
const TRAIL_MIN_STEP_PX = 8;

function fillWhite(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function stampEllipseBrush(
  ctx: CanvasRenderingContext2D,
  paintX: number,
  paintY: number,
  strength = 1,
) {
  const startX =
    Math.floor((paintX - ELLIPSE_RADIUS_X) / PIXEL_SIZE) * PIXEL_SIZE;
  const startY =
    Math.floor((paintY - ELLIPSE_RADIUS_Y) / PIXEL_SIZE) * PIXEL_SIZE;
  const endX = Math.ceil((paintX + ELLIPSE_RADIUS_X) / PIXEL_SIZE) * PIXEL_SIZE;
  const endY = Math.ceil((paintY + ELLIPSE_RADIUS_Y) / PIXEL_SIZE) * PIXEL_SIZE;

  ctx.globalCompositeOperation = "destination-out";
  for (let y = startY; y <= endY; y += PIXEL_SIZE) {
    for (let x = startX; x <= endX; x += PIXEL_SIZE) {
      const px = x + PIXEL_SIZE / 2;
      const py = y + PIXEL_SIZE / 2;
      const nx = (px - paintX) / ELLIPSE_RADIUS_X;
      const ny = (py - paintY) / ELLIPSE_RADIUS_Y;
      const dist = nx * nx + ny * ny;
      if (dist > 1) continue;

      const edgeFalloff = Math.pow(1 - dist, 1.2);
      const alpha = (dist < 0.5 ? 1 : edgeFalloff) * strength;

      if (alpha <= 0.01) continue;
      ctx.fillStyle = `rgba(0, 0, 0, ${clamp(alpha, 0, 1)})`;
      ctx.fillRect(x, y, PIXEL_SIZE, PIXEL_SIZE);
    }
  }
}

export function PixelRevealMask() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef<Pointer>({ x: 0, y: 0, active: false });
  const paintRef = useRef({ x: 0, y: 0, initialized: false });
  const trailRef = useRef<TrailPoint[]>([]);
  const frameRef = useRef<number>(0);
  const sizeRef = useRef({ width: 0, height: 0, dpr: 1 });

  const initCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fillWhite(ctx, width, height);
    }

    sizeRef.current = { width, height, dpr };
    paintRef.current.initialized = false;
    trailRef.current = [];
  }, []);

  useEffect(() => {
    initCanvas();
    window.addEventListener("resize", initCanvas);
    return () => window.removeEventListener("resize", initCanvas);
  }, [initCanvas]);

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      pointerRef.current = {
        x: event.clientX,
        y: event.clientY,
        active: true,
      };
    };

    const handlePointerLeave = () => {
      pointerRef.current.active = false;
    };

    window.addEventListener("pointermove", handlePointerMove);
    document.documentElement.addEventListener("pointerleave", handlePointerLeave);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      document.documentElement.removeEventListener(
        "pointerleave",
        handlePointerLeave,
      );
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const animate = (timestamp: number) => {
      const { width, height } = sizeRef.current;
      const pointer = pointerRef.current;
      const paint = paintRef.current;
      const trail = trailRef.current;

      fillWhite(ctx, width, height);

      if (pointer.active) {
        if (!paint.initialized) {
          paint.x = pointer.x;
          paint.y = pointer.y;
          paint.initialized = true;
          trail.push({ x: paint.x, y: paint.y, time: timestamp });
        }

        paint.x += (pointer.x - paint.x) * LAG_FACTOR;
        paint.y += (pointer.y - paint.y) * LAG_FACTOR;

        const lastPoint = trail[trail.length - 1];
        if (
          !lastPoint ||
          Math.hypot(paint.x - lastPoint.x, paint.y - lastPoint.y) >=
            TRAIL_MIN_STEP_PX
        ) {
          trail.push({ x: paint.x, y: paint.y, time: timestamp });
        }
      }

      if (trail.length > 0) {
        const visibleTrail = trail.filter(
          (point) => timestamp - point.time <= TRAIL_LIFETIME_MS,
        );
        trailRef.current = visibleTrail;

        for (const point of visibleTrail) {
          const age = timestamp - point.time;
          const fade = clamp(1 - age / TRAIL_LIFETIME_MS, 0, 1);
          stampEllipseBrush(ctx, point.x, point.y, fade);
        }
      }

      frameRef.current = requestAnimationFrame(animate);
    };

    frameRef.current = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frameRef.current);
  }, []);

  return (
    <div className="fixed inset-0 z-0" aria-hidden="true">
      <Image
        src="/images/landing-background.png"
        alt=""
        fill
        priority
        className="object-cover"
        sizes="100vw"
      />
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
    </div>
  );
}
