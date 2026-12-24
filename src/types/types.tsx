export interface PhysicsState {
  angle: number;
  speed: number;
  gravity: number;
  isPaused: boolean;
  resetBallCount: number;
  launchCount: number;
  resetCameraCount: number;
  zoom: number;
  initialHeight: number;
}

export interface PhysicsStats {
  range: number;
  maxHeight: number;
  airTime: number;
  velocity: number;
}

export type PhysicsStatsSetter = React.Dispatch<
  React.SetStateAction<PhysicsStats>
>;

export type PhysicsStateSetter = (
  key: keyof PhysicsState,
  value: number | boolean,
) => void;

export interface ThemeColors {
  ball: string;
  ballBorder: string;
  apexLine: string;
  rangeLine: string;
  trajectory: string;
  gridText: string;
  badgeBg: string;
  badgeOutline: string;
  badgeSecondaryText: string;
  gridBg: string;
  gridLines: string;
  gridAxis: string;
  hudText: string;
  pointOutline: string;
  point: string;
}

export interface Challenge {
  targetDistance: number;
  targetRadius: number;
  lockedType: "angle" | "speed";
  lockedValue: number;
}

export type PhysicsValueKey = 'speed' | 'gravity' | 'angle';

export type PhysicsMode = "coordinate" | "1-player" | "2-player";

export type Theme = "light" | "dark";

export interface AppSelectItem {
  label: string;
  value: string;
}
