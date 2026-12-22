// components/MissionCard.tsx
import { FaLock } from "react-icons/fa";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import type { Challenge } from "@/lib/challenge";

export interface MissionResult {
  hit: boolean;
  error: number; // meters, + overshoot, - undershoot
}

const LABELS = {
  angle: { name: "Launch Angle", unit: "°" },
  speed: { name: "Launch Speed", unit: " m/s" },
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
    <Card className="rounded-none border-0 bg-background">
      <CardContent className="flex flex-col gap-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold tracking-wider text-muted-foreground">
            ROUND {round}
          </span>
          <span className="text-sm font-semibold tabular-nums">
            {score} pts
          </span>
        </div>

        {/* Mission */}
        <div className="flex flex-col gap-1">
          <h2 className="font-heading text-base font-medium leading-snug">
            Hit the flag
          </h2>
          <p className="text-sm text-muted-foreground">
            Land the ball within{" "}
            <span className="font-medium text-foreground">
              ±{challenge.targetRadius} m
            </span>{" "}
            of the target.
          </p>
        </div>

        {/* Givens */}
        <div className="flex flex-col gap-2">
          <h3 className="text-xs font-semibold tracking-wider text-muted-foreground">
            GIVEN
          </h3>
          <ul className="flex flex-col gap-1 text-sm">
            <li className="flex justify-between">
              <span>Target distance</span>
              <span className="font-medium tabular-nums">
                {challenge.targetDistance.toFixed(1)} m
              </span>
            </li>
            <li className="flex justify-between">
              <span className="flex items-center gap-1.5">
                <FaLock className="size-3 text-muted-foreground" />
                {locked.name}
              </span>
              <span className="font-medium tabular-nums">
                {challenge.lockedValue}
                {locked.unit}
              </span>
            </li>
            <li className="flex justify-between">
              <span>Gravity</span>
              <span className="font-medium tabular-nums">
                {gravity} m/s²
              </span>
            </li>
          </ul>
        </div>

        {/* Find */}
        <div className="flex flex-col gap-1">
          <h3 className="text-xs font-semibold tracking-wider text-muted-foreground">
            FIND
          </h3>
          <p className="text-sm">
            The <span className="font-medium">{toFind.name.toLowerCase()}</span>{" "}
            that reaches the flag.
          </p>
        </div>

        {/* Result */}
        {result && (
          <div
            className={
              "rounded-xl border px-3 py-2 text-sm " +
              (result.hit
                ? "border-green-500/40 bg-green-500/10 text-green-600 dark:text-green-400"
                : "border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-400")
            }
          >
            {result.hit ? (
              <>🎯 Direct hit! +100 pts</>
            ) : (
              <>
                ❌ {result.error > 0 ? "Overshot" : "Fell short"} by{" "}
                {Math.abs(result.error).toFixed(1)} m
              </>
            )}
          </div>
        )}

        {result && (
          <Button className="h-10 rounded-2xl" onClick={onNext}>
            {result.hit ? "Next round" : "Skip to next round"}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

export default MissionCard;