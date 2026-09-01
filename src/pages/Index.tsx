import { Navbar } from "@/components/landing/Navbar";
import { PersianFirstView } from "@/components/landing/PersianFirstView";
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
  return (
    <div id="top" className="min-h-screen bg-background" dir="rtl">
      <Navbar />
      <main>
        <PersianFirstView />
        <InterviewsSection />
        <MentorsSection />
        <TestimonialsSection />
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
