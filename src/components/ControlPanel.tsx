import { Button } from "./ui/button";
import type { PhysicsState, PhysicsStateSetter } from "@/types/types";
import { FaPause, FaPlay } from "react-icons/fa6";
import {
  AiOutlineZoomIn as ZoomIn,
  AiOutlineZoomOut as ZoomOut,
} from "react-icons/ai";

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

  const handleLaunch = () => {
    setPhysicsState("resetBallCount", physicsState["resetBallCount"] + 1);
    setPhysicsState("launchCount", physicsState["launchCount"] + 1);
    setPhysicsState("isPaused", false);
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
      <CardContent className="flex flex-col gap-4">
        {/* Primary actions */}
        <div className="flex gap-2">
          <Button
            className="h-12 flex-1 rounded-2xl text-base font-semibold"
            onClick={handleLaunch}
          >
            Launch
          </Button>
          <Button
            variant="secondary"
            className="h-12 rounded-2xl px-4"
            onClick={handlePause}
            aria-label={physicsState["isPaused"] ? "Resume" : "Pause"}
          >
            {physicsState["isPaused"] ? <FaPlay /> : <FaPause />}
            <span className="hidden sm:inline">
              {physicsState["isPaused"] ? "Resume" : "Pause"}
            </span>
          </Button>
        </div>

        {/* Camera controls */}
        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <Button
              variant="secondary"
              className="size-12 shrink-0 rounded-2xl p-0"
              onClick={() => handleZoom("decrease")}
              aria-label="Zoom out"
            >
              <ZoomOut />
            </Button>
            <Button
              variant="secondary"
              className="size-12 shrink-0 rounded-2xl p-0"
              onClick={() => handleZoom("increase")}
              aria-label="Zoom in"
            >
              <ZoomIn />
            </Button>
            <Button
              variant="secondary"
              className="h-12 flex-1 rounded-2xl"
              onClick={handleResetCamera}
            >
              Reset Camera
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ControlPanel;
