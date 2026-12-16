import type { Widget } from "@volt/schema";
import { AcScope } from "./AcScope";
import { DipNeedle } from "./DipNeedle";
import { EmWaveLab } from "./EmWaveLab";
import { CapacitorLab } from "./CapacitorLab";
import { ChargeSandbox } from "./ChargeSandbox";
import { ChargeShare } from "./ChargeShare";
import { CircuitLab } from "./CircuitLab";
import { CoulombGraph } from "./CoulombGraph";
import { FluxCanvas } from "./FluxCanvas";
import { FluxTilt } from "./FluxTilt";
import { ForceBalance } from "./ForceBalance";
import { GaussSheet } from "./GaussSheet";
import { InductionLab } from "./InductionLab";
import { InterferenceLab } from "./InterferenceLab";
import { LcrLab } from "./LcrLab";
import { LensLab } from "./LensLab";
import { LenzLab } from "./LenzLab";
import { MagnetField } from "./MagnetField";
import { MagneticForce } from "./MagneticForce";
import { NullPoint } from "./NullPoint";
import { PolariserLab } from "./PolariserLab";
import { SpectrumLab } from "./SpectrumLab";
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
    case "magneticForce":
      return <MagneticForce widget={widget} onChange={onChange} />;
    case "lensLab":
      return <LensLab widget={widget} onChange={onChange} />;
    case "interferenceLab":
      return <InterferenceLab widget={widget} onChange={onChange} />;
    case "polariserLab":
      return <PolariserLab widget={widget} onChange={onChange} />;
    case "magnetField":
      return <MagnetField widget={widget} onChange={onChange} />;
    case "dipNeedle":
      return <DipNeedle widget={widget} onChange={onChange} />;
    case "inductionLab":
      return <InductionLab widget={widget} onChange={onChange} />;
    case "lenzLab":
      return <LenzLab widget={widget} onChange={onChange} />;
    case "acScope":
      return <AcScope widget={widget} onChange={onChange} />;
    case "lcrLab":
      return <LcrLab widget={widget} onChange={onChange} />;
    case "emWaveLab":
      return <EmWaveLab widget={widget} onChange={onChange} />;
    case "spectrumLab":
      return <SpectrumLab widget={widget} onChange={onChange} />;
  }
}
