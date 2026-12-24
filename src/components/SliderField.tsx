import { Label } from "./ui/label";
import { Slider } from "./ui/slider";
import type { PhysicsState, PhysicsStateSetter } from "@/types/types";
import NumberInput from "./NumberInput";
import type { ReactNode } from "react";
import { cn } from "cn";

function SliderField({
  id,
  htmlFor,
  labelContent,
  min,
  max,
  physicsKey,
  physicsState,
  setState,
  disabled = false,
}: {
  id: string;
  htmlFor: string;
  labelContent: ReactNode;
  min: number;
  max: number;
  physicsKey: keyof PhysicsState;
  physicsState: PhysicsState;
  setState: PhysicsStateSetter;
  disabled?: boolean;
}) {
  const value: number = Number.isFinite(physicsState[physicsKey])
    ? (physicsState[physicsKey] as number)
    : 0;

  return (
    <div className={cn("flex flex-col gap-3", disabled && "opacity-60")}>
      <div className="w-full flex justify-between">
        <Label htmlFor={htmlFor}>{labelContent}</Label>
        <NumberInput
          id={`number-input-${id}`}
          min={min}
          max={max}
          value={value}
          disabled={disabled}
          onChange={(v) => setState(physicsKey, v)}
        />
      </div>
      <Slider
        id={`slider-input-${id}`}
        min={min}
        max={max}
        step={1}
        value={[value]}
        disabled={disabled}
        onValueChange={(values) => {
          const newValue = Array.isArray(values) ? values[0] : values;
          setState(physicsKey, newValue);
        }}
      />
    </div>
  );
}

export default SliderField;
