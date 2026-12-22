import { useEffect, useMemo, useState } from "react";
import { parseBlogPost, sortNewestFirst } from "@/lib/blogPosts";
import type { BlogPost } from "@/data/blog";

const postFiles = import.meta.glob<string>("/blog/[0-9]*.md", {
  query: "?raw",
  import: "default",
});

async function loadPosts(): Promise<BlogPost[]> {
  const sources = await Promise.all(Object.values(postFiles).map((load) => load()));
  return sortNewestFirst(sources.map(parseBlogPost));
}

function useAllPosts() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    loadPosts()
      .then(setPosts)
      .catch((err) => {
        console.error("Could not load blog posts", err);
        setError(true);
      })
      .finally(() => setLoading(false));
  }, []);

  return { posts, loading, error };
}

export function useBlogPosts(tag?: string | null) {
  const { posts, loading, error } = useAllPosts();
  const filtered = useMemo(
    () => (tag ? posts.filter((post) => post.tags.includes(tag)) : posts),
    [posts, tag],
  );

  return { posts: filtered, loading, error };
}

export function useBlogPost(slug: string | undefined) {
  const { posts, loading, error } = useAllPosts();
  const post = posts.find((item) => item.slug === slug) ?? null;

  return { post, loading, error };
}
