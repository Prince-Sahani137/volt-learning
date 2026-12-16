import type { Widget } from "@volt/schema";
import { ChargeSandbox } from "./ChargeSandbox";
import { CoulombGraph } from "./CoulombGraph";
import { FluxCanvas } from "./FluxCanvas";
import { ForceBalance } from "./ForceBalance";
import { GaussSheet } from "./GaussSheet";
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
    case "fluxCanvas":
      return <FluxCanvas widget={widget} onChange={onChange} />;
    case "gaussSheet":
      return <GaussSheet widget={widget} onChange={onChange} />;
    case "forceBalance":
      return <ForceBalance widget={widget} onChange={onChange} />;
  }
}
