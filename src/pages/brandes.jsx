import BrandHeroSection from "./public_brands/BrandHeroSection";
import BrandBenefitsSection from "./public_brands/BrandBenefitsSection";
import SubscriptionPlansSection from "./public_home/SubscriptionPlansSection";

function Brandes() {
  return (
    <div className="overflow-hidden bg-white">
      <BrandHeroSection />
      <BrandBenefitsSection />
       <SubscriptionPlansSection />
    </div>
  );
}

export default Brandes;