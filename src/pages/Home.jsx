import HeroSection from "./public_home/HeroSection";
import OpportunitiesSection from "./public_home/OpportunitiesSection";
import WhyStudentsSection from "./public_home/WhyStudentsSection";

function Home() {
  return (
    <div className="overflow-hidden bg-white">
      <HeroSection />
      <OpportunitiesSection />
      <WhyStudentsSection />
    </div>
  );
}

export default Home;