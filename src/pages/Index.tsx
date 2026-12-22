import { useEffect } from "react";
import { Navbar } from "@/components/landing/Navbar";
import { PersianFirstView } from "@/components/landing/PersianFirstView";
import { PersianImpact } from "@/components/landing/PersianImpact";
import { InterviewsSection } from "@/components/landing/InterviewsSection";
import { MentorsSection } from "@/components/landing/MentorsSection";
import { TestimonialsSection } from "@/components/landing/TestimonialsSection";
import { CommunitySection } from "@/components/landing/CommunitySection";
import { ResourcesSection } from "@/components/landing/ResourcesSection";
import { LiveEventsSection } from "@/components/landing/LiveEventsSection";
import { FeedbackSection } from "@/components/landing/FeedbackSection";
import { DonationSection } from "@/components/landing/DonationSection";
import { Footer } from "@/components/landing/Footer";
import GithubSection from "@/components/landing/GithubSection";

const Index = () => {
  // The browser looks for the #section before this lazy-loaded page exists. Sections
  // above it also grow as their data arrives, so hold the position until the visitor acts.
  useEffect(() => {
    const section = document.getElementById(window.location.hash.slice(1));
    if (!section) return;

    const observer = new ResizeObserver(() => section.scrollIntoView());
    observer.observe(document.body);

    const stop = new AbortController();
    stop.signal.addEventListener("abort", () => observer.disconnect());
    for (const event of ["wheel", "touchstart", "pointerdown", "keydown"]) {
      window.addEventListener(event, () => stop.abort(), {
        passive: true,
        signal: stop.signal,
      });
    }
    return () => stop.abort();
  }, []);

  return (
    <div id="top" className="min-h-screen bg-background" dir="rtl">
      <Navbar />
      <main className="[&_section[id]]:scroll-mt-28">
        <PersianFirstView />
        <InterviewsSection />
        <MentorsSection />
        <TestimonialsSection />
        <PersianImpact />
        <CommunitySection />
        <GithubSection/>
        <ResourcesSection />
        <LiveEventsSection />
        <FeedbackSection />
        <DonationSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
