import StudentHeroSection from "./public_students/StudentHeroSection";
import StudentBenefitsSection from "./public_students/StudentBenefitsSection";

function Students() {
  return (
    <div className="overflow-hidden bg-white">
      <StudentHeroSection />
      <StudentBenefitsSection />
    </div>
  );
}

export default Students;
