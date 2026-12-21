import { useState } from "react";

import {
  type PhysicsStats,
  type PhysicsState,
  type PhysicsStateSetter,
} from "../types/types";

export function useSimulatorState() {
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

  const physicsStateSetter: PhysicsStateSetter = (key, value) => {
    _setPhysicsState((prev) => ({ ...prev, [key]: value }));
  };

  return { physicsState, physicsStats, setPhysicsStats, physicsStateSetter };
}
