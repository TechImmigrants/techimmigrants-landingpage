// Runs for every request. The site is one app with two HTML entries, so Cloudflare Pages
// alone would answer every address, right or wrong, with a homepage and status 200.
//
//   - Short, moved and wrong-language addresses → redirect (src/routing/redirects.ts).
//   - Pages in src/routing/pages.ts → the app, with the title and share card of that page.
//   - Other addresses               → the app's "not found" page, with status 404.
//   - `/sitemap.xml`                → the pages that search engines may list.
//   - Files and `/api/`             → as they are. A missing one is a 404 that is never stored:
//                                     Pages would answer with an HTML page, which browsers
//                                     then keep in place of the script or picture.
//
// Every answer also gets the headers in _shared/security.ts.

import { resolveAppLocale } from "../src/routing/appLocale.ts";
import { pageKey, pages } from "../src/routing/pages.ts";
import { redirectFor } from "../src/routing/redirects.ts";
import { fillHead, sitemap } from "./_shared/head.ts";
import { secured } from "./_shared/security.ts";

interface Env {
  ASSETS: Fetcher;
}

type Context = Parameters<PagesFunction<Env>>[0];

const FILE = /\.[a-zA-Z0-9]+$/;
const NOT_PAGES = /^\/(assets|api)\//;

/** No file we serve is HTML, so HTML at the address of a file is the page Pages falls back to. */
const isFallbackPage = (response: Response) =>
  response.headers.get("Content-Type")?.startsWith("text/html") ?? false;

async function serveFile(context: Context) {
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
}

async function servePage({ env, request }: Context, path: string) {
  const locale = resolveAppLocale(path);
  const key = pageKey(path);
  const known = key in pages;
  const entry = await env.ASSETS.fetch(
    new URL(locale === "fa" ? "/fa/index.html" : "/en/", request.url),
  );
  if (!entry.ok) return entry;

  const headers = new Headers(entry.headers);
  // These describe the entry, not the page made from it.
  for (const name of ["Content-Encoding", "Content-Length", "ETag"]) headers.delete(name);
  if (!known) headers.set("Cache-Control", "no-store");
  return new Response(fillHead(await entry.text(), locale, known ? key : undefined), {
    status: known ? 200 : 404,
    headers,
  });
}

async function answer(context: Context) {
  const { pathname, search } = new URL(context.request.url);

  if (pathname === "/sitemap.xml") {
    return new Response(sitemap(), {
      headers: { "Content-Type": "application/xml; charset=utf-8" },
    });
  }
  if (FILE.test(pathname) || NOT_PAGES.test(pathname)) return serveFile(context);

  const address = redirectFor(pathname, search);
  if (address) {
    // Temporary, so browsers don't remember it if the address changes later.
    return new Response(null, { status: 302, headers: { Location: address } });
  }
  return servePage(context, pathname);
}

export const onRequest: PagesFunction<Env> = async (context) => secured(await answer(context));
