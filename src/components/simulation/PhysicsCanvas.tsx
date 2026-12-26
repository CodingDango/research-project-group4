import p5 from "p5";
import { useEffect, useRef } from "react";
import { SimulationScene } from "@/components/simulation/SimulationScene";

import { useTheme } from "../providers/theme-provider";
import { resolveTheme } from "@/lib/utils";
import { OnePlayerScene } from "./OnePlayerScene";
import { CoordinateScene } from "./CoordinateScene";
import type { useSimulatorState } from "@/hooks/useSimulatorState";

function PhysicsCanvas({ sim }: { sim: ReturnType<typeof useSimulatorState> }) {
  const renderRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef(sim.physicsState);
  const setStatsRef = useRef(sim.setPhysicsStats);
  const simulationRef = useRef<SimulationScene>(null);
  const { physicsMode, setScene, handleResult, challenge } = sim;
  const { theme } = useTheme();

  const challengeRef = useRef(challenge);
  const handleResultRef = useRef(handleResult);
  const setSceneRef = useRef(setScene);

  useEffect(() => {
    challengeRef.current = challenge;
    if (simulationRef.current instanceof OnePlayerScene) {
      simulationRef.current.setChallenge(challenge);
    }
  }, [challenge]);

  useEffect(() => {
    handleResultRef.current = handleResult;
  }, [handleResult]);

  useEffect(() => {
    setSceneRef.current = setScene;
  }, [setScene]);

  useEffect(() => {
    stateRef.current = sim.physicsState;
  }, [sim.physicsState]);

  useEffect(() => {
    setStatsRef.current = sim.setPhysicsStats;
  }, [sim.setPhysicsStats]);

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
          const onePlayerScene = new OnePlayerScene(p, stateRef.current);
          if (challengeRef.current) {
            onePlayerScene.setChallenge(challengeRef.current);
          }
          onePlayerScene.onResult = (res) => handleResultRef.current?.(res);
          scene = onePlayerScene;
        } else if (physicsMode == "2-player") {
          scene = new OnePlayerScene(p, stateRef.current);
        } else if (physicsMode == "coordinate") {
          scene = new CoordinateScene(p, stateRef.current);
        }

        simulationRef.current = scene;
        setSceneRef.current(scene); // Read from ref

        const width = container.clientWidth || window.innerWidth;
        const height = container.clientHeight || window.innerHeight;

        const { w, h } = scene.updateDimensions(width, height);
        const cnv = p.createCanvas(w, h);
        p.angleMode(p.DEGREES);

        scene.attachPointerListeners(cnv.elt as HTMLCanvasElement);
      };

      p.draw = () => {
        const dt = Math.min(p.deltaTime / 1000, 0.05);
        scene.update(dt, stateRef.current, setStatsRef.current);
        scene.render(stateRef.current);
      };
    };

    const instance = new p5(sketch, container);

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
      setSceneRef.current(null);
      simulationRef.current = null;
      container.innerHTML = "";
    };
  }, [physicsMode]);

  return (
    <div
      ref={renderRef}
      className="w-full h-full overflow-hidden [&>canvas]:block"
    />
  );
}

export default PhysicsCanvas;
