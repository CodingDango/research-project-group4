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
    <div className="absolute inset-0 grid grid-cols-1 grid-rows-[minmax(0,1fr)_35dvh] xl:grid-rows-1 xl:grid-cols-[1fr_3fr]">
      <div className="overflow-y-auto min-h-0 min-w-0 overscroll-contain bg-card border-t xl:border-t-0 xl:border-r scrollbar-thin [scrollbar-color:var(--border)_transparent]">
        <div className="border-b">
          <ControlPanel
            setPhysicsState={setState}
            physicsState={physicsState}
          />
        </div>
        <VariablePanel physicsState={physicsState} setPhysicsState={setState} />
      </div>

      <div className="-order-1 xl:order-1 relative flex flex-col min-w-0 min-h-0">
        {/* In flow on mobile (takes its own height), floating overlay from sm up */}
        <div className="shrink-0 sm:absolute sm:z-2 sm:right-4 sm:top-2 pointer-events-auto">
          <InformationPanel stats={physicsStats} />
        </div>

        {/* Canvas gets whatever height is left */}
        <div className="relative flex-1 min-h-0 min-w-0 overflow-hidden touch-none">
          <div className="absolute inset-0">
            <CanvasStage
              physicsMode={"coordinate"}
              physicsState={physicsState}
              setPhysicsState={setState}
              setStats={setPhysicsStats}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default CoordinateApp;
