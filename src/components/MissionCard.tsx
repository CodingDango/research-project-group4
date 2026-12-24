import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import type { Challenge, MissionResult } from "@/lib/challenge";


const LABELS = {
  angle: { name: "Launch angle", unit: "°" },
  speed: { name: "Launch speed", unit: " m/s" },
  gravity: { name: "Gravity", unit: " m/s^2" }, // nope not needed also
  initialHeight: { name: "Initial Height", unit: " m" },  // nope not needed
} as const;

function MissionCard({
  challenge,
  round,
  score,
  gravity,
  result,
  onNext,
}: {
  challenge: Challenge;
  round: number;
  score: number;
  gravity: number;
  result: MissionResult | null;
  onNext: () => void;
}) {
  const locked = LABELS[challenge.lockedType];
  const toFind = LABELS[challenge.lockedType === "angle" ? "speed" : "angle"];

  return (
    <div className="p-4">
      <Card className="border-0 bg-background">
        <CardContent className="flex flex-col gap-5">
          {/* Round + score */}
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>Round {round}</span>
            <span className="font-medium tabular-nums text-foreground">
              {score} pts
            </span>
          </div>

          {/* Goal */}
          <div>
            <p className="text-sm text-muted-foreground">Hit the flag at</p>
            <p className="text-4xl font-bold tabular-nums">
              {challenge.targetDistance.toFixed(1)} m
            </p>
            <p className="text-sm text-muted-foreground">
              Within ±{challenge.targetRadius} m counts as a hit
            </p>
          </div>

          {/* Given */}
          <div className="flex flex-col gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Given
            </h3>
            <dl className="flex flex-col divide-y rounded-lg border bg-card text-sm">
              <div className="flex justify-between px-3 py-2">
                <dt className="flex items-center gap-2">
                  {locked.name}
                </dt>
                <dd className="font-medium tabular-nums">
                  {challenge.lockedValue}
                  {locked.unit}
                </dd>
              </div>
              <div className="flex justify-between px-3 py-2">
                <dt>Gravity</dt>
                <dd className="font-medium tabular-nums">{gravity} m/s²</dd>
              </div>
            </dl>
          </div>

          {/* Find */}
          <div className="flex flex-col gap-1">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Find
            </h3>
            <p className="text-sm">{toFind.name} that reaches the flag</p>
          </div>

          {/* Result */}
          {result && (
            <div
              className={
                "rounded-lg px-3 py-2 text-sm font-medium " +
                (result.hit
                  ? "bg-green-500/10 text-green-600 dark:text-green-400"
                  : "bg-red-500/10 text-red-600 dark:text-red-400")
              }
            >
              {result.hit
                ? "Direct hit! +100 pts"
                : `${result.error > 0 ? "Overshot" : "Fell short"} by ${Math.abs(result.error).toFixed(1)} m`}
            </div>
          )}

          {result && (
            <Button className="h-10" variant={'default'} onClick={onNext}>
              {result.hit ? "Next round" : "Skip to next round"}
            </Button>
          )}
        </CardContent>
      </Card>
    </div>  
  );
}

export default MissionCard;
