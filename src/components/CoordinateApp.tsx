import { useState } from "react";

import {
  type PhysicsStats,
  type PhysicsState,
  type PhysicsStateSetter,
} from "../types/types";

import InformationPanel from "./InformationPanel";
import CanvasStage from "./CanvasStage";
import VariablePanel from "./VariablePanel";
import ControlPanel from "./ControlPanel";

function CoordinateApp() {
  const [physicsState, setPhysicsState] = useState<PhysicsState>({
    angle: 45,
    speed: 60,
    gravity: 9.8,
    bounciness: 0.8,
    friction: 0.8,
    isPaused: false,
    mode: "coordinate",
    resetBallCount: 0,
    launchCount: 0,
    resetCameraCount: 0,
    zoom: 1,
  });

  const [physicsStats, setPhysicsStats] = useState<PhysicsStats>({
    velocity: 0,
    airTime: 0,
    range: 0,
    maxHeight: 0,
  });

  const setState: PhysicsStateSetter = (key, value) => {
    setPhysicsState((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="max-h-screen mx-auto grid grid-cols-[1fr_3fr]">
      <div className="flex flex-col h-full">
        <ControlPanel setPhysicsState={setState} physicsState={physicsState} />
        <div className="flex-1">
          <VariablePanel
            physicsState={physicsState}
            setPhysicsState={setState}
          />
        </div>
      </div>
      <div className="relative">
        <div className="absolute z-2 right-2 top-2">
        <InformationPanel stats={physicsStats} />
        </div>
        <CanvasStage
          physicsState={physicsState}
          setPhysicsState={setState}
          setStats={setPhysicsStats}
        />
      </div>
    </div>
  );
}

export default CoordinateApp;
