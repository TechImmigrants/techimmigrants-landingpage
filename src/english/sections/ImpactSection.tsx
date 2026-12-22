import { Reveal } from "../components/Reveal";
import { StatCard } from "../components/StatCard";
import { impactContent, type ImpactContent } from "../content/metrics";
import { cx } from "../lib/cx";
import { statsMonth } from "../reportingPeriod";

interface ImpactSectionProps {
  className?: string;
  content?: ImpactContent;
  locale?: "en" | "fa";
  month?: string;
}

export function ImpactSection({
  className,
  content = impactContent,
  locale = "en",
  month = statsMonth,
}: ImpactSectionProps = {}) {
  const { heading, stats, note } = content;

  return (
    <section
      className={cx("ti-impact ti-surface--inverse", className)}
      id="reach"
      aria-labelledby="impact-title"
      dir={locale === "fa" ? "rtl" : "ltr"}
      lang={locale}
    >
      <div className="ti-impact__topline" aria-hidden="true">
        {heading.topline.map((item) => (
          <span key={item}>{item}</span>
        ))}
      </div>

      <div className="ti-impact__inner ti-shell--wide">
        <Reveal className="ti-impact__head">
          <span className="ti-eyebrow">{heading.eyebrow}</span>
          <h2 id="impact-title">{heading.title}</h2>
          <p className="ti-lead">{heading.lead}</p>
        </Reveal>

        <dl className="ti-stats">
          {stats.map((stat, index) => (
            <StatCard key={`${stat.value}-${stat.label}`} stat={stat} index={index} />
          ))}
        </dl>

        <Reveal as="p" className="ti-impact__note">
          {note(month)}
        </Reveal>
      </div>
    </section>
  );
}
