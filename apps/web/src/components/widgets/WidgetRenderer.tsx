import type { Widget } from "@volt/schema";
import { ChargeSandbox } from "./ChargeSandbox";
import { CoulombGraph } from "./CoulombGraph";
import { VectorAdder } from "./VectorAdder";

export function WidgetRenderer({
  widget,
  onChange,
}: {
  widget: Widget;
  onChange: (metrics: Record<string, number>) => void;
}) {
  switch (widget.kind) {
    case "coulombGraph":
      return <CoulombGraph widget={widget} onChange={onChange} />;
    case "chargeSandbox":
      return <ChargeSandbox widget={widget} onChange={onChange} />;
    case "vectorAdder":
      return <VectorAdder widget={widget} onChange={onChange} />;
  }
}
