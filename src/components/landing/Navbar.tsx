import { SiteHeader } from "@/english/components/SiteHeader";
import "@/english/styles/index.css";
import { englishSiteUrl } from "@/content/communityData";
import {
  persianInstitutionalBrand,
  persianInstitutionalJoin,
  persianInstitutionalNavigation,
} from "./persianInstitutionalContent";

export function Navbar({ englishHref = englishSiteUrl }: { englishHref?: string }) {
  return (
    <SiteHeader
      ariaLabel="ناوبری سایت"
      brand={persianInstitutionalBrand}
      className="ti-theme ti-theme--fa ti-header--standalone"
      direction="rtl"
      join={persianInstitutionalJoin}
      language={{
        direction: "ltr",
        hint: null,
        href: englishHref,
        label: "English",
        locale: "en",
      }}
      locale="fa"
      mobileMenuLabel="باز کردن منوی سایت"
      navigation={persianInstitutionalNavigation}
      navigationLabel="بخش‌های سایت"
      skipLabel="رفتن به متن اصلی"
    />
  );
}
