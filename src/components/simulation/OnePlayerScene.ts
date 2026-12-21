import { SimulationScene } from "./SimulationScene";
import type { PhysicsState, PhysicsStatsSetter } from "@/types/types";
import { metersToPx, calculateRange, pxToMeters } from "@/lib/physics";
import p5 from "p5";
import { CONFIG } from "@/lib/config";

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

  public nextCloudX = 0;
  public clouds: { x: number; y: number }[] = [];

  constructor(p: p5, initialState: PhysicsState) {
    super(p, initialState);
    this.initRound();
  }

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
      this.launchSnapshot.initialHeight,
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
  protected override drawBackground(_state: PhysicsState) {
    const p = this.p;
    const ctx = p.drawingContext as CanvasRenderingContext2D;
    const dark = this.currentTheme === "dark";
    const groundY = this.ballStartY + CONFIG.BALL_RADIUS / 2

    // Visible area in world coordinates (we're inside the camera transform)
    const ts = this.scale * this.zoom || 1;
    const left = this.cameraX;
    const right = left + p.width / ts;
    const top = this.cameraY;
    const bottom = top + p.height / ts;

    const pal = dark
      ? {
          skyTop: "#070b1f",
          skyBot: "#1e2a5a",
          hillFar: "#19224a",
          hillNear: "#121a3a",
          ground: "#10201a",
          stripe: "#17291f",
          line: "#2f4a3a",
          text: "#8aa89a",
          orb: "#e8ecff",
        }
      : {
          skyTop: "#5fb4f5",
          skyBot: "#e3f4ff",
          hillFar: "#a5d6ab",
          hillNear: "#83c28e",
          ground: "#5aa469",
          stripe: "#63ad72",
          line: "#3f7d4c",
          text: "#ffffff",
          orb: "#fff3b0",
        };

    // 1. Sky (gradient is fixed to world altitude, so it darkens as you go up)
    ctx.save();
    const grad = ctx.createLinearGradient(0, groundY - 1500, 0, groundY);
    grad.addColorStop(0, pal.skyTop);
    grad.addColorStop(1, pal.skyBot);
    ctx.fillStyle = grad;
    ctx.fillRect(
      left - 10,
      Math.min(top, groundY - 1500) - 10,
      right - left + 20,
      groundY - Math.min(top, groundY - 1500) + 10,
    );
    ctx.restore();

    p.noStroke();

    // 2. Sun / moon, barely moves with the camera
    const orbX = left + (p.width / ts) * 0.8 - this.cameraX * 0.02;
    const orbY = groundY - 260;
    p.fill(pal.orb);
    p.circle(orbX, orbY, 46);

    // 3. Parallax hills (f = 0: glued to the screen, f = 1: glued to the world)
    const drawHills = (f: number, base: number, amp: number, color: string) => {
      p.fill(color);
      p.beginShape();
      p.vertex(left - 20, groundY);
      for (let x = left - 20; x <= right + 20; x += 20) {
        const s = x - this.cameraX * (1 - f);
        const y =
          groundY -
          base -
          Math.sin(s * 0.004) * amp -
          Math.sin(s * 0.011) * amp * 0.35;
        p.vertex(x, y);
      }
      p.vertex(right + 20, groundY);
      p.endShape(p.CLOSE);
    };
    drawHills(0.25, 70, 40, pal.hillFar);
    drawHills(0.5, 30, 22, pal.hillNear);

    // 4. Clouds (deterministic, so they don't touch p.random's seed)
    p.fill(dark ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.85)");
    const cloudF = 0.35;
    const spacing = 260;
    const first =
      Math.floor((left - this.cameraX * (1 - cloudF)) / spacing) - 1;
    const last = Math.ceil((right - this.cameraX * (1 - cloudF)) / spacing) + 1;
    for (let i = first; i <= last; i++) {
      const cx = i * spacing + this.cameraX * (1 - cloudF);
      const cy =
        groundY -
        170 -
        (Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1) * 140;
      p.ellipse(cx, cy, 70, 24);
      p.ellipse(cx + 22, cy - 8, 44, 22);
      p.ellipse(cx - 24, cy - 4, 40, 18);
    }

    // 5. Ground
    p.fill(pal.ground);
    p.rect(
      left - 10,
      groundY,
      right - left + 20,
      Math.max(bottom - groundY, 0) + 10,
    );

    // 6. Distance markers every 10 m, starting at the launch point
    const mLeft = Math.max(
      0,
      Math.floor(pxToMeters(left - this.ballStartX) / 10) * 10,
    );
    const mRight = Math.ceil(pxToMeters(right - this.ballStartX) / 10) * 10;

    p.textAlign(p.CENTER, p.TOP);
    p.textSize(11);
    for (let m = mLeft; m <= mRight; m += 10) {
      const x = this.ballStartX + metersToPx(m);
      // alternating stripes make speed feel visible while panning
      if ((m / 10) % 2 === 0) {
        p.fill(pal.stripe);
        p.rect(x, groundY, metersToPx(10), Math.max(bottom - groundY, 0) + 10);
      }
      p.stroke(pal.line);
      p.strokeWeight(1);
      p.textSize(6)
      p.line(x, groundY, x, groundY + 10);
      p.noStroke();
      p.fill(pal.text);
      p.text(`${m}m`, x, groundY + 14);
    }

    // Ground edge line
    p.stroke(pal.line);
    p.strokeWeight(2);
    p.line(left - 10, groundY, right + 10, groundY);
    p.noStroke();
  }

  protected spawnCloudsUpTo(limit: number) {
    while (this.nextCloudX < limit) {
      this.clouds.push({ x: this.nextCloudX, y: this.p.random(-20, 20) });
      this.nextCloudX += this.p.random(150, 350); // random gap to the next cloud
    }
  }

  protected drawCloud(cx: number, cy: number) {
    this.p.noStroke();
    this.p.fill(255);
    this.p.rect(cx - 60, cy, 120, 45, 30); // wide bottom pill
    this.p.circle(cx, cy, 50); // smaller pill on top
  }
}
