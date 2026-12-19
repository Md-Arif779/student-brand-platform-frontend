
import {
  Users,
  Target,
  Wallet,
  MessageSquare,
  Settings,
  ChartNoAxesCombined,
} from "lucide-react";

const benefits = [
  {
    icon: Users,
    title: "Access Campus Talent",
    description:
      "Connect with talented university students who can represent your brand and bring fresh ideas to your campaigns.",
  },
  {
    icon: Target,
    title: "Targeted Brand Promotion",
    description:
      "Reach relevant university communities through student-led campaigns and authentic brand promotion.",
  },
  {
    icon: Wallet,
    title: "Budget-Friendly Campaigns",
    description:
      "Create campaigns that match your marketing goals and budget without unnecessary expenses.",
  },
  {
    icon: MessageSquare,
    title: "Authentic Student Engagement",
    description:
      "Build meaningful connections with students and create genuine conversations around your brand.",
  },
  {
    icon: Settings,
    title: "Easy Campaign Management",
    description:
      "Create campaigns, review applications, select students, and manage collaborations in one place.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Track Campaign Progress",
    description:
      "Monitor campaign activities, student submissions, and deliverables from one platform.",
  },
];

function BrandBenefitsSection() {
  return (
    <section className="bg-white px-6 py-20 md:py-28">
      <div className="mx-auto max-w-7xl">

        {/* Section Heading */}
        <div className="mx-auto mb-16 max-w-3xl text-center">
          <span className="inline-block rounded-full bg-purple-100 px-4 py-2 text-sm font-semibold text-[#5B4BDB]">
            Why Choose ReachKet
          </span>

          <h2 className="mt-5 text-3xl font-extrabold leading-tight text-[#17152F] sm:text-4xl lg:text-5xl">
            Everything Your Brand Needs to{" "}
            <span className="text-[#5B4BDB]">
              Grow on Campus
            </span>
          </h2>

          <p className="mt-5 text-base leading-8 text-gray-600 md:text-lg">
            Find the right student talent, launch impactful campaigns,
            and manage your brand collaborations through one platform.
          </p>
        </div>

        {/* Benefits */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;

            return (
              <div
                key={index}
                className="group rounded-2xl border border-gray-100 bg-[#FAFAFF] p-7 transition duration-300 hover:-translate-y-2 hover:border-purple-200 hover:bg-white hover:shadow-xl hover:shadow-purple-100/50"
              >
                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-100 text-[#5B4BDB] transition duration-300 group-hover:bg-[#5B4BDB] group-hover:text-white">
                  <Icon size={27} />
                </div>

                <h3 className="mb-3 text-xl font-bold text-[#17152F]">
                  {benefit.title}
                </h3>

                <p className="text-sm leading-7 text-gray-600">
                  {benefit.description}
                </p>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}

export default BrandBenefitsSection;
