export type BlogTag =
  | "مصاحبه"
  | "رزومه"
  | "بازار کار"
  | "AI"
  | "مهاجرت"
  | "زبان"
  | "تجربه"
  | "راهنما";

export const BLOG_TAGS: BlogTag[] = [
  "مصاحبه",
  "رزومه",
  "بازار کار",
  "AI",
  "مهاجرت",
  "زبان",
  "تجربه",
  "راهنما",
];

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  cover_image: string | null;
  tags: string[];
  published_at: string;
}
