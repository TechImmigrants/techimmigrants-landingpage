import { MemberPage } from "@/components/MemberPage";
import { englishSiteUrl, persianSiteUrl } from "@/content/communityData";

const paths = { en: englishSiteUrl, fa: persianSiteUrl };

export default function EnglishNotFound() {
  return (
    <MemberPage locale="en" paths={paths}>
      <main className="ti-shell ti-not-found">
        <h1>We can't find that page</h1>
        <p className="ti-lead">The address may have changed or have a typo. Try one of these:</p>
        <ul>
          <li>
            <a href={englishSiteUrl}>Homepage</a>
          </li>
          <li>
            <a href="/en/guest">Be a guest</a>
          </li>
          <li>
            <a href="/en/partners">Partner with us</a>
          </li>
        </ul>
      </main>
    </MemberPage>
  );
}
