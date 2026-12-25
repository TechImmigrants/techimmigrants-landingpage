import { useEffect } from "react";
import { useHref, useLocation } from "react-router-dom";
import { notFoundTitle, pageKey, pages, type PageLocale } from "./pages";

/** Keeps the browser title right when moving between pages without a full load. */
export function PageTitle({ locale }: { locale: PageLocale }) {
  // The full address, with `/fa`.
  const path = useHref(useLocation().pathname);

  useEffect(() => {
    const page = pages[pageKey(path)];
    document.title = page?.title ?? notFoundTitle[locale];
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (page && description) description.content = page.description;
  }, [locale, path]);

  return null;
}
