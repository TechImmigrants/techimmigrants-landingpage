import { Navbar } from "@/components/landing/Navbar";
import GithubSection from "@/components/landing/GithubSection";
import { Footer } from "@/components/landing/Footer";

export default function Projects() {
  return (
    <div id="top" className="min-h-screen bg-background" dir="rtl">
      <Navbar />
      <main>
        <GithubSection />
      </main>
      <Footer />
    </div>
  );
}
