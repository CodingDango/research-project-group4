import p5 from "p5";
import { useEffect, useRef } from "react";
import { SimulationScene } from "@/components/simulation/SimulationScene";
import type {
  PhysicsMode,
  PhysicsState,
  PhysicsStatsSetter,
} from "@/types/types";
import { useTheme } from "../providers/theme-provider";
import { resolveTheme } from "@/lib/utils";
import { OnePlayerScene } from "./OnePlayerScene";
import { CoordinateScene } from "./CoordinateScene";

function PhysicsCanvas({
  physicsState,
  physicsMode,
  setStats,
}: {
  physicsState: PhysicsState;
  physicsMode: PhysicsMode;
  setStats: PhysicsStatsSetter;
}) {
  const renderRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef(physicsState);
  const setStatsRef = useRef(setStats);
  const simulationRef = useRef<SimulationScene>(null);
  const { theme } = useTheme();

  useEffect(() => {
    stateRef.current = physicsState;
  }, [physicsState]);

  useEffect(() => {
    setStatsRef.current = setStats;
  }, [setStats]);

  useEffect(() => {
    simulationRef.current?.setTheme(resolveTheme(theme));
  }, [theme]);

  useEffect(() => {
    const container = renderRef.current;
    if (!container) return;
    container.innerHTML = "";

    let scene: SimulationScene;
    let p5Instance: p5;

    const sketch = (p: p5) => {
      p5Instance = p;

      p.setup = () => {
        if (physicsMode == "1-player") {
          scene = new OnePlayerScene(p, stateRef.current);
        } else if (physicsMode == "2-player") {
          scene = new OnePlayerScene(p, stateRef.current);
        } else if (physicsMode == "coordinate") {
          scene = new CoordinateScene(p, stateRef.current);
        }

        simulationRef.current = scene;

        const width = container.clientWidth || window.innerWidth;
        const height = container.clientHeight || window.innerHeight;

        const { w, h } = scene.updateDimensions(width, height);
        p.createCanvas(w, h);
        p.angleMode(p.DEGREES);
      };

      p.draw = () => {
        const dt = Math.min(p.deltaTime / 1000, 0.05);
        scene.update(dt, stateRef.current, setStatsRef.current);
        scene.render(stateRef.current);
      };
    };

    const instance = new p5(sketch, container);

    // ResizeObserver watches the actual container div dimensions
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0 && scene && p5Instance) {
          const { w, h } = scene.updateDimensions(width, height);
          p5Instance.resizeCanvas(w, h);
        }
      }
    });

    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      instance.remove();
      container.innerHTML = "";
    };
  }, [physicsMode]);

  return (
    // [&>canvas]:block prevents the 4px baseline inline gap
    <div
      ref={renderRef}
      className="w-full h-full select-none touch-none overflow-hidden [&>canvas]:block"
    />
  );
}

export default PhysicsCanvas;
