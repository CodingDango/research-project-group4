import type { PhysicsValueKey } from "@/types/types";
import { randInt } from "./utils";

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

const G = 9.8;
const MAX_SPEED = 80; 

export function generateChallenge(): Challenge {
  const lockedType: Challenge["lockedType"] =
    Math.random() > 0.5 ? "angle" : "speed";

  let lockedValue: number;
  let maxRange: number; 

  if (lockedType === "speed") {
    lockedValue = randInt(20, MAX_SPEED); // m/s
    maxRange = (lockedValue * lockedValue) / G; 
  } else {
    lockedValue = Math.round(randInt(15, 75) / 5) * 5; // degrees, 5° steps
    const sin2 = Math.sin((2 * lockedValue * Math.PI) / 180);
    maxRange = (MAX_SPEED * MAX_SPEED * sin2) / G;
  }

  // Target is 25% to 85% of what's reachable, so it's always solvable
  const targetDistance =
    Math.round(maxRange * (0.25 + Math.random() * 0.6) * 10) / 10;

  // Bigger tolerance for farther targets, at least 2 m
  const targetRadius = Math.max(2, Math.round(targetDistance * 0.04 * 10) / 10);

  return { targetDistance, targetRadius, lockedType, lockedValue };
}
