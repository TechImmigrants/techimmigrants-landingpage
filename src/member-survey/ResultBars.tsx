import type { SurveyLocale } from "./content";
import { share, type ResultBreakdown } from "./results";

interface ResultBarsProps {
  title: string;
  breakdown: ResultBreakdown;
  label: (id: string) => string;
  locale: SurveyLocale;
  limit?: number;
}

export function ResultBars({ title, breakdown, label, locale, limit = 8 }: ResultBarsProps) {
  const percent = new Intl.NumberFormat(locale, { style: "percent" });

  return (
    <section className="ti-bars">
      <h3>{title}</h3>
      <ul>
        {breakdown.groups.slice(0, limit).map((group) => {
          const value = share(group.count, breakdown.answered);
          return (
            <li key={group.id}>
              <span>{label(group.id)}</span>
              <strong>{percent.format(value / 100)}</strong>
              <i aria-hidden="true" style={{ inlineSize: `${value}%` }} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
