import type { Widget } from "@volt/schema";
import { CapacitorLab } from "./CapacitorLab";
import { ChargeSandbox } from "./ChargeSandbox";
import { ChargeShare } from "./ChargeShare";
import { CircuitLab } from "./CircuitLab";
import { CoulombGraph } from "./CoulombGraph";
import { FluxCanvas } from "./FluxCanvas";
import { FluxTilt } from "./FluxTilt";
import { ForceBalance } from "./ForceBalance";
import { GaussSheet } from "./GaussSheet";
import { NullPoint } from "./NullPoint";
import { PotentialMap } from "./PotentialMap";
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
    case "chargeShare":
      return <ChargeShare widget={widget} onChange={onChange} />;
    case "nullPoint":
      return <NullPoint widget={widget} onChange={onChange} />;
    case "fluxTilt":
      return <FluxTilt widget={widget} onChange={onChange} />;
    case "potentialMap":
      return <PotentialMap widget={widget} onChange={onChange} />;
    case "capacitorLab":
      return <CapacitorLab widget={widget} onChange={onChange} />;
    case "circuitLab":
      return <CircuitLab widget={widget} onChange={onChange} />;
  }
}
