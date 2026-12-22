import type { BlogPost } from "@/data/blog";

const REQUIRED_FIELDS = ["slug", "title", "excerpt", "tags", "published_at"] as const;

/**
 * Turns a Markdown file from the `blog/` folder into a post.
 * The file starts with a front matter block of single-line `key: value` pairs.
 */
export function parseBlogPost(source: string): BlogPost {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) throw new Error("Blog post has no front matter");

  const fields = new Map<string, string>();
  for (const line of match[1].split(/\r?\n/)) {
    const separator = line.indexOf(":");
    if (separator > 0) {
      fields.set(line.slice(0, separator).trim(), line.slice(separator + 1).trim());
    }
  }

  for (const field of REQUIRED_FIELDS) {
    if (!fields.get(field)) throw new Error(`Blog post is missing "${field}"`);
  }

  return {
    slug: fields.get("slug"),
    title: fields.get("title"),
    excerpt: fields.get("excerpt"),
    content: match[2].trim(),
    cover_image: fields.get("cover_image") || null,
    tags: fields.get("tags").split(",").map((tag) => tag.trim()).filter(Boolean),
    published_at: fields.get("published_at"),
  };
}

export function sortNewestFirst(posts: BlogPost[]): BlogPost[] {
  return [...posts].sort((a, b) => b.published_at.localeCompare(a.published_at));
}
