import type { PhysicsStats } from "@/types/types";
import { Card } from "./ui/card";
import { cn } from "cn";

const InformationPanel = ({
  stats,
  className,
}: {
  stats: PhysicsStats;
  className?: string;
}) => {
  const colors = {
    range: "text-primary",
    maxHeight: "text-primary",
    flightTime: "text-primary",
    velocity: "text-primary",
  };

  return (
    <div
      className={cn(
        "bg-card rounded-none sm:rounded-xl border-b sm:border px-2 grid grid-cols-4 select-none overflow-hidden gap-2 sm:gap-4",
        className,
      )}
    >
      {/* Distance / Range */}
      <Card className=" text-center gap-1 border-0 rounded-none py-3 sm:py-4">
        <span className="block text-xs font-medium text-muted-foreground uppercase">
          Range
        </span>
        <span className={`text-sm sm:text-base font-mono ${colors.range}`}>
          {stats.range.toFixed(2)}{" "}
          <span className="text-sm text-muted-foreground font-normal">m</span>
        </span>
      </Card>

      {/* Max Height */}
      <Card className="text-center gap-1 border-0 rounded-none py-3 sm:py-4">
        <span className="block text-xs font-medium text-muted-foreground uppercase ">
          Max Height
        </span>
        <span className={`text-sm sm:text-base font-mono ${colors.maxHeight}`}>
          {stats.maxHeight.toFixed(2)}{" "}
          <span className="text-sm  text-muted-foreground font-normal">m</span>
        </span>
      </Card>

      {/* Flight Time */}
      <Card className="text-center gap-1 border-0 rounded-none py-3 sm:py-4">
        <span className="block text-xs font-medium text-muted-foreground uppercase ">
          Flight Time
        </span>
        <span className={`text-sm sm:text-base font-mono ${colors.flightTime}`}>
          {stats.airTime.toFixed(2)}{" "}
          <span className="text-sm  text-muted-foreground font-normal">s</span>
        </span>
      </Card>

      {/* Velocity */}
      <Card className="text-center gap-1 border-0 rounded-none py-3 sm:py-4">
        <span className="block text-xs font-medium text-muted-foreground uppercase ">
          Velocity
        </span>
        <span className={`text-sm sm:text-base font-mono ${colors.velocity}`}>
          {stats.velocity.toFixed(2)}{" "}
          <span className="text-sm text-muted-foreground font-normal">
            m/s
          </span>
        </span>
      </Card>
    </div>
  );
};

export default InformationPanel;
