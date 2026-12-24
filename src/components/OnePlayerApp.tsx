import { useSimulatorState } from "@/hooks/useSimulatorState";
import { generateChallenge } from "@/lib/challenge";
import SimulatorLayout from "./layout/SimulatorLayout";
import MissionCard from "./MissionCard";

function OnePlayerApp() {
  const sim = useSimulatorState("1-player");

  const nextRound = () => {
    const challenge = generateChallenge();
    sim.setChallenge(challenge);
    sim.physicsStateSetter(challenge.lockedType, challenge.lockedValue);
    sim.setResult(null);
    sim.setRound((r) => r + 1);
    sim.physicsStateSetter(
      "resetBallCount",
      sim.physicsState.resetBallCount + 1,
    );
  };

  const missionCard = (
    <MissionCard
      challenge={sim.challenge}
      gravity={9.8}
      onNext={nextRound}
      result={sim.result}
      round={sim.round}
      score={sim.score}
      key={"mission-card"}
    />
  );

  // 2. Just pass challenge and handleResult as props into the layout
  return (
    <SimulatorLayout sim={sim} key={"1-player"} missionCard={missionCard} />
  );
}

export default OnePlayerApp;
