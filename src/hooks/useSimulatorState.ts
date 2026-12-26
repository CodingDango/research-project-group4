import { useMemo, useState } from "react";

import {
  type PhysicsStats,
  type PhysicsState,
  type PhysicsStateSetter,
  type PhysicsMode,
  type PhysicsValueKey,
} from "../types/types";
import type { SimulationScene } from "@/components/simulation/SimulationScene";
import type { MissionResult } from "@/lib/challenge";
import { generateChallenge } from "@/lib/challenge";

export function useSimulatorState(mode: PhysicsMode) {
  // shared
  const [physicsMode, setPhysicsMode] = useState<PhysicsMode>(mode);
  const [scene, setScene] = useState<SimulationScene | null>(null);
  const [physicsStats, setPhysicsStats] = useState<PhysicsStats>({
    velocity: 0,
    airTime: 0,
    range: 0,
    maxHeight: 0,
  });

  // 1 player state
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [challenge, setChallenge] = useState(generateChallenge);
  const [result, setResult] = useState<MissionResult | null>(null);

  const [physicsState, _setPhysicsState] = useState<PhysicsState>({
    angle: 45,
    speed: 30,
    gravity: 9.8,
    isPaused: false,
    resetBallCount: 0,
    launchCount: 0,
    resetCameraCount: 0,
    zoom: 1,
    initialHeight: 0,
    [challenge.lockedType]: challenge.lockedValue,
  });

  // for 1 player locking values
  const lockedKeys = useMemo(() => {
    const set =
      physicsMode == "1-player"
        ? new Set<PhysicsValueKey>(["gravity", "initialHeight", challenge.lockedType])
        : new Set();
    return set;
  }, [challenge, physicsMode]);

  // setters
  const physicsStateSetter: PhysicsStateSetter = (key, value) => {
    _setPhysicsState((prev) => ({ ...prev, [key]: value }));
  };

  const handleResult = (res: MissionResult) => {
    setResult(res);
    if (res.hit) setScore((s) => s + 100);
  };

  const startNextRound = () => {
    const next = generateChallenge();
    setChallenge(next);
    setResult(null);
    setRound((r) => r + 1);
    _setPhysicsState((prev) => ({
      ...prev,
      [next.lockedType]: next.lockedValue,
      resetBallCount: prev.resetBallCount + 1,
    }));
  };

  return {
    physicsState,
    physicsStats,
    setPhysicsStats,
    physicsStateSetter,
    scene,
    setScene,
    physicsMode,
    setPhysicsMode,
    round,
    score,
    challenge,
    result,
    setResult,
    handleResult,
    lockedKeys,
    startNextRound,
    setChallenge,
    setRound,
  };
}
