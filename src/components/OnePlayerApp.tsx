import { useSimulatorState } from "@/hooks/useSimulatorState";
import SimulatorLayout from "./layout/SimulatorLayout";

function OnePlayerApp() {
  const sim = useSimulatorState();
  
  return <SimulatorLayout mode="1-player" sim={sim} key={'1-player'}/>
}

export default OnePlayerApp;
