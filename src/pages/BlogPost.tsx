import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, Share2 } from "lucide-react";
import { LoadError } from "@/components/LoadError";
import { MemberPage } from "@/components/MemberPage";
import { englishSiteUrl } from "@/content/communityData";
import { useBlogPost } from "@/hooks/useBlogPosts";
import { renderMarkdown } from "@/lib/markdown";
import { JoinBand } from "@/persian-home/JoinBand";
import "@/persian-home/persian-home.css";
import "./blog-post.css";

const persianDate = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
  month: "long",
  day: "numeric",
});

/** The page shows the title itself, so the one that opens the file is left out. */
const withoutTitle = (content: string) => content.replace(/^\s*# .+\n/, "");

export default function BlogPost() {
  const { slug } = useParams<{ slug: string }>();
  const { post, loading, error } = useBlogPost(slug);
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: post?.title, url });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
      }
    } catch {
      // Closing the share window also ends up here.
    }
  };

  return (
    <MemberPage locale="fa" paths={{ en: englishSiteUrl, fa: `/fa/blog/${slug}` }}>
      <main>
        <div className="ti-shell ti-article">
          <Link className="ti-article__back" to="/resources">
            <ArrowRight aria-hidden="true" />
            بازگشت به منابع
          </Link>

          {error ? <LoadError title="مقاله باز نشد" /> : null}
          {!loading && !error && !post ? <h1>این مقاله پیدا نشد</h1> : null}

          {post ? (
            <article>
              <h1>{post.title}</h1>
              <div className="ti-article__facts">
                <time dateTime={post.published_at}>
                  {persianDate.format(new Date(post.published_at))}
                </time>
                <button type="button" onClick={share}>
                  <Share2 aria-hidden="true" />
                  <span aria-live="polite">{copied ? "لینک کپی شد" : "اشتراک‌گذاری"}</span>
                </button>
              </div>
              {post.cover_image ? <img src={post.cover_image} alt="" /> : null}
              <div
                className="ti-article__text"
                dangerouslySetInnerHTML={{ __html: renderMarkdown(withoutTitle(post.content)) }}
              />
            </article>
          ) : null}
        </div>
        {post ? (
          <div className="fa-home">
            <JoinBand />
          </div>
        ) : null}
      </main>
    </MemberPage>
  );
}
