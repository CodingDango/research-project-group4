import type { useSimulatorState } from "@/hooks/useSimulatorState";
import PhysicsCanvas from "./simulation/PhysicsCanvas";

const CanvasStage = ({
  sim
}: {
  sim: ReturnType<typeof useSimulatorState>;
}) => {
  return (
    <div className="overflow-hidden w-full h-full relative">
      <PhysicsCanvas key={sim.physicsMode} sim={sim}/>
      {sim.physicsState["isPaused"] && (
        <div className="absolute inset-0 bg-black/50"></div>
      )}
    </div>
  );
};

export default CanvasStage;
