import StudentHeroSection from "./public_students/StudentHeroSection";
import OpportunitiesSection from "./public_home/OpportunitiesSection";
import StudentBenefitsSection from "./public_students/StudentBenefitsSection";
import StudentDirectorySection from "./public_students/StudentDirectorySection";
function Students() {
  return (
    <div className="overflow-hidden bg-white">
      {/* Student Landing Hero */}
      <StudentHeroSection />
      <StudentDirectorySection />

      {/* Available GIG Opportunities */}
      <OpportunitiesSection />

      {/* Why Students Should Join ReachKet */}
      <StudentBenefitsSection />
    </div>
  );
}

export default Students;
