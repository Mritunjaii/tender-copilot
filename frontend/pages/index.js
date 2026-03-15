import PublicLayout from '../components/PublicLayout';
import LandingHero from '../components/LandingHero';
import FeatureSection from '../components/FeatureSection';

export default function LandingPage() {
  return (
    <PublicLayout title="AI-Powered Tender Intelligence Platform">
      <LandingHero />
      <FeatureSection />
    </PublicLayout>
  );
}
