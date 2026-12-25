import { Navbar } from "@/components/landing/Navbar";
import { PersianImpact } from "@/components/landing/PersianImpact";
import { CommunitySection } from "@/components/landing/CommunitySection";
import { FeedbackSection } from "@/components/landing/FeedbackSection";
import { DonationSection } from "@/components/landing/DonationSection";
import { Footer } from "@/components/landing/Footer";
import { useHashSection } from "@/hooks/useHashSection";

export default function Community() {
  useHashSection();

  return (
    <div id="top" className="min-h-screen bg-background" dir="rtl">
      <Navbar />
      <main className="[&_section[id]]:scroll-mt-28">
        <CommunitySection />
        <PersianImpact />
        <DonationSection />
        <FeedbackSection />
      </main>
      <Footer />
    </div>
  );
}
