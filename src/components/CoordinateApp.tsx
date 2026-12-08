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
    <div className="h-full w-full grid grid-cols-[3fr_4fr] sm:grid-cols-1 lg:grid-cols-[1fr_3fr] min-h-0 min-w-0 overflow-hidden">

      <div className="flex flex-col h-full min-h-0 min-w-0 overflow-y-auto border-r">
        <div className="border-b">
          <ControlPanel
            setPhysicsState={setState}
            physicsState={physicsState}
          />
        </div>
        <div className="flex-1 min-h-0">
          <VariablePanel
            physicsState={physicsState}
            setPhysicsState={setState}
          />
        </div>
      </div>

      <div className="relative h-full w-full min-h-0 min-w-0 overflow-hidden">

        <div className="absolute z-2 right-2 top-2 pointer-events-auto">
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
