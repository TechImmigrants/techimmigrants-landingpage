import { englishSiteUrl } from "../../content/communityData.ts";

export interface NavItem {
  label: string;
  href: string;
  /** Pages that belong to this item without being in the menu, like an article. */
  covers?: string;
  /** A short note next to the label, like "Beta". */
  badge?: string;
}

export const pageNavigation: NavItem[] = [
  { label: "How it works", href: "#how-it-works" },
  { label: "Community reach", href: "#reach" },
  { label: "Channels", href: "#community" },
  { label: "Be a guest", href: "/en/guest" },
  { label: "Partner with us", href: "/en/partners" },
];

/** The same links for pages other than the homepage. */
export const homeNavigation: NavItem[] = pageNavigation.map((item) => ({
  ...item,
  href: item.href.startsWith("#") ? `${englishSiteUrl}${item.href}` : item.href,
}));

/** The gold button next to the menu. */
export const joinLink: NavItem = { label: "Join", href: "/en/join" };

/** For aria-current: "page" on the page itself, "true" on a page under it. */
export function currentPage({ href, covers }: NavItem, path: string): "page" | "true" | undefined {
  if (path.replace(/\/$/, "") === href) return "page";
  return covers && path.startsWith(covers) ? "true" : undefined;
}
