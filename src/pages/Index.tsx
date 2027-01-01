import { Navigate, useLocation } from "react-router-dom";
import { Navbar } from "@/components/landing/Navbar";
import { TestimonialsSection } from "@/components/landing/TestimonialsSection";
import { Footer } from "@/components/landing/Footer";
import { useHashSection } from "@/hooks/useHashSection";
import { FilmHero } from "@/persian-home/FilmHero";
import { ResumeBot } from "@/persian-home/ResumeBot";
import { TopicPicker } from "@/persian-home/TopicPicker";
import { Stories } from "@/persian-home/Stories";
import { LivesTeaser } from "@/lives/LivesTeaser";
import { NextLive } from "@/persian-home/NextLive";
import { JoinBand } from "@/persian-home/JoinBand";
import "@/persian-home/persian-home.css";

/** Sections that used to be on this page. Shared links to them still work. */
const movedSections: Record<string, string> = {
  "#interviews": "/lives",
  "#resources": "/resources",
  "#community": "/community",
  "#reach": "/community#reach",
  "#feedback": "/community#feedback",
  "#donation": "/community#donation",
};

const Index = () => {
  const moved = movedSections[useLocation().hash];
  // The menu leads to the résumé bot's part from other pages too.
  useHashSection();
  if (moved) return <Navigate to={moved} replace />;

  return (
    <div id="top" className="ti-theme ti-theme--fa fa-home" dir="rtl">
      <Navbar />
      <main>
        <FilmHero />
        <NextLive />
        <ResumeBot />
        <TopicPicker />
        <Stories />
        <LivesTeaser />
        <TestimonialsSection />
        <JoinBand />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
