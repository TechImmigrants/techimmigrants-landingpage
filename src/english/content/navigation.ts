import { englishSiteUrl } from "../../content/communityData.ts";

export interface NavItem {
  label: string;
  href: string;
}

export const pageNavigation: NavItem[] = [
  { label: "How it works", href: "#how-it-works" },
  { label: "The path", href: "#journey" },
  { label: "Community reach", href: "#reach" },
  { label: "Join", href: "#community" },
];

/** The same links for pages other than the homepage. */
export const homeNavigation: NavItem[] = pageNavigation.map((item) => ({
  ...item,
  href: `${englishSiteUrl}${item.href}`,
}));
