import { englishSiteUrl } from "../../content/communityData.ts";

export interface NavItem {
  label: string;
  href: string;
}

export const pageNavigation: NavItem[] = [
  { label: "How it works", href: "#how-it-works" },
  { label: "The path", href: "#journey" },
  { label: "Community reach", href: "#reach" },
  { label: "Channels", href: "#community" },
  { label: "Be a guest", href: "/en/guest" },
  { label: "Join", href: "/en/join" },
];

/** The same links for pages other than the homepage. */
export const homeNavigation: NavItem[] = pageNavigation.map((item) => ({
  ...item,
  href: item.href.startsWith("#") ? `${englishSiteUrl}${item.href}` : item.href,
}));
