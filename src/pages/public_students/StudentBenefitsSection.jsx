
import {
  Wallet,
  BriefcaseBusiness,
  Clock3,
  GraduationCap,
  TrendingUp,
  Award,
  ArrowUpRight,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

const benefits = [
  {
    icon: Wallet,
    title: "Earn While Studying",
    description:
      "Earn money through paid GIG opportunities while continuing your university education.",
    number: "01",
    color: "from-[#5B4BDB] to-[#8275F5]",
    light: "bg-[#F0EEFF]",
  },
  {
    icon: BriefcaseBusiness,
    title: "Real Brand Experience",
    description:
      "Work with real brands and gain practical experience through meaningful projects.",
    number: "02",
    color: "from-[#2399F2] to-[#55B8FF]",
    light: "bg-[#EAF5FF]",
  },
  {
    icon: Clock3,
    title: "Flexible Opportunities",
    description:
      "Choose remote, on-site or hybrid opportunities that fit your academic schedule.",
    number: "03",
    color: "from-[#A78BFA] to-[#7C5CDE]",
    light: "bg-[#F3EEFF]",
  },
  {
    icon: GraduationCap,
    title: "Develop Practical Skills",
    description:
      "Improve your communication, creativity, teamwork and industry-specific skills.",
    number: "04",
    color: "from-[#2399F2] to-[#3478E5]",
    light: "bg-[#EAF5FF]",
  },
  {
    icon: TrendingUp,
    title: "Build Your Portfolio",
    description:
      "Showcase your completed projects and create a portfolio that demonstrates your abilities.",
    number: "05",
    color: "from-[#5B4BDB] to-[#A78BFA]",
    light: "bg-[#F0EEFF]",
  },
  {
    icon: Award,
    title: "Grow Your Career",
    description:
      "Build professional connections, strengthen your profile and prepare for future career opportunities.",
    number: "06",
    color: "from-[#2399F2] to-[#5B4BDB]",
    light: "bg-[#EAF5FF]",
  },
];

function StudentBenefitsSection() {
  return (
    <section className="relative overflow-hidden bg-white py-20 sm:py-24 lg:py-28">
      {/* Background Decorations */}
      <div className="pointer-events-none absolute -left-32 top-20 h-72 w-72 rounded-full bg-[#E9E5FF]/60 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-10 h-80 w-80 rounded-full bg-[#E4F3FF]/70 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Section Heading */}
        <div className="mx-auto mb-16 max-w-3xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#DDD8FF] bg-[#F4F2FF] px-4 py-2 text-sm font-semibold text-[#5B4BDB]">
            <Sparkles size={15} />
            <span>Why Join ReachKet?</span>
          </div>

          <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-[#17152F] sm:text-4xl lg:text-5xl">
            Everything You Need to
            <span className="mt-2 block bg-gradient-to-r from-[#5B4BDB] via-[#477DEB] to-[#2399F2] bg-clip-text text-transparent">
              Start Growing.
            </span>
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-gray-500 sm:text-lg">
            ReachKet connects your academic journey with real-world
            opportunities. Learn new skills, earn through your talent
            and build a stronger professional future.
          </p>
        </div>

        {/* Benefits Grid */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {benefits.map((benefit) => {
            const Icon = benefit.icon;

            return (
              <div
                key={benefit.number}
                className="group relative overflow-hidden rounded-3xl border border-[#EAE8F5] bg-white p-7 shadow-[0_8px_30px_rgba(35,30,90,0.04)] transition-all duration-300 hover:-translate-y-2 hover:border-[#CFC8FF] hover:shadow-[0_20px_45px_rgba(91,75,219,0.12)] sm:p-8"
              >
                {/* Icon and Number */}
                <div className="mb-7 flex items-center justify-between">
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl ${benefit.light} transition-transform duration-300 group-hover:scale-110`}
                  >
                    <Icon
                      size={27}
                      strokeWidth={1.8}
                      className="text-[#5B4BDB]"
                    />
                  </div>

                  <span className="text-sm font-bold tracking-widest text-[#D5D1E8]">
                    {benefit.number}
                  </span>
                </div>

                {/* Content */}
                <h3 className="mb-3 text-xl font-bold text-[#17152F] transition-colors group-hover:text-[#5B4BDB]">
                  {benefit.title}
                </h3>

                <p className="text-sm leading-7 text-gray-500 sm:text-base">
                  {benefit.description}
                </p>

                {/* Bottom Accent */}
                <div
                  className={`mt-7 h-1 w-12 rounded-full bg-gradient-to-r ${benefit.color} transition-all duration-300 group-hover:w-24`}
                />

                {/* Hover Decoration */}
                <div className="pointer-events-none absolute -bottom-12 -right-12 h-32 w-32 rounded-full bg-[#F7F6FF] opacity-0 transition-all duration-300 group-hover:scale-150 group-hover:opacity-100" />
              </div>
            );
          })}
        </div>

        {/* Bottom Highlight */}
        <div className="mt-12 overflow-hidden rounded-3xl bg-gradient-to-r from-[#5B4BDB] via-[#6255DE] to-[#2399F2] p-7 shadow-xl shadow-[#5B4BDB]/15 sm:p-10">
          <div className="flex flex-col items-center justify-between gap-7 text-center sm:flex-row sm:text-left">
            <div className="max-w-xl">
              <div className="mb-3 flex items-center justify-center gap-2 text-sm font-semibold text-white/80 sm:justify-start">
                <CheckCircle2 size={17} />
                <span>Start Your Journey Today</span>
              </div>

              <h3 className="text-2xl font-extrabold text-white sm:text-3xl">
                Your Talent Can Take You Further.
              </h3>

              <p className="mt-3 text-sm leading-7 text-white/75 sm:text-base">
                Discover opportunities, connect with brands and turn
                your skills into meaningful experiences.
              </p>
            </div>

            <a
              href="/signup/student"
              className="inline-flex shrink-0 items-center gap-3 rounded-xl bg-white px-7 py-4 text-sm font-bold text-[#5B4BDB] shadow-lg transition-all hover:-translate-y-1 hover:bg-[#F4F2FF]"
            >
              Join ReachKet
              <ArrowUpRight size={18} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export default StudentBenefitsSection;
