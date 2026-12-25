// Cloudflare Pages Function: SPA fallback for the /fa/* subpath.
//
// Cloudflare Pages' _redirects file does not reliably apply 200-status
// (rewrite) rules for nested paths when the static bundle is served from
// a subdirectory of the deployment root (e.g. `/fa/index.html`). This
// middleware serves the SPA entry point for any `/fa/*` request that is
// not a concrete static asset, ensuring direct navigation and browser
// refresh on React Router subroutes (e.g. `/fa/workshops`) succeed.
//
// It also sends the addresses we share, `/`, `/join`, `/lives` and `/guest`, to their Persian
// pages. The English pages have addresses of their own under `/en/`, so the
// language switch never loops back.
//
// Behaviour:
//   - `/`, `/join`, `/lives` and `/guest` → redirect to `/fa/`, `/fa/join`, `/fa/lives` and `/fa/guest`.
//   - `/partners` and its old address `/audience` → redirect to `/en/partners`, because
//     we share them with companies.
//   - Sections that only exist in Persian, like `/interviews` or
//     `/blog/some-post`           → redirect to the same address under `/fa/`.
//   - Paths with a file extension  → pass through to the static asset.
//   - `/fa/*` (no file extension)  → serve `/fa/index.html` (SPA entry).
//   - Everything else              → pass through so the English
//                                    entry and its static assets are served.
//   - Missing files in `/assets/`  → 404, never stored. Pages would answer
//                                    with the HTML page, which browsers then
//                                    keep in place of the script.

import { persianSiteUrl } from "../src/content/communityData.ts";
import { guestPath, guestShortPath } from "../src/guest/content.ts";
import { joinPath, joinShortPath } from "../src/join/content.ts";
import { livesPath, livesShortPath } from "../src/lives/content.ts";
import { partnersPath, partnersShortPath } from "../src/partners/content.ts";

interface Env {
  ASSETS: Fetcher;
}

const STATIC_ASSET = /\.[a-zA-Z0-9]+$/;
const BUILD_FILES = "/assets/";

/** The build puts no HTML in `/assets/`, so HTML there is the page Pages falls back to. */
const isFallbackPage = (response: Response) =>
  response.headers.get("Content-Type")?.startsWith("text/html") ?? false;

const serveBuildFile: PagesFunction<Env> = async (context) => {
  const response = await context.next();
  // "Not modified" has no content type, and also confirms a stored copy of the
  // fallback page, so look at the file itself.
  const file =
    response.status === 304
      ? await context.env.ASSETS.fetch(context.request.url, { method: "HEAD" })
      : response;
  if (!isFallbackPage(file)) return response;

  return new Response("Not found", {
    status: 404,
    headers: { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" },
  });
};

const SHORT_ADDRESSES: Record<string, string> = {
  "/": persianSiteUrl,
  [joinShortPath]: joinPath.fa,
  [`${joinShortPath}/`]: joinPath.fa,
  [livesShortPath]: livesPath,
  [`${livesShortPath}/`]: livesPath,
  [guestShortPath]: guestPath.fa,
  [`${guestShortPath}/`]: guestPath.fa,
  [partnersShortPath]: partnersPath.en,
  [`${partnersShortPath}/`]: partnersPath.en,
  "/audience": partnersPath.en,
};

/** Sections without an English version, so their address works without `/fa` too. */
const PERSIAN_SECTIONS =
  /^\/(blog|community|interviews|mentors|projects|resources|resume-checklist|workshops)(\/|$)/;

const fullAddress = (path: string) =>
  SHORT_ADDRESSES[path] ?? (PERSIAN_SECTIONS.test(path) ? `/fa${path}` : undefined);

export const onRequest: PagesFunction<Env> = async (context) => {
  const url = new URL(context.request.url);

  if (url.pathname.startsWith(BUILD_FILES)) {
    return serveBuildFile(context);
  }

  if (STATIC_ASSET.test(url.pathname)) {
    return context.next();
  }

  const address = fullAddress(url.pathname);
  if (address) {
    // Temporary, so browsers don't remember it if the address changes later.
    return new Response(null, {
      status: 302,
      headers: { Location: address + url.search },
    });
  }

  if (url.pathname === "/fa" || url.pathname.startsWith("/fa/")) {
    return context.env.ASSETS.fetch(
      new URL("/fa/index.html", context.request.url),
    );
  }

  return context.next();
};
