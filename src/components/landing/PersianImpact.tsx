import { ImpactSection } from "@/english/sections/ImpactSection";
import { persianImpactContent, persianStatsMonth } from "./persianInstitutionalContent";

export function PersianImpact() {
  return (
    <ImpactSection
      className="ti-theme ti-theme--fa"
      content={persianImpactContent}
      locale="fa"
      month={persianStatsMonth}
    />
  );
}
