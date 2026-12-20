import {
  getPhysicsAtTime,
  calculateFlightTime,
  calculateRange,
  calculateMaxHeight,
  metersToPx,
  calculateApexTime,
} from "@/lib/physics";
import { SimulationScene } from "./SimulationScene";
import type { PhysicsState } from "@/types/types";
import { CONFIG } from "@/lib/config";

export class CoordinateScene extends SimulationScene {
  protected override drawGameObjects(state: PhysicsState) {
    this.drawVectorArrows(state);
    this.drawApexIndicator(state);
    this.drawRangeIndicator(state);
    this.drawApexInspectionPoint(state);
    this.drawFloatingBadge(state);
  }

  protected override drawBackground(_state: PhysicsState): void {
    this.drawCoordinateGrid();
  }

  protected drawCoordinateGrid() {
    const p = this.p;
    p.background(this.getTheme("gridBg"));

    const gridStepMeters = CONFIG.GRID_STEP;
    const gridStepPx = metersToPx(gridStepMeters);

    const originX = this.ballStartX;
    const originY = this.ballStartY;

    const totalScale = this.scale * this.zoom || 1;
    const visibleW = p.width / totalScale;
    const visibleH = p.height / totalScale;

    const visibleLeft = this.cameraX - 100;
    const visibleRight = this.cameraX + visibleW + 100; // <-- Now accounts for zoom!
    const visibleTop = this.cameraY - 100;
    const visibleBottom = this.cameraY + visibleH + 100; // <-- Now accounts for zoom!

    // GRID LINES
    p.stroke(this.getTheme("gridLines"));
    p.strokeWeight(CONFIG.GRID[this.currentTheme]?.gridLineStroke);

    // Vertical lines across the whole visible screen
    const startX =
      originX - Math.ceil((originX - visibleLeft) / gridStepPx) * gridStepPx;
    for (let x = startX; x < visibleRight; x += gridStepPx) {
      p.line(x, visibleTop, x, visibleBottom);
    }

    // Horizontal lines across the whole visible screen
    const startY =
      originY - Math.ceil((originY - visibleTop) / gridStepPx) * gridStepPx;
    for (let y = startY; y < visibleBottom; y += gridStepPx) {
      p.line(visibleLeft, y, visibleRight, y);
    }

    // X AND Y AXIS
    p.stroke(this.getTheme("gridAxis"));
    p.strokeWeight(2);

    // X-Axis
    p.line(visibleLeft, originY, visibleRight, originY);

    // Y-Axis
    p.line(originX, visibleTop, originX, visibleBottom);
  }

  protected drawFloatingBadge(state: PhysicsState) {
    const p = this.p;

    // 1. Get current values from the active snapshot or state
    const launch = this.hasLaunched ? this.launchSnapshot : state;
    const phys = getPhysicsAtTime(
      this.simTime,
      launch.speed,
      launch.angle,
      launch.gravity,
      launch.initialHeight,
    );

    const speed = Math.hypot(phys.vx, phys.vy);
    const speedSign = Math.sign(phys.vy) == 1 ? "" : "-";
    const label = `x: ${phys.x.toFixed(1)}m y: ${phys.y.toFixed(1)}m`;
    const speedLabel = `t = ${this.simTime.toFixed(2)}s, v = ${speedSign}${speed.toFixed(1)} m/s`;

    p.push();
    p.textSize(10);
    p.textAlign(p.CENTER, p.CENTER);

    // Position it floating right above this.ball
    const boxW = Math.max(p.textWidth(label), p.textWidth(speedLabel)) + 14;
    const boxH = 30;
    const boxX = this.ball.x;
    const boxY = this.ball.y - CONFIG.BALL_RADIUS - 22;

    p.fill(this.getTheme("badgeBg"));
    p.stroke(this.getTheme("badgeOutline"));
    p.strokeWeight(1);
    p.rectMode(p.CENTER);
    p.rect(boxX, boxY, boxW, boxH, 5);

    // Text inside the badge
    p.noStroke();
    p.fill(255);
    p.text(label, boxX, boxY - 5);
    p.fill(this.getTheme("badgeSecondaryText"));
    p.text(speedLabel, boxX, boxY + 6);

    p.pop();
  }

  protected drawApexInspectionPoint(state: PhysicsState) {
    const p = this.p;
    const launch = this.hasLaunched ? this.launchSnapshot : state;
    const duration = calculateFlightTime(
      launch.speed,
      launch.angle,
      launch.gravity,
      launch.initialHeight,
    );

    if (duration <= 0) return;

    const mouse = this.getWorldMouse();
    const t = calculateApexTime(launch.speed, launch.angle, launch.gravity);
    const phys = getPhysicsAtTime(
      t,
      launch.speed,
      launch.angle,
      launch.gravity,
      launch.initialHeight,
    );

    const px = this.ballStartX + metersToPx(phys.x);
    const py = this.ballStartY - metersToPx(phys.y);

    const dx = (mouse.x - px) ** 2;
    const dy = (mouse.y - py) ** 2;
    const distToMouse = dx + dy;
    const reach = 144; // 12^2 so about 12 pixels range;
    const isHovered = distToMouse < reach;

    if (
      (isHovered && p.mouseIsPressed) ||
      (this.isScrubbingBall && dx < reach)
    ) {
      this.simTime = t;
      this.hasLaunched = true;
      this.launchSnapshot = this.snapshot(state);

      // Snap coords
      this.ball.x = px;
      this.ball.y = py;
      this.ball.vx = metersToPx(phys.vx);
      this.ball.vy = metersToPx(-phys.vy);
    }

    // draw the point
    p.push();
    p.fill(this.getTheme("point"));
    p.stroke(this.getTheme("pointOutline"));
    p.strokeWeight(1);
    p.circle(px, py, isHovered ? 11 : 8);
    p.pop();
  }

  protected drawRangeIndicator(state: PhysicsState) {
    const p = this.p;
    const launch = this.hasLaunched ? this.launchSnapshot : state;
    const range = calculateRange(
      launch.speed,
      launch.angle,
      launch.gravity,
      launch.initialHeight,
    );
    if (range <= 0) return;

    const startX = this.ballStartX;
    const endX = this.ballStartX + metersToPx(range);
    const y = CONFIG.GROUND_Y + CONFIG.GRID_STEP;
    const tick = 6;

    p.stroke(this.getTheme("rangeLine"));
    p.strokeWeight(2);
    this.drawDashedLine(startX, y, endX, y);
    p.line(startX, y - tick, startX, y + tick);
    p.line(endX, y - tick, endX, y + tick);

    p.noStroke();
    p.fill(this.getTheme("rangeLine"));
    p.textSize(12);
    p.textAlign(p.CENTER, p.TOP);
    p.text(`range = ${range.toFixed(2)} m`, (startX + endX) / 2, y + tick + 4);
  }

  protected drawApexIndicator(state: PhysicsState) {
    const p = this.p;
    const launch = this.hasLaunched ? this.launchSnapshot : state;

    const tApex = calculateApexTime(launch.speed, launch.angle, launch.gravity);
    const apex = getPhysicsAtTime(
      tApex,
      launch.speed,
      launch.angle,
      launch.gravity,
      launch.initialHeight,
    );

    const apexX = this.ballStartX + metersToPx(apex.x);
    const apexY = this.ballStartY - metersToPx(apex.y);

    p.stroke(this.getTheme("apexLine"));
    p.strokeWeight(2);
    this.drawDashedLine(apexX, this.ballStartY, apexX, apexY);

    p.fill(this.getTheme("apexLine"));
    p.noStroke();
    p.circle(apexX, apexY, 6);
    p.textSize(12);
    p.textAlign(p.CENTER, p.CENTER);
    p.text(`max height = ${apex.y.toFixed(2)} m`, apexX, apexY - 32);
  }
}
