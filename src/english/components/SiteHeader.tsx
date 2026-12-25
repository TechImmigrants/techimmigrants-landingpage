import { BrandMark } from "./BrandMark";
import type { BrandMarkProps } from "./BrandMark";
import { LanguageSwitch } from "./LanguageSwitch";
import { MobileNav } from "./MobileNav";
import { SiteNav } from "./SiteNav";
import { SkipLink } from "./SkipLink";
import { currentPage, joinLink, type NavItem } from "../content/navigation";
import { cx } from "../lib/cx";

interface SiteHeaderProps {
  ariaLabel?: string;
  brand?: BrandMarkProps;
  className?: string;
  direction?: "ltr" | "rtl";
  /** The gold button at the end of the menu. */
  join?: NavItem;
  language?: {
    direction: "ltr" | "rtl";
    hint?: string | null;
    href: string;
    label: string;
    locale: string;
  };
  locale?: string;
  mobileMenuLabel?: string;
  navigation?: readonly NavItem[];
  navigationLabel?: string;
  skipLabel?: string;
}

export function SiteHeader({
  ariaLabel = "Site navigation",
  brand,
  className,
  direction,
  join = joinLink,
  language,
  locale,
  mobileMenuLabel,
  navigation,
  navigationLabel,
  skipLabel,
}: SiteHeaderProps = {}) {
  return (
    <>
      <SkipLink label={skipLabel} />
      <header
        className={cx("ti-header ti-liquid-glass", className)}
        aria-label={ariaLabel}
        dir={direction}
        lang={locale}
      >
        <BrandMark {...brand} />
        <SiteNav ariaLabel={navigationLabel} items={navigation} />
        <div className="ti-header__actions">
          <LanguageSwitch {...language} />
          <a
            className="ti-button ti-button--join ti-header__join"
            href={join.href}
            aria-current={currentPage(join, window.location.pathname)}
          >
            {join.label}
          </a>
          <MobileNav
            ariaLabel={navigationLabel}
            items={navigation}
            join={join}
            menuLabel={mobileMenuLabel}
          />
        </div>
      </header>
    </>
  );
}
