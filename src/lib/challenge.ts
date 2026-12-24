import type { PhysicsValueKey } from "@/types/types";

export interface MissionResult {
  hit: boolean;
  error: number; // meters, + overshoot, - undershoot
}

export interface Challenge {
  targetDistance: number;
  targetRadius: number;
  lockedType: PhysicsValueKey;
  lockedValue: number;
}

export function generateChallenge(): Challenge {
  const lockedType = Math.random() > 0.5 ? "angle" : "speed";
  const g = 9.8;

  let lockedValue: number;
  let targetDistance: number;

  if (lockedType === "speed") {
    // Pick speed between 25 and 40 m/s
    lockedValue = Math.round(25 + Math.random() * 15);
    const maxRange = (lockedValue * lockedValue) / g;
    // Target is between 40% and 85% of max possible range so it's always reachable
    targetDistance =
      Math.round(maxRange * (0.4 + Math.random() * 0.45) * 10) / 10;
  } else {
    // Lock angle to either 30° or 45°
    lockedValue = Math.random() > 0.5 ? 45 : 30;
    // Set a reasonable distance (30m to 70m) reachable with normal launch speeds
    targetDistance = Math.round((30 + Math.random() * 40) * 10) / 10;
  }

  return { targetDistance, targetRadius: 2.0, lockedType, lockedValue };
}
