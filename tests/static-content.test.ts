import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { BLOG_TAGS } from "../src/data/blog.ts";
import { COUNTRY_LABELS, ROLES } from "../src/data/videos.ts";
import { parseBlogPost, sortNewestFirst } from "../src/lib/blogPosts.ts";

const projectFile = (path: string) => new URL(`../${path}`, import.meta.url);
const DATE = /^\d{4}-\d{2}-\d{2}$/;

test("every blog file is a complete post with a unique slug", () => {
  const files = readdirSync(projectFile("blog")).filter((name) => /^[0-9].*\.md$/.test(name));
  assert.ok(files.length > 0);

  const posts = files.map((name) => parseBlogPost(readFileSync(projectFile(`blog/${name}`), "utf8")));
  assert.equal(new Set(posts.map((post) => post.slug)).size, posts.length);

  for (const post of posts) {
    assert.match(post.published_at, DATE, post.slug);
    assert.ok(post.content.length > 0, post.slug);
    for (const tag of post.tags) {
      assert.ok((BLOG_TAGS as string[]).includes(tag), `${post.slug}: ${tag}`);
    }
  }
});

test("a blog post without its fields is rejected", () => {
  assert.throws(() => parseBlogPost("# Title"), /no front matter/);
  assert.throws(() => parseBlogPost("---\nslug: a\n---\nText"), /missing "title"/);
});

test("blog posts are listed newest first", () => {
  const post = (slug: string, date: string) =>
    parseBlogPost(`---\nslug: ${slug}\ntitle: a: b\nexcerpt: c\ntags: AI\npublished_at: ${date}\n---\nText`);
  const sorted = sortNewestFirst([post("old", "2025-01-01"), post("new", "2026-01-01")]);

  assert.deepEqual(sorted.map((item) => item.slug), ["new", "old"]);
  assert.equal(sorted[0].title, "a: b");
});

test("every interview is complete, unique and ordered newest first", () => {
  const interviews = JSON.parse(readFileSync(projectFile("src/data/interviews.json"), "utf8"));
  assert.ok(interviews.length > 0);
  assert.equal(new Set(interviews.map((item) => item.youtubeId)).size, interviews.length);

  interviews.forEach((item, index) => {
    assert.match(item.youtubeId, /^[\w-]{11}$/);
    assert.ok(item.title, item.youtubeId);
    assert.match(item.recordedAt, DATE, item.youtubeId);
    assert.ok(item.role === null || ROLES.includes(item.role), `${item.youtubeId}: ${item.role}`);
    assert.ok(item.country === null || item.country in COUNTRY_LABELS, `${item.youtubeId}: ${item.country}`);
    if (index > 0) assert.ok(item.recordedAt <= interviews[index - 1].recordedAt, item.youtubeId);
  });
});
