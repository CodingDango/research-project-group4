import { Button } from "./ui/button";
import type { PhysicsState, PhysicsStateSetter } from "@/types/types";
import { FaPause, FaPlay } from "react-icons/fa6";
import { RiResetLeftFill as Reset } from "react-icons/ri";
import {
  AiOutlineZoomIn as ZoomIn,
  AiOutlineZoomOut as ZoomOut,
} from "react-icons/ai";

import { Card, CardContent } from "./ui/card";
import { useState } from "react";
import { CONFIG } from "@/lib/config";

const ControlPanel = ({
  physicsState,
  setPhysicsState,
}: {
  physicsState: PhysicsState;
  setPhysicsState: PhysicsStateSetter;
}) => {
  const [isLaunchDisabled, setIsLaunchDisabled] = useState(false);

  const handlePause = () => {
    setPhysicsState("isPaused", !physicsState["isPaused"]);
  };
  const handleReset = () => {
    setPhysicsState("resetBallCount", physicsState["resetBallCount"] + 1);
    setPhysicsState("isPaused", false);
    setIsLaunchDisabled(false);
  };
  const handleLaunch = () => {
    setPhysicsState("launchCount", physicsState["launchCount"] + 1);
    setIsLaunchDisabled(true);
  };
  const handleResetCamera = () => {
    setPhysicsState("resetCameraCount", physicsState["resetCameraCount"] + 1);
    setPhysicsState("zoom", 1);
  };
  const handleZoom = (method: "decrease" | "increase") => {
    const change = method == "decrease" ? -0.1 : 0.1;
    const newZoom = Math.min(
      Math.max(physicsState["zoom"] + change, CONFIG.MIN_ZOOM),
      CONFIG.MAX_ZOOM,
    );
    setPhysicsState("zoom", newZoom);
  };

  return (
    <Card className="rounded-none border-0">
      <CardContent className="grid sm:flex gap-2">
        <Button
          className={"flex-3 col-span-2 w-full h-10 sm:h-12 rounded-2xl font-semibold"}
          variant={"default"}
          onClick={handleLaunch}
          disabled={isLaunchDisabled}
        >
          Launch
        </Button>
        <Button
          className={"flex-1 h-10 sm:h-12 rounded-2xl"}
          variant={"secondary"}
          onClick={handlePause}
        >
          {physicsState["isPaused"] ? <FaPlay /> : <FaPause />}
        </Button>
        <Button
          className={"flex-1 h-10 sm:h-12 rounded-2xl"}
          onClick={handleReset}
          variant={"secondary"}
        >
          <Reset />
        </Button>

        <Button
          className={
            "col-start-1 sm:col-start-9 flex-1 h-10 sm:h-12 row-start-2 row-end-2  sm:row-start-1 sm:row-end-1  rounded-2xl"
          }
          onClick={() => handleZoom("increase")}
          variant={"secondary"}
        >
          <ZoomIn />
        </Button>
        <Button
          className={
            "col-start-2 sm:col-start-10 flex-1 h-10 sm:h-12 row-start-2 row-end-2 sm:row-start-1 sm:row-end-1  rounded-2xl"
          }
          onClick={() => handleZoom("decrease")}
          variant={"secondary"}
        >
          <ZoomOut className="scale-1.5!" />
        </Button>
        <Button
          className={
            "col-span-2 sm:col-span-3 col-start-3 sm:col-start-10 flex-1 h-10 sm:h-12 row-start-2 row-end-2 sm:row-start-1 sm:row-end-1 rounded-2xl"
          }
          onClick={handleResetCamera}
          variant={"secondary"}
        >
          Reset Camera
        </Button>
      </CardContent>
    </Card>
  );
};

export default ControlPanel;
