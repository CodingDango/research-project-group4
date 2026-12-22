import { useSimulatorState } from "@/hooks/useSimulatorState";
import SimulatorLayout from "./layout/SimulatorLayout";

function CoordinateApp() {
  const sim  = useSimulatorState('coordinate');
  return <SimulatorLayout sim={sim} key={'coordinate'}/>
    
}

export default CoordinateApp;
