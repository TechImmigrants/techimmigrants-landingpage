import { ImpactSection } from "@/english/sections/ImpactSection";
import { persianImpactContent, persianStatsMonth } from "./persianInstitutionalContent";

const digits = "۰۱۲۳۴۵۶۷۸۹";

/** "10.7K" to "۱۰٫۷ هزار", and "26K+" to "+۲۶ هزار". */
function inPersian(value: string) {
  const text = value
    .replace(/^(.*)\+$/, "+$1")
    .replace("K", " هزار")
    .replace(/(\d)\.(\d)/, "$1٫$2");
  return text.replace(/\d/g, (digit) => digits[Number(digit)]);
}

const content = {
  ...persianImpactContent,
  stats: persianImpactContent.stats.map((stat) => ({ ...stat, value: inPersian(stat.value) })),
};

export function PersianImpact() {
  return (
    <ImpactSection
      className="ti-theme ti-theme--fa"
      content={content}
      locale="fa"
      month={persianStatsMonth}
    />
  );
}
