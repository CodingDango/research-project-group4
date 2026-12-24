import { SimulationScene } from "./SimulationScene";
import type {
  Challenge,
  PhysicsState,
  PhysicsStatsSetter,
} from "@/types/types";
import { metersToPx, calculateRange, pxToMeters } from "@/lib/physics";
import p5 from "p5";
import { CONFIG } from "@/lib/config";
import type { MissionResult } from "@/lib/challenge";

export class OnePlayerScene extends SimulationScene {
  // 1-Player Game State
  public score = 0;
  public round = 1;
  public stateStatus: "aiming" | "flying" | "hit" | "miss" = "aiming";
  public errorDistance = 0; // in meters (+ for overshoot, - for undershoot)

  public challenge: Challenge | null = null;
  public onResult: ((result: MissionResult) => void) | null = null;

  private hasReported = false; // so we only report once per throw
  private lastHit: boolean | null = null; // only used to color the target

  constructor(p: p5, initialState: PhysicsState) {
    super(p, initialState);
  }

  public setChallenge(challenge: Challenge) {
    this.challenge = challenge;
    this.lastHit = null;
  }

  protected override reset() {
    super.reset();
    this.hasReported = false;
    this.lastHit = null;
  }

  // --- P1_Sim & P1_Check ---
  public override update(
    dt: number,
    state: PhysicsState,
    setStats: PhysicsStatsSetter,
  ) {
    super.update(dt, state, setStats);

    // Ball has landed: flight is over and we haven't reported it yet
    const landed =
      this.hasLaunched &&
      this.totalFlightTime > 0 &&
      this.simTime >= this.totalFlightTime;

    if (landed && !this.hasReported && this.challenge) {
      this.hasReported = true;

      const range = calculateRange(
        this.launchSnapshot.speed,
        this.launchSnapshot.angle,
        this.launchSnapshot.gravity,
        this.launchSnapshot.initialHeight,
      );
      const error = range - this.challenge.targetDistance;
      const hit = Math.abs(error) <= this.challenge.targetRadius;

      this.lastHit = hit;
      this.onResult?.({ hit, error }); // tell React
    }
  }

  // --- RENDER GAME OBJECTS ---
  protected override drawGameObjects(_state: PhysicsState) {
    if (!this.challenge) return;

    const p = this.p;

    const groundY = CONFIG.GROUND_Y;
    const targetX = this.ballStartX + metersToPx(this.challenge.targetDistance);
    const radiusPx = metersToPx(this.challenge.targetRadius);

    const color =
      this.lastHit === null ? "#38bdf8" : this.lastHit ? "#22c55e" : "#ef4444";
    const fillColor =
      this.lastHit === null
        ? "rgba(56, 189, 248, 0.35)"
        : this.lastHit
          ? "rgba(34, 197, 94, 0.5)"
          : "rgba(239, 68, 68, 0.45)";

    const poleH = 52;
    const poleW = 3;

    p.push();
    p.rectMode(p.CORNER);

    // 2. Pole: starts exactly at the ground line
    p.stroke("rgba(0, 0, 0, 0.35)");
    p.strokeWeight(1);
    p.fill("#f1f5f9");
    p.rect(targetX - poleW / 2, groundY - poleH, poleW, poleH);

    // 3. Flag: flat pennant attached to the top of the pole
    p.fill(color);
    p.stroke("rgba(0, 0, 0, 0.25)");
    p.triangle(
      targetX + poleW / 2,
      groundY - poleH,
      targetX + poleW / 2,
      groundY - poleH + 22,
      targetX + 26,
      groundY - poleH + 11,
    );

    // 4. Distance label, with a thin outline so it reads on any background
    p.textAlign(p.CENTER, p.BOTTOM);
    p.textSize(12);
    p.stroke("rgba(0, 0, 0)");
    p.strokeWeight(2);
    p.fill(255);
    p.text(
      `${this.challenge.targetDistance.toFixed(1)} m`,
      targetX + 3,
      groundY - poleH - 6,
    );

    // 1. Target zone: one flat rounded bar, top edge on the ground line
    p.fill(fillColor);
    p.stroke(color);
    p.strokeWeight(2);
    p.rect(targetX - radiusPx, groundY - 8, radiusPx * 2, 8, 6, 6, 0, 0);

    p.pop();
  }

  protected override drawBackground(_state: PhysicsState) {
    const p = this.p;
    const ctx = p.drawingContext as CanvasRenderingContext2D;
    const dark = this.currentTheme === "dark";
    const groundY = this.ballStartY + CONFIG.BALL_RADIUS / 2;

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
          skyBot: "#B8E2FF",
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
    const grad = ctx.createLinearGradient(0, groundY - 750, 0, groundY);
    grad.addColorStop(0, pal.skyTop);
    grad.addColorStop(1, pal.skyBot);
    ctx.fillStyle = grad;
    ctx.fillRect(
      left - 10,
      Math.min(top, groundY - 750) - 10,
      right - left + 20,
      groundY - Math.min(top, groundY - 750) + 10,
    );
    ctx.restore();

    p.noStroke();

    // 2. Sun / moon, barely moves with the camera
    const orbX = left + (p.width / ts) * 0.8 - this.cameraX * 0.02;
    const orbY = groundY - 260;
    const orbR = 23;

    p.fill(pal.orb);
    p.circle(orbX, orbY, orbR * 2);

    if (dark) {
      // Craters: offsets and sizes are fractions of the moon's radius,
      const craters = [
        { dx: -0.38, dy: -0.32, r: 0.24 },
        { dx: 0.32, dy: 0.38, r: 0.19 },

        { dx: 0.42, dy: -0.35, r: 0.14 },
        { dx: -0.46, dy: 0.28, r: 0.13 },

        { dx: 0.08, dy: 0.05, r: 0.08 },
        { dx: -0.16, dy: 0.44, r: 0.06 },
        { dx: 0.22, dy: -0.14, r: 0.05 },
        { dx: -0.55, dy: -0.05, r: 0.05 },
      ];

      p.fill("rgba(120, 130, 170, 0.35)");
      p.noStroke();
      for (const c of craters) {
        p.circle(orbX + c.dx * orbR, orbY + c.dy * orbR, c.r * orbR * 2);
      }
    }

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

    // 4. Clouds
    const cloudColor = dark ? "6681FF" : "rgba(255,255,255)";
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
      this.drawCloud(cx, cy, cloudColor);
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
      p.textSize(6);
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

  protected drawCloud(cx: number, cy: number, color: string) {
    this.p.noStroke();
    this.p.fill(color);
    this.p.rect(cx - 60, cy, 120, 45, 30); // wide bottom pill
    this.p.circle(cx, cy, 50); // smaller pill on top
  }
}
