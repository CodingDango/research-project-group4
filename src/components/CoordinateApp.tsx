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
import { ScrollArea } from "./ui/scroll-area";

function CoordinateApp() {
  const [physicsState, setPhysicsState] = useState<PhysicsState>({
    angle: 45,
    speed: 60,
    gravity: 9.8,
    bounciness: 0.8,
    friction: 0.8,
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

  const setState: PhysicsStateSetter = (key, value) => {
    setPhysicsState((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="h-full w-full grid grid-rows-[45dvh_minmax(0,1fr)] lg:grid-rows-none lg:grid-cols-1 xl:grid-cols-[1fr_3fr] min-h-0 min-w-0">
      <ScrollArea className="z-3 bg-card flex flex-col h-full min-h-0 min-w-0 border border-r-0 border-l-0 border-b-0 sm:border-t-0 sm:border-r">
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
      </ScrollArea>

      <div className="-order-1 xl:order-1 relative w-full min-w-0 min-h-0 h-full">
        <div className="sm:absolute z-2 right-4 top-2 pointer-events-auto">
          <InformationPanel stats={physicsStats} />
        </div>

        <div className="h-full w-full min-h-100 min-w-0 overflow-hidden">
          <CanvasStage
            physicsMode={"coordinate"}
            physicsState={physicsState}
            setPhysicsState={setState}
            setStats={setPhysicsStats}
          />
        </div>
      </div>
    </div>
  );
}

export default CoordinateApp;
