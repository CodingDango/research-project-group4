import p5 from "p5";
import {
  getPhysicsAtTime,
  calculateFlightTime,
  calculateRange,
  calculateMaxHeight,
  metersToPx,
  pxToMeters,
} from "@/lib/physics";
import type {
  PhysicsState,
  PhysicsStatsSetter,
  Theme,
  ThemeColors,
} from "@/types/types";
import { CONFIG } from "@/lib/config";

export class SimulationScene {
  protected p: p5;

  // layout
  protected virtualW = 800;
  protected scale = 1;
  protected canvasW = 0;
  protected canvasH = 0;

  // Physics
  protected ballStartX = 60;
  protected ballStartY = this.getBallStartY(0);
  protected simTime = 0;
  protected totalFlightTime = 0;
  protected isFiring = false;
  protected hasLaunched = false;
  protected hasReachedApex = false;
  protected lastResetBallCount = 0;
  protected lastLaunchCount = 0;

  // camera
  protected cameraX = 0;
  protected cameraY = 0;
  protected lastResetCameraCount = 0;
  protected zoom = 1;
  protected lastZoom = 1;
  protected isDragging = false;
  protected isScrubbingBall = false;
  protected lastTouchX = 0;
  protected lastTouchY = 0;
  protected pointerOnCanvas = false;
  private canvasEl: HTMLCanvasElement | null = null;

  // Ball State
  protected ball = {
    x: this.ballStartX,
    y: CONFIG.GROUND_Y - CONFIG.BALL_RADIUS / 2,
    vx: 0,
    vy: 0,
  };
  protected trail: { x: number; y: number }[] = [];

  // Environment
  protected nextCloudX = 0;
  protected clouds: { x: number; y: number }[] = [];
  protected currentHeight = 0;
  protected lastStatsTime = 0;

  // Snapshot of variables when ball was launched
  protected launchSnapshot: {
    speed: number;
    angle: number;
    gravity: number;
    initialHeight: number;
  };

  // theme
  protected currentTheme: Theme = "dark";

  constructor(p: p5, initialState: PhysicsState) {
    this.p = p;
    this.currentTheme = localStorage.getItem("vite-ui-theme") as Theme;
    this.launchSnapshot = this.snapshot(initialState);
    this.p.randomSeed(CONFIG.CLOUD_SEED);
  }

  public setTheme(theme: Theme) {
    this.currentTheme = theme;
  }

  public getTheme(key: keyof ThemeColors) {
    const theme = CONFIG.COORDINATE_COLORS[this.currentTheme]
      ? this.currentTheme
      : "dark";
    return CONFIG.COORDINATE_COLORS[theme][key];
  }

  protected snapshot(state: PhysicsState) {
    return {
      speed: state.speed,
      angle: state.angle,
      gravity: state.gravity,
      initialHeight: state.initialHeight,
    };
  }

  private onPointerDown = () => {
    this.pointerOnCanvas = true;
    console.log("pointer down on canvas");
  };
  private onPointerUp = () => {
    this.pointerOnCanvas = false;
    console.log("pointer not on canvas");
  };

  public attachPointerListeners(canvas: HTMLCanvasElement) {
    console.log("attaching to", canvas);
    this.canvasEl = canvas;
    canvas.addEventListener("pointerdown", this.onPointerDown);
    window.addEventListener("pointerup", this.onPointerUp);
    window.addEventListener("pointercancel", this.onPointerUp);
  }

  public destroy() {
    this.canvasEl?.removeEventListener("pointerdown", this.onPointerDown);
    window.removeEventListener("pointerup", this.onPointerUp);
    window.removeEventListener("pointercancel", this.onPointerUp);
  }

  protected handleLaunch(state: PhysicsState) {
    if (state.launchCount == this.lastLaunchCount) return;

    this.lastLaunchCount = state.launchCount;

    if (this.hasLaunched || state.isPaused) return;

    const { speed, angle, gravity, initialHeight } = state;
    this.totalFlightTime = calculateFlightTime(
      speed,
      angle,
      gravity,
      initialHeight,
    );
    this.simTime = 0;
    this.isFiring = true;
    this.hasLaunched = true;
    this.launchSnapshot = this.snapshot(state);
  }

  protected reset() {
    this.ball.x = this.ballStartX;
    this.ball.y = this.getBallStartY(this.launchSnapshot.initialHeight);
    this.ball.vx = 0;
    this.ball.vy = 0;
    this.trail = [];
    this.isFiring = false;
    this.hasLaunched = false;
    this.hasReachedApex = false;
    this.clouds = [];
    this.nextCloudX = 0;
    this.currentHeight = 0;
    this.totalFlightTime = 0;
    this.simTime = 0;
    this.p.randomSeed(CONFIG.CLOUD_SEED);
  }

  protected handleZoom(state: PhysicsState) {
    this.zoom = Math.min(
      Math.max(state.zoom, CONFIG.MIN_ZOOM),
      CONFIG.MAX_ZOOM,
    );

    if (this.zoom === this.lastZoom) return;

    const p = this.p;
    const oldZoom = this.lastZoom;
    const newZoom = this.zoom;

    // 1. Find the point in the world that is currently at the center of the screen
    const viewW = p.width / (this.scale * oldZoom);
    const viewH = p.height / (this.scale * oldZoom);
    const worldCenterX = this.cameraX + viewW / 2;
    const worldCenterY = this.cameraY + viewH / 2;

    // 2. Adjust camera so that exact same center point stays in the center
    const newViewW = p.width / (this.scale * newZoom);
    const newViewH = p.height / (this.scale * newZoom);
    this.cameraX = worldCenterX - newViewW / 2;
    this.cameraY = worldCenterY - newViewH / 2;

    // 3. Keep them in sync
    this.lastZoom = newZoom;
  }

  public update(dt: number, state: PhysicsState, setStats: PhysicsStatsSetter) {
    this.handleButtons(state);
    this.handleZoom(state);
    this.handleCanvasTouch();
    this.updateStats(state, setStats);

    if (!this.hasLaunched) {
      this.ball.y = this.ballStartY - metersToPx(state.initialHeight);
    }

    if (!this.isFiring || state.isPaused) return;

    this.simTime += dt * CONFIG.SIM_SPEED;

    if (this.simTime >= this.totalFlightTime) {
      this.simTime = this.totalFlightTime;
      this.isFiring = false;
      this.ball.vy = -this.launchSnapshot.speed;
    }

    const phys = getPhysicsAtTime(
      this.simTime,
      this.launchSnapshot.speed,
      this.launchSnapshot.angle,
      this.launchSnapshot.gravity,
      this.launchSnapshot.initialHeight,
    );

    this.ball.x = this.ballStartX + metersToPx(phys.x);
    this.ball.y = this.ballStartY - metersToPx(phys.y);
    this.ball.vx = metersToPx(phys.vx);
    this.ball.vy = metersToPx(-phys.vy);

    this.trail.push({ x: this.ball.x, y: this.ball.y });
  }

  public render(state: PhysicsState) {
    const p = this.p;
    p.clear();
    p.push();

    this.setupCamera();

    this.drawBackground(state);
    this.drawTrail(state);
    this.drawGameObjects(state);
    this.drawBall();

    p.pop();
    this.drawHUD();
  }

  protected drawBackground(_state: PhysicsState) {}

  protected drawGameObjects(_state: PhysicsState) {}

  protected handleButtons(state: PhysicsState) {
    if (state.resetBallCount !== this.lastResetBallCount) {
      this.lastResetBallCount = state.resetBallCount;
      this.reset();
    }

    if (state.resetCameraCount !== this.lastResetCameraCount) {
      this.lastResetCameraCount = state.resetCameraCount;
      this.lastZoom = 1;
      this.zoom = 1;
      this.centerCameraOnBall();
    }

    this.handleLaunch(state);
  }

  protected centerCameraOnBall() {
    const totalScale = this.scale * this.zoom;
    const visibleWorldWidth = this.canvasW / totalScale;
    const visibleWorldHeight = this.canvasH / totalScale;

    this.cameraX = this.ballStartX - visibleWorldWidth / 4; // 25% left of the screen
    this.cameraY = this.ballStartY - visibleWorldHeight / 1.5; // value works out near bottom edge;
  }

  public updateDimensions(w: number, h: number) {
    const isMobile = w < 600;
    this.virtualW = isMobile ? 400 : 750;
    this.scale = w / this.virtualW;
    this.canvasW = w;
    this.canvasH = h;
    this.centerCameraOnBall();
    return { w, h };
  }

  protected setupCamera() {
    const p = this.p;
    const totalScale = this.scale * this.zoom;
    p.scale(totalScale);
    p.translate(-this.cameraX, -this.cameraY);
  }

  protected scrubTrajectory(worldMouseX: number) {
    const { speed, angle, gravity, initialHeight } = this.launchSnapshot;
    const rad = (angle * Math.PI) / 180;
    const v0x = speed * Math.cos(rad);
    if (v0x <= 0) return;

    // Time = Distance / Speed
    const draggedMetersX = pxToMeters(worldMouseX - this.ballStartX);
    const targetTime = draggedMetersX / v0x;

    this.simTime = Math.max(0, Math.min(this.totalFlightTime, targetTime));
    this.isFiring = false;

    // Move ball
    const phys = getPhysicsAtTime(
      this.simTime,
      speed,
      angle,
      gravity,
      initialHeight,
    );
    this.ball.x = this.ballStartX + metersToPx(phys.x);
    this.ball.y = this.ballStartY - metersToPx(phys.y);
    this.ball.vx = metersToPx(phys.vx);
    this.ball.vy = metersToPx(-phys.vy);
  }

  protected handleCanvasTouch() {
    const p = this.p;

    if (!p.mouseIsPressed || !this.pointerOnCanvas) {
      this.isDragging = false;
      this.isScrubbingBall = false;
      return;
    }

    if (
      p.mouseX < 0 ||
      p.mouseX > p.width ||
      p.mouseY < 0 ||
      p.mouseY > p.height
    ) {
      this.isDragging = false;
      this.isScrubbingBall = false;
      return;
    }

    const totalScale = this.scale * this.zoom || 1;
    const worldMouseX = this.cameraX + p.mouseX / totalScale;
    const worldMouseY = this.cameraY + p.mouseY / totalScale;

    if (!this.isDragging) {
      this.isDragging = true;
      this.lastTouchX = p.mouseX;
      this.lastTouchY = p.mouseY;

      // Did user touch the ball?
      const dx = worldMouseX - this.ball.x;
      const dy = worldMouseY - this.ball.y;
      if (dx * dx + dy * dy < 900) {
        this.isScrubbingBall = true;
      }
      return;
    }
    if (this.isScrubbingBall) {
      this.scrubTrajectory(worldMouseX);
    } else {
      const dx = p.mouseX - this.lastTouchX;
      const dy = p.mouseY - this.lastTouchY;
      this.lastTouchX = p.mouseX;
      this.lastTouchY = p.mouseY;

      this.panCamera(dx, dy, totalScale);
    }
  }

  protected panCamera(dx: number, dy: number, totalScale: number) {
    if (dx === 0 && dy === 0) return;
    this.cameraX -= dx / totalScale;
    this.cameraY -= dy / totalScale;
  }

  protected drawAimingTrajectory(state: PhysicsState) {
    const p = this.p;
    const launch = this.hasLaunched ? this.launchSnapshot : state;
    const { speed, angle, gravity, initialHeight } = launch;

    const duration = calculateFlightTime(speed, angle, gravity, initialHeight);
    if (duration <= 0) return;

    p.noFill();
    p.stroke(`${this.getTheme("ball")}40`);
    p.strokeWeight(3);

    const STEPS = 120;
    p.beginShape();
    for (let i = 0; i <= STEPS; i++) {
      const t = (i / STEPS) * duration;
      const pos = getPhysicsAtTime(t, speed, angle, gravity, initialHeight);
      p.vertex(
        this.ballStartX + metersToPx(pos.x),
        this.ballStartY - metersToPx(pos.y),
      );
    }
    p.endShape();
  }

  protected getWorldMouse() {
    const totalScale = this.scale * this.zoom || 1;
    return {
      x: this.cameraX + this.p.mouseX / totalScale,
      y: this.cameraY + this.p.mouseY / totalScale,
    };
  }

  protected drawTrail(state: PhysicsState) {
    if (this.simTime <= 0) return;

    const p = this.p;
    const launch = this.hasLaunched ? this.launchSnapshot : state;
    const { speed, angle, gravity, initialHeight } = launch;
    if (speed <= 0 || gravity <= 0) return;

    p.noFill();
    p.stroke(this.getTheme("ball"));
    p.strokeWeight(3);

    const STEPS = 40;

    p.beginShape();
    for (let i = 0; i <= STEPS; i++) {
      const t = (i / STEPS) * this.simTime;
      const phys = getPhysicsAtTime(t, speed, angle, gravity, initialHeight);

      p.vertex(
        this.ballStartX + metersToPx(phys.x),
        this.ballStartY - metersToPx(phys.y),
      );
    }
    p.endShape();
  }

  protected getBallStartY(initialHeight: number) {
    return CONFIG.GROUND_Y - CONFIG.BALL_RADIUS / 2 - metersToPx(initialHeight);
  }

  protected drawBall() {
    const p = this.p;
    p.fill(this.getTheme("ball"));
    p.stroke(this.getTheme("ballBorder"));
    p.strokeWeight(2);
    p.circle(this.ball.x, this.ball.y, CONFIG.BALL_RADIUS);
  }

  protected drawHUD() {
    const p = this.p;
    p.fill(this.getTheme("hudText"));
    p.noStroke();
    p.textSize(16);
    p.text(`${p.frameRate().toFixed(0)} FPS`, 10, 25);
  }

  protected updateStats(state: PhysicsState, setStats: PhysicsStatsSetter) {
    const p = this.p;
    const values = this.isFiring ? this.launchSnapshot : state;
    const velocity =
      pxToMeters(Math.hypot(this.ball.vx, this.ball.vy)) *
      Math.sign(-this.ball.vy);

    const formulaRange = calculateRange(
      values.speed,
      values.angle,
      values.gravity,
      values.initialHeight,
    );
    const formulaMaxHeight = calculateMaxHeight(
      values.speed,
      values.angle,
      values.gravity,
      values.initialHeight,
    );
    const airTime = calculateFlightTime(
      values.speed,
      values.angle,
      values.gravity,
      values.initialHeight,
    );

    if (p.millis() - this.lastStatsTime > 100) {
      this.lastStatsTime = p.millis();
      setStats({
        maxHeight: formulaMaxHeight,
        range: formulaRange,
        velocity,
        airTime,
      });
    }
  }

  protected drawVectorArrows(state: PhysicsState) {
    const p = this.p;
    const velocityArrowDx = !this.hasLaunched
      ? metersToPx(state.speed * p.cos(state.angle))
      : this.ball.vx;

    const velocityArrowDy = !this.hasLaunched
      ? metersToPx(-state.speed * p.sin(state.angle))
      : this.ball.vy;

    this.drawArrow(
      this.ball.x,
      this.ball.y,
      velocityArrowDx,
      velocityArrowDy,
      this.getTheme("ball"),
    );
  }

  protected drawArrow(
    x1: number,
    y1: number,
    dx: number,
    dy: number,
    color: string,
  ) {
    const p = this.p;
    const len = Math.hypot(dx, dy);
    if (len < 1) return;

    const x2 = x1 + dx;
    const y2 = y1 + dy;
    const head = Math.min(len * 0.4, 20);

    p.stroke(color);
    p.strokeWeight(3);
    p.line(x1, y1, x2, y2);

    p.push();
    p.translate(x2, y2);
    p.rotate(p.atan2(dy, dx));
    p.fill(color);
    p.noStroke();
    p.triangle(10, 0, -head, -head / 2, -head, head / 2);
    p.pop();
  }

  protected drawDashedLine(x1: number, y1: number, x2: number, y2: number) {
    const p = this.p;
    const len = Math.hypot(x2 - x1, y2 - y1);
    if (len === 0) return;
    const ux = (x2 - x1) / len;
    const uy = (y2 - y1) / len;

    for (let d = 0; d < len; d += CONFIG.DASH_LENGTH + CONFIG.DASH_GAP) {
      const end = Math.min(d + CONFIG.DASH_LENGTH, len);
      p.line(x1 + ux * d, y1 + uy * d, x1 + ux * end, y1 + uy * end);
    }
  }
}
