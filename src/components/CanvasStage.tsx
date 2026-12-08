import PhysicsCanvas from "./simulation/PhysicsCanvas";

import type {
  PhysicsState,
  PhysicsStateSetter,
  PhysicsStatsSetter,
} from "@/types/types";

const CanvasStage = ({
  physicsState,
  setStats,
}: {
  physicsState: PhysicsState;
  setPhysicsState: PhysicsStateSetter;
  setStats: PhysicsStatsSetter;
}) => {


  return (
    <div className="overflow-hidden w-full h-full relative">
      <PhysicsCanvas key={'coordinate'} physicsState={physicsState} setStats={setStats}/>
      {physicsState["isPaused"] && (
        <div className="absolute inset-0 bg-black/50"></div>
      )}
    </div>
  );
};

export default CanvasStage;
