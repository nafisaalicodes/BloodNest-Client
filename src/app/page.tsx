import AwarenessSection from "@/components/home/AwarenessSection";
import ContactSection from "@/components/home/ContactSection";
import CtaBanner from "@/components/home/CtaBanner";
import FaqSection from "@/components/home/FaqSection";
import FeaturedSection from "@/components/home/FeaturedSection";
import Footer from "@/components/home/Footer";
import HeroSection from "@/components/home/HeroSection";
import HowItWorksSection from "@/components/home/HowItWorksSection";
import Navbar from "@/components/home/Navbar";
import StatsSection from "@/components/home/StatsSection";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import UrgentRequestsSection from "@/components/home/UrgentRequestsSection";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-light-background text-light-on-background">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <StatsSection />
        <HowItWorksSection />
        <UrgentRequestsSection />
        <FeaturedSection />
        <AwarenessSection />
        <CtaBanner />
        <TestimonialsSection />
        <FaqSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}
