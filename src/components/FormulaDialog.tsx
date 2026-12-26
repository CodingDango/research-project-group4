import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { RiFormula as FormulaIcon } from "react-icons/ri";
import { Formula } from "./Formula";

const FORMULAS = [
  {
    name: "Time of flight",
    note: "How long the ball stays in the air (launch and landing at the same height).",
    tex: String.raw`t = \frac{2v\sin\theta}{g}`,
  },
  {
    name: "Range",
    note: "How far it lands horizontally.",
    tex: String.raw`R = \frac{v^2\sin 2\theta}{g}`,
  },
  {
    name: "Maximum height",
    note: "The highest point above the launch height.",
    tex: String.raw`H = \frac{v^2\sin^2\theta}{2g}`,
  },
];
export function FormulaDialog() {
  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button variant="outline" size="icon">
            <FormulaIcon />
          </Button>
        }
      />
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Review Formulas</DialogTitle>
          <DialogDescription>
            v = launch speed, θ = launch angle, g = gravity, h = initial height.
          </DialogDescription>
        </DialogHeader>

        <div className="flex max-h-[55dvh] flex-col gap-3 overflow-y-auto">
          {FORMULAS.map((f) => (
            <div key={f.name} className="rounded-lg border px-3 py-2">
              <h3 className="text-sm font-medium">{f.name}</h3>
              <p className="text-xs text-muted-foreground">{f.note}</p>
              <Formula tex={f.tex} />
            </div>
          ))}
        </div>

        <DialogFooter>
          <DialogClose render={<Button variant="outline">Exit</Button>} />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
