import { Input } from "./ui/input";

function NumberInput({
  id,
  value,
  min,
  max,
  onChange,
  className = "w-13 bg-secondary rounded-lg text-center",
  disabled = false,
}: {
  id: string;
  className?: string;
  value: number;
  min: number;
  max: number;
  disabled?: boolean;
  onChange?: (v: number) => void;
}) {
  return (
    <Input
      id={id}
      className={className || "w-13 bg-secondary rounded-lg text-center"}
      type="number"
      value={String(value)}
      min={min}
      max={max}
      disabled={disabled}
      onFocus={(e: React.FocusEvent<HTMLInputElement>) => {
        e.target.select();
      }}
      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
        const raw = e.target.value;
        const clamped = Math.max(min, Math.min(max, Number(raw)));
        onChange?.(clamped);
      }}
    />
  );
}

export default NumberInput;
