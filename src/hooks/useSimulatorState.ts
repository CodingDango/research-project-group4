import { useState } from "react";

import {
  type PhysicsStats,
  type PhysicsState,
  type PhysicsStateSetter,
  type PhysicsMode,
} from "../types/types";
import type { SimulationScene } from "@/components/simulation/SimulationScene";
import type { MissionResult } from "@/components/MissionCard";
import { generateChallenge } from "@/lib/challenge";

export function useSimulatorState(mode: PhysicsMode) {
  const [physicsState, _setPhysicsState] = useState<PhysicsState>({
    angle: 45,
    speed: 60,
    gravity: 9.8,
    isPaused: false,
    resetBallCount: 0,
    launchCount: 0,
    resetCameraCount: 0,
    zoom: 1,
    initialHeight: 0,
  });

  const [physicsStats, setPhysicsStats] = useState<PhysicsStats>({
    velocity: 0,
    airTime: 0,
    range: 0,
    maxHeight: 0,
  });

  const [physicsMode, setPhysicsMode] = useState<PhysicsMode>(mode);

  const [scene, setScene] = useState<SimulationScene | null>(null);

  const physicsStateSetter: PhysicsStateSetter = (key, value) => {
    _setPhysicsState((prev) => ({ ...prev, [key]: value }));
  };

  // for 1 player
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [challenge, setChallenge] = useState(generateChallenge);
  const [result, setResult] = useState<MissionResult | null>(null);

  const handleResult = (res: MissionResult) => {
    setResult(res);
    if (res.hit) {
      setScore((s) => s + 100);
    }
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
    setRound,
    score,
    setScore,
    challenge,
    setChallenge,
    result,
    setResult,
    handleResult,
  };
}
