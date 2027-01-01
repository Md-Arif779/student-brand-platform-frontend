import HeroSection from "./public_home/HeroSection";
import OpportunitiesSection from "./public_home/OpportunitiesSection";
import WhyStudentsSection from "./public_home/WhyStudentsSection";
import SubscriptionPlansSection from "./public_home/SubscriptionPlansSection";

function Home() {
  return (
    <div className="overflow-hidden bg-white">
      <HeroSection />
      <OpportunitiesSection />
      <WhyStudentsSection />
      <SubscriptionPlansSection />
    </div>
  );
}

export default Home;