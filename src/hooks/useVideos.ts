import { useEffect, useState } from "react";
import type { Video } from "@/data/videos";

const FEATURED_COUNT = 3;

async function loadVideos(): Promise<Video[]> {
  const { default: interviews } = await import("@/data/interviews.json");

  // The file is ordered newest first, so the latest interviews are featured.
  return interviews.map((interview, index) => ({
    id: interview.youtubeId,
    title: interview.title,
    guestName: "",
    guestRole: interview.role as Video["guestRole"],
    country: interview.country,
    youtubeId: interview.youtubeId,
    recordedAt: interview.recordedAt,
    shortDescription: "",
    tags: [],
    featured: index < FEATURED_COUNT,
  }));
}

export function useVideos() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    loadVideos()
      .then(setVideos)
      .catch((err) => {
        console.error("Could not load interviews", err);
        setError(true);
      })
      .finally(() => setLoading(false));
  }, []);

  return { videos, loading, error };
}
