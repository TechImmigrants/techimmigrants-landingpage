import { MemberPage } from "@/components/MemberPage";
import { englishSiteUrl, persianSiteUrl } from "@/content/communityData";

const paths = { en: englishSiteUrl, fa: persianSiteUrl };

export default function NotFound() {
  return (
    <MemberPage locale="fa" paths={paths} title="صفحه پیدا نشد | تک ایمیگرنتس">
      <main className="ti-shell ti-not-found">
        <h1>این صفحه پیدا نشد</h1>
        <p className="ti-lead">شاید آدرسش عوض شده یا اشتباه تایپ شده. از یکی از این‌ها ادامه بده:</p>
        <ul>
          <li>
            <a href={persianSiteUrl}>صفحه‌ی اصلی</a>
          </li>
          <li>
            <a href="/fa/lives">لایوها</a>
          </li>
          <li>
            <a href="/fa/resources">منابع</a>
          </li>
        </ul>
      </main>
    </MemberPage>
  );
}
