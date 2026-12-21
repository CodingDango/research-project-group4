import InformationPanel from "../InformationPanel";
import CanvasStage from "../CanvasStage";
import VariablePanel from "../VariablePanel";
import ControlPanel from "../ControlPanel";

import { useSimulatorState } from "@/hooks/useSimulatorState";
import type { PhysicsMode } from "@/types/types";
import type { ReactNode } from "react";

export default function SimulatorLayout({
  sim,
  mode,
  missionCard,
}: {
  sim: ReturnType<typeof useSimulatorState>;
  mode: PhysicsMode;
  missionCard?: ReactNode;
}) {
  const { physicsState, physicsStateSetter, physicsStats, setPhysicsStats } =
    sim;

  return (
    <div className="absolute inset-0 grid grid-cols-1 grid-rows-[minmax(0,1fr)_35dvh] xl:grid-rows-1 xl:grid-cols-[1fr_3fr]">
      <div className="overflow-y-auto min-h-0 min-w-0 overscroll-contain bg-card border-t xl:border-t-0 xl:border-r scrollbar-thin [scrollbar-color:var(--border)_transparent]">
        <div className="border-b">
          <ControlPanel
            setPhysicsState={physicsStateSetter}
            physicsState={physicsState}
          />
        </div>
        {missionCard}
        <VariablePanel
          physicsState={physicsState}
          setPhysicsState={physicsStateSetter}
        />
      </div>

      <div className="-order-1 xl:order-1 relative flex flex-col min-w-0 min-h-0">
        {mode == "coordinate" && (
          <div className="shrink-0 sm:absolute sm:z-2 sm:right-4 sm:top-2 pointer-events-auto">
            <InformationPanel stats={physicsStats} />
          </div>
        )}

        <div className="relative flex-1 min-h-0 min-w-0 overflow-hidden touch-none">
          <div className="absolute inset-0">
            <CanvasStage
              physicsMode={mode}
              physicsState={physicsState}
              setPhysicsState={physicsStateSetter}
              setStats={setPhysicsStats}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
