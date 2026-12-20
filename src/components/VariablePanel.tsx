import { Label } from "./ui/label";
import { Card, CardContent } from "./ui/card";
import SliderField from "./SliderField";
import NumberInput from "./NumberInput";
import type { PhysicsState, PhysicsStateSetter } from "@/types/types";
import type { JSX } from "react";

const VariablePanel = ({
  physicsState,
  setPhysicsState,
}: {
  physicsState: PhysicsState;
  setPhysicsState: PhysicsStateSetter;
}): JSX.Element => {
  return (
    <Card className="rounded-none border-0">
      <CardContent>
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-1">
            <h2 className="font-heading text-base leading-snug font-medium">
              Variable Panel
            </h2>
            <p className="text-sm text-muted-foreground">
              This is where you edit variables
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="flex flex-col gap-6">
              <SliderField
                id="speed"
                htmlFor="speed"
                labelText="Speed:"
                max={200}
                min={0}
                physicsKey="speed"
                physicsState={physicsState}
                setState={setPhysicsState}
              />
              <SliderField
                id="launch-angle"
                htmlFor="launch-angle"
                labelText="Launch Angle:"
                max={90}
                min={0}
                physicsKey="angle"
                physicsState={physicsState}
                setState={setPhysicsState}
              />
            </div>

            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <Label htmlFor="gravity">Gravity:</Label>
                <NumberInput
                  id="gravity"
                  min={0}
                  max={100}
                  value={physicsState["gravity"]}
                  onChange={(v) => setPhysicsState("gravity", v)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="initial-height">Initial Height:</Label>
                <NumberInput
                  id="initial-height"
                  min={0}
                  max={1000}
                  value={physicsState["initialHeight"]}
                  onChange={(v) => setPhysicsState("initialHeight", v)}
                />
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
export default VariablePanel;
