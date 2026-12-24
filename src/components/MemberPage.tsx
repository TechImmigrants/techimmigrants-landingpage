import { useEffect, type ReactNode } from "react";
import { CommunityFooter } from "@/components/community-footer/CommunityFooter";
import { Navbar } from "@/components/landing/Navbar";
import { SiteHeader } from "@/english/components/SiteHeader";
import { homeNavigation } from "@/english/content/navigation";
import { siteLinks } from "@/english/content/site";
import { cx } from "@/english/lib/cx";
import "@/english/styles/index.css";

interface MemberPageProps {
  locale: "en" | "fa";
  /** Address of this page in each language, for the language switch. */
  paths: Record<"en" | "fa", string>;
  title: string;
  children: ReactNode;
}

/** Header, footer and page title for a page that exists in both languages. */
export function MemberPage({ locale, paths, title, children }: MemberPageProps) {
  useEffect(() => {
    const previous = document.title;
    document.title = title;
    document.body.classList.add("ti-page-active");
    return () => {
      document.title = previous;
      document.body.classList.remove("ti-page-active");
    };
  }, [title]);

  return (
    <div
      className={cx("ti ti-survey-page", locale === "fa" && "ti-theme--fa")}
      dir={locale === "fa" ? "rtl" : "ltr"}
      id="top"
      lang={locale}
    >
      {locale === "fa" ? (
        <Navbar englishHref={paths.en} />
      ) : (
        <SiteHeader
          brand={{ href: siteLinks.english, label: "Tech Immigrants homepage" }}
          language={{
            direction: "rtl",
            hint: "Persian",
            href: paths.fa,
            label: "فارسی",
            locale: "fa",
          }}
          navigation={homeNavigation}
        />
      )}

      {children}

      <CommunityFooter locale={locale} />
    </div>
  );
}
