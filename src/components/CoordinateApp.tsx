import { useSimulatorState } from "@/hooks/useSimulatorState";
import SimulatorLayout from "./layout/SimulatorLayout";

function CoordinateApp() {
  const sim  = useSimulatorState();
  return <SimulatorLayout sim={sim} key={'coordinate'} mode="coordinate"/>
    
}

export default CoordinateApp;
