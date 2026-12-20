import { CONFIG } from "@/lib/config";

export function degToRad(angle: number) {
  return (angle * Math.PI) / 180;
}

export const calculateFlightTime = (
  speed: number,
  deg: number,
  gravity: number,
  initialHeight = 0,
) => {
  if (gravity <= 0) return 0;
  const vy = speed * Math.sin(degToRad(deg));
  return (vy + Math.sqrt(vy ** 2 + 2 * gravity * initialHeight)) / gravity;
};

export function calculateRange(
  speed: number,
  angleDeg: number,
  gravity: number,
  initialHeight = 0,
) {
  if (gravity <= 0) return 0;
  const vx = speed * Math.cos(degToRad(angleDeg));
  return vx * calculateFlightTime(speed, angleDeg, gravity, initialHeight);
}

export function calculateMaxHeight(
  speed: number,
  angleDeg: number,
  gravity: number,
  initialHeight = 0,
) {
  if (gravity <= 0) return initialHeight;
  const vy = speed * Math.sin(degToRad(angleDeg));
  return initialHeight + (vy > 0 ? vy ** 2 / (2 * gravity) : 0);
}

export function getPhysicsAtTime(
  t: number,
  v0: number,
  angleDeg: number,
  g = 9.81,
  initialHeight = 0,
) {
  const rad = degToRad(angleDeg);
  const v0x = v0 * Math.cos(rad);
  const v0y = v0 * Math.sin(rad);

  const x = v0x * t;
  const y = Math.max(0, initialHeight + v0y * t - 0.5 * g * t * t);

  const vx = v0x;
  const vy = v0y - g * t;

  return { x, y, vx, vy };
}

export function calculateApexTime(
  speed: number,
  angleDeg: number,
  gravity: number,
) {
  if (gravity <= 0) return 0;
  const vy = speed * Math.sin(degToRad(angleDeg));
  return vy > 0 ? vy / gravity : 0;
}

export const metersToPx = (meters: number) => meters * CONFIG.PPM;
export const pxToMeters = (pixels: number) => pixels / CONFIG.PPM;
