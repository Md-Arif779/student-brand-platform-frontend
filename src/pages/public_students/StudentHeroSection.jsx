
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  CheckCircle2,
  GraduationCap,
  Sparkles,
  Wallet,
  Zap,
  Users,
  TrendingUp,
} from "lucide-react";

function StudentHeroSection() {
  return (
    <section className="relative isolate overflow-hidden bg-[#F7F7FF]">
      {/* Background Decorations */}
      <div className="pointer-events-none absolute -left-32 top-10 h-80 w-80 rounded-full bg-[#DCD6FF]/60 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-[#D9EFFF]/70 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-2 lg:gap-12 lg:px-10 lg:py-24">
        {/* Left Content */}
        <div className="relative z-10">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#DCD6FF] bg-white/80 px-4 py-2 shadow-sm">
            <Sparkles size={16} className="text-[#5B4BDB]" />
            <span className="text-sm font-semibold text-[#5B4BDB]">
              Built for Students. Powered by Opportunities.
            </span>
          </div>

          <h1 className="max-w-2xl text-4xl font-extrabold leading-[1.13] tracking-tight text-[#17152F] sm:text-5xl lg:text-[58px]">
            Your Skills Deserve
            <span className="mt-2 block bg-gradient-to-r from-[#5B4BDB] via-[#477DEB] to-[#2399F2] bg-clip-text text-transparent">
              Real Opportunities.
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-base leading-8 text-gray-600 sm:text-lg">
            Turn your university journey into real-world experience.
            Discover paid GIGs, collaborate with leading brands, develop
            practical skills and build a career while you study.
          </p>

          {/* Key Benefits */}
          <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3">
            {[
              "Paid GIG Opportunities",
              "Real Brand Experience",
              "Flexible Work Options",
            ].map((item) => (
              <div key={item} className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-[#5B4BDB]" />
                <span className="text-sm font-medium text-[#393650]">
                  {item}
                </span>
              </div>
            ))}
          </div>

          {/* CTA Buttons */}
          <div className="mt-9 flex flex-col gap-4 sm:flex-row">
            <Link
              to="/gigs"
              className="group inline-flex items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-[#5B4BDB] to-[#477DEB] px-7 py-4 text-sm font-bold text-white shadow-lg shadow-[#5B4BDB]/25 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-[#5B4BDB]/30"
            >
              Explore Opportunities
              <ArrowRight
                size={19}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>

            <Link
              to="/signup/student"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DCD8F0] bg-white px-7 py-4 text-sm font-bold text-[#5B4BDB] shadow-sm transition-all hover:-translate-y-1 hover:border-[#5B4BDB] hover:shadow-md"
            >
              Join as Student
              <ArrowUpRight size={18} />
            </Link>
          </div>

          {/* Trust Information */}
          <div className="mt-10 flex items-center gap-4 border-t border-[#E4E1F2] pt-7">
            <div className="flex -space-x-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-[#E9E5FF] text-[#5B4BDB]">
                <GraduationCap size={19} />
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-[#E4F3FF] text-[#2399F2]">
                <BriefcaseBusiness size={18} />
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-[#F1E9FF] text-[#8056D9]">
                <Users size={18} />
              </div>
            </div>

            <div>
              <p className="text-sm font-bold text-[#17152F]">
                Your Future Starts Here
              </p>
              <p className="mt-0.5 text-xs text-gray-500">
                Learn, work, earn and grow with ReachKet.
              </p>
            </div>
          </div>
        </div>

        {/* Right Visual */}
        <div className="relative mx-auto w-full max-w-[560px] lg:ml-auto">
          {/* Main Image */}
          <div className="relative overflow-hidden rounded-[32px] border-[7px] border-white bg-white shadow-[0_25px_70px_rgba(61,53,140,0.16)]">
            <img
              src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=85"
              alt="University students collaborating and studying together"
              className="h-[390px] w-full object-cover sm:h-[480px]"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#17152F]/60 via-transparent to-transparent" />

            <div className="absolute bottom-6 left-6 right-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                <Sparkles size={14} />
                Student Opportunities
              </div>

              <h3 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
                Learn. Experience. Earn.
              </h3>

              <p className="mt-2 max-w-sm text-sm leading-6 text-white/85">
                Make your skills count through real opportunities with brands.
              </p>
            </div>
          </div>

          {/* Floating Opportunity Card */}
          <div className="absolute -left-5 top-12 hidden w-52 rounded-2xl border border-[#EAE7FA] bg-white p-4 shadow-xl shadow-[#5B4BDB]/10 sm:block lg:-left-12">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0EEFF] text-[#5B4BDB]">
                <Wallet size={20} />
              </div>
              <div>
                <p className="text-xs text-gray-500">Student Benefit</p>
                <p className="text-sm font-bold text-[#17152F]">
                  Earn While Learning
                </p>
              </div>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#EEEAFB]">
              <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-[#5B4BDB] to-[#2399F2]" />
            </div>
          </div>

          {/* Floating Growth Card */}
          <div className="absolute -bottom-7 -right-3 w-56 rounded-2xl border border-[#EAE7FA] bg-white p-4 shadow-xl shadow-[#2399F2]/10 sm:-right-7">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF5FF] text-[#2399F2]">
                <TrendingUp size={20} />
              </div>
              <div>
                <p className="text-xs text-gray-500">Your Journey</p>
                <p className="text-sm font-bold text-[#17152F]">
                  Career Growth
                </p>
              </div>
              <Zap size={17} className="ml-auto text-[#5B4BDB]" />
            </div>
            <p className="mt-3 text-xs leading-5 text-gray-500">
              Build skills and gain experience through real brand projects.
            </p>
          </div>

          {/* Decorative Circle */}
          <div className="pointer-events-none absolute -right-8 -top-8 -z-10 h-32 w-32 rounded-full border-[18px] border-[#DCD6FF]/70" />
          <div className="pointer-events-none absolute -bottom-12 -left-10 -z-10 h-28 w-28 rounded-full bg-[#D9EFFF]/80 blur-xl" />
        </div>
      </div>
    </section>
  );
}

export default StudentHeroSection;
