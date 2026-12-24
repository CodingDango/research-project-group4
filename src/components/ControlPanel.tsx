import { Button } from "./ui/button";
import type { PhysicsState, PhysicsStateSetter } from "@/types/types";
import { FaPause, FaPlay } from "react-icons/fa6";
import {
  AiOutlineZoomIn as ZoomIn,
  AiOutlineZoomOut as ZoomOut,
} from "react-icons/ai";
import { RiResetLeftFill as ResetIcon } from "react-icons/ri";

import { Card, CardContent } from "./ui/card";
import { CONFIG } from "@/lib/config";

const ControlPanel = ({
  physicsState,
  setPhysicsState,
}: {
  physicsState: PhysicsState;
  setPhysicsState: PhysicsStateSetter;
}) => {
  const handlePause = () => {
    setPhysicsState("isPaused", !physicsState["isPaused"]);
  };

  const handleReset = () => {
    setPhysicsState("resetBallCount", physicsState["resetBallCount"] + 1);
  };

  const handleLaunch = () => {
    setPhysicsState("resetBallCount", physicsState["resetBallCount"] + 1);
    setPhysicsState("isPaused", false);
    setPhysicsState("launchCount", physicsState["launchCount"] + 1);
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
    <Card className="rounded-none border-0 bg-0">
      <CardContent className="flex flex-col gap-4">
        {/* Primary actions */}
        <div className="flex gap-2">
          <Button
            className="h-12 flex-1 "
            onClick={handleLaunch}
          >
            Launch
          </Button>
          <Button
            variant="secondary"
            className="h-12  px-4"
            onClick={handleReset}
          >
            <ResetIcon />
          </Button>
          <Button
            variant="secondary"
            className="h-12  px-4"
            onClick={handlePause}
            aria-label={physicsState["isPaused"] ? "Resume" : "Pause"}
          >
            {physicsState["isPaused"] ? <FaPlay /> : <FaPause />}
          </Button>
        </div>

        {/* Camera controls */}
        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <Button
              variant="secondary"
              className="h-12 flex-1 "
              onClick={handleResetCamera}
            >
              Reset Camera
            </Button>
            <Button
              variant="secondary"
              className="h-12 shrink-0  px-4"
              onClick={() => handleZoom("decrease")}
              aria-label="Zoom out"
            >
              <ZoomOut />
            </Button>
            <Button
              variant="secondary"
              className="h-12 shrink-0  px-4"
              onClick={() => handleZoom("increase")}
              aria-label="Zoom in"
            >
              <ZoomIn />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ControlPanel;
