import { MemberPage } from "@/components/MemberPage";
import { englishSiteUrl } from "@/content/communityData";
import { joinPath } from "@/join/content";

/** Shown while no workshop is open. The first one's page is in git history, in src/workshops/resume. */
export default function WorkshopsPage() {
  return (
    <MemberPage locale="fa" paths={{ en: englishSiteUrl, fa: "/fa/workshops" }}>
      <main className="ti-shell ti-not-found">
        <h1>الان کارگاه بازی نداریم</h1>
        <p className="ti-lead">
          عضو شو تا رویدادها رو با ایمیل بگیری. چک‌لیست رزومه رو هم همون موقع می‌گیری.
        </p>
        <a className="ti-button ti-button--join" href={joinPath.fa}>
          عضو شو
        </a>
      </main>
    </MemberPage>
  );
}
