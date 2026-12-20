import { SimulationScene } from "./SimulationScene";
import type { PhysicsState, PhysicsStatsSetter } from "@/types/types";
import { metersToPx, calculateRange } from "@/lib/physics";
import p5 from "p5";

export interface Challenge {
  targetDistance: number; // in meters, e.g. 50
  targetRadius: number; // tolerance, e.g. 2.0 meters
  lockedType: "angle" | "speed";
  lockedValue: number; // e.g. 45 degrees or 30 m/s
}

export class OnePlayerScene extends SimulationScene {
  // 1-Player Game State
  public score = 0;
  public round = 1;
  public stateStatus: "aiming" | "flying" | "hit" | "miss" = "aiming";
  public errorDistance = 0; // in meters (+ for overshoot, - for undershoot)

  public currentChallenge!: Challenge;

  constructor(p: p5, initialState: PhysicsState) {
    super(p, initialState);
    this.initRound();
  }

  // --- OnePInit & P1_Challenge ---
  public initRound() {
    this.reset();
    this.stateStatus = "aiming";
    this.errorDistance = 0;

    // 1. Pick a random distance between 25m and 85m
    const targetDistance = Math.round((25 + Math.random() * 60) * 10) / 10;

    // 2. Randomly choose whether Angle or Speed is locked
    const lockedType = Math.random() > 0.5 ? "angle" : "speed";
    const lockedValue =
      lockedType === "angle"
        ? Math.random() > 0.5
          ? 45
          : 30 // standard angles
        : Math.round(20 + Math.random() * 20); // speed between 20 and 40 m/s

    this.currentChallenge = {
      targetDistance,
      targetRadius: 2.0, // ±2 meters tolerance for a hit
      lockedType,
      lockedValue,
    };
  }

  // --- P1_Sim & P1_Check ---
  public override update(
    dt: number,
    state: PhysicsState,
    setStats: PhysicsStatsSetter,
  ) {
    super.update(dt, state, setStats);

    // Track when flight starts
    if (this.isFiring && this.stateStatus === "aiming") {
      this.stateStatus = "flying";
    }

    // P1_Check: Ball lands when simTime reaches totalFlightTime
    if (this.stateStatus === "flying" && this.simTime >= this.totalFlightTime) {
      this.checkImpact();
    }
  }

  private checkImpact() {
    // Range achieved by the launch
    const achievedRange = calculateRange(
      this.launchSnapshot.speed,
      this.launchSnapshot.angle,
      this.launchSnapshot.gravity,
      this.launchSnapshot.initialHeight
    );

    // Error = where it landed - target position
    this.errorDistance = achievedRange - this.currentChallenge.targetDistance;

    // P1_Check: Does it hit target within tolerance?
    if (Math.abs(this.errorDistance) <= this.currentChallenge.targetRadius) {
      // P1_Win
      this.stateStatus = "hit";
      this.score += 100;
    } else {
      // P1_Miss
      this.stateStatus = "miss";
    }
  }

  // --- RENDER GAME OBJECTS ---
  protected override drawGameObjects(_state: PhysicsState) {
    const p = this.p;

    const targetX =
      this.ballStartX + metersToPx(this.currentChallenge.targetDistance);
    const targetY = this.ballStartY; // on the ground
    const radiusPx = metersToPx(this.currentChallenge.targetRadius);

    // 1. Draw Target Bullseye on the Ground
    p.push();
    p.rectMode(p.CENTER);

    // Outer Target Zone
    p.fill(
      this.stateStatus === "hit"
        ? "rgba(34, 197, 94, 0.4)"
        : "rgba(239, 68, 68, 0.3)",
    );
    p.stroke(this.stateStatus === "hit" ? "#22c55e" : "#ef4444");
    p.strokeWeight(2);
    p.rect(targetX, targetY, radiusPx * 2, 8, 4);

    // Target Flag / Pole
    p.stroke(255);
    p.line(targetX, targetY, targetX, targetY - 45);
    p.fill(this.stateStatus === "hit" ? "#22c55e" : "#ef4444");
    p.noStroke();
    p.triangle(
      targetX,
      targetY - 45,
      targetX,
      targetY - 25,
      targetX + 20,
      targetY - 35,
    );

    // Distance Label on Flag
    p.fill(255);
    p.textSize(12);
    p.textAlign(p.CENTER, p.BOTTOM);
    p.text(
      `${this.currentChallenge.targetDistance.toFixed(1)}m`,
      targetX,
      targetY - 50,
    );

    p.pop();

    // 2. Draw Result Banner if Ball Landed
    this.drawResultBanner();
  }

  private drawResultBanner() {
    const p = this.p;
    if (this.stateStatus === "aiming" || this.stateStatus === "flying") return;

    p.push();
    p.textAlign(p.CENTER, p.CENTER);
    p.textSize(18);

    if (this.stateStatus === "hit") {
      p.fill("#22c55e");
      p.text(`🎯 DIRECT HIT! (+100 pts)`, p.width / 2, 70);
    } else {
      const direction = this.errorDistance > 0 ? "Overshot" : "Fell Short";
      p.fill("#ef4444");
      p.text(
        `❌ MISSED! ${direction} by ${Math.abs(this.errorDistance).toFixed(1)}m`,
        p.width / 2,
        70,
      );
    }
    p.pop();
  }
}
