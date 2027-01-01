
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  GraduationCap,
  Sparkles,
  Video,
  Megaphone,
  CheckCircle2,
  Search,
  MapPin,
  Clock3,
  Users,
  Zap,
  Star,
} from "lucide-react";

function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-[#F7F7FF]">

      {/* Background Effects */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-40 -top-40 h-[600px] w-[600px] rounded-full bg-[#DCD6FF]/70 blur-[110px]" />
        <div className="absolute -bottom-48 -left-40 h-[550px] w-[550px] rounded-full bg-[#D9ECFF]/80 blur-[120px]" />

        <div
          className="absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage:
              "radial-gradient(#8B82D8 0.8px, transparent 0.8px)",
            backgroundSize: "26px 26px",
          }}
        />
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:px-10 lg:py-28">

        {/* LEFT CONTENT */}
        <div className="relative z-10">

          {/* Eyebrow */}
          <div className="inline-flex items-center gap-2 rounded-full border border-[#DDD9FF] bg-white px-4 py-2 shadow-sm">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#EAE7FF] text-[#5B4BDB]">
              <Sparkles size={15} />
            </span>

            <span className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#5B4BDB] sm:text-sm">
              Where Student Talent Gets Paid
            </span>
          </div>

          {/* Main Heading */}
          <h1 className="mt-8 max-w-2xl text-[46px] font-black leading-[1.08] tracking-[-2.5px] text-[#17152F] sm:text-6xl lg:text-[72px]">
            Your Career Starts

            <br />

            Before Graduation.

            <br />

            <span className="bg-gradient-to-r from-[#5B4BDB] via-[#7865F5] to-[#2399F2] bg-clip-text text-transparent">
              Learn. Work. Earn. Grow.
            </span>
          </h1>

          {/* Description */}
          <p className="mt-7 max-w-xl text-base leading-8 text-[#686780] sm:text-lg">
            ReachKet is where students meet real brands. Showcase your
            talent, work on meaningful projects, gain practical
            experience, and get paid while building your professional
            future.
          </p>

          {/* CTA Buttons */}
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">

            <Link
              to="/signup/student"
              className="group inline-flex items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-[#5B4BDB] to-[#7865F5] px-7 py-4 font-bold text-white shadow-lg shadow-[#5B4BDB]/25 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#5B4BDB]/30"
            >
              <GraduationCap size={20} />

              Join as Student

              <ArrowRight
                size={18}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>

            <Link
              to="/signup/brand"
              className="group inline-flex items-center justify-center gap-3 rounded-xl border border-[#DCD9F4] bg-white px-7 py-4 font-bold text-[#282447] shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#A99EFF] hover:bg-[#F3F1FF]"
            >
              <BriefcaseBusiness size={19} />

              Hire Student Talent

              <ArrowUpRight
                size={18}
                className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
              />
            </Link>

          </div>

          {/* Core Benefits */}
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
            {[
              "Show Your Talent",
              "Get Paid",
              "Build Your Future",
            ].map((item) => (
              <div
                key={item}
                className="flex items-center gap-2 text-sm font-semibold text-[#686780]"
              >
                <CheckCircle2
                  size={17}
                  className="text-[#5B4BDB]"
                />

                {item}
              </div>
            ))}
          </div>

          {/* Brand Connection */}
          <div className="mt-12 flex items-center gap-4 border-t border-[#E4E1F5] pt-7">

            <div className="flex -space-x-3">

              <div className="flex h-11 w-11 items-center justify-center rounded-full border-[3px] border-[#F7F7FF] bg-[#E8E3FF] text-[#5B4BDB]">
                <GraduationCap size={19} />
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-full border-[3px] border-[#F7F7FF] bg-[#DDEEFF] text-[#2686D9]">
                <Users size={18} />
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-full border-[3px] border-[#F7F7FF] bg-[#EEE3FF] text-[#8955D8]">
                <BriefcaseBusiness size={18} />
              </div>

            </div>

            <div>
              <p className="text-sm font-extrabold text-[#17152F]">
                Where Students Meet Real Brands.
              </p>

              <p className="mt-0.5 text-xs text-[#85839D]">
                Real connections. Real projects. Real opportunities.
              </p>
            </div>

          </div>

        </div>

        {/* RIGHT VISUAL */}
        <div className="relative mx-auto w-full max-w-[540px]">

          {/* Decorative Background */}
          <div className="absolute -inset-5 rotate-3 rounded-[40px] bg-gradient-to-br from-[#A99EFF] via-[#D8D2FF] to-[#9ED5FF] opacity-70" />

          <div className="absolute -right-8 -top-10 h-28 w-28 rounded-full border-[18px] border-[#C9C1FF]/50" />

          {/* Main Dashboard */}
          <div className="relative overflow-hidden rounded-[30px] border border-white bg-white p-5 shadow-[0_30px_90px_-25px_rgba(65,55,145,0.25)] sm:p-7">

            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#F0EFF8] pb-5">

              <div>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#6C5CE7]" />

                  <p className="text-xs font-extrabold uppercase tracking-[0.13em] text-[#8B89A4]">
                    ReachKet Marketplace
                  </p>
                </div>

                <h2 className="mt-2 text-2xl font-black tracking-tight text-[#17152F] sm:text-[28px]">
                  Discover Opportunities.
                </h2>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#E9E5FF] to-[#DCEBFF] text-[#5B4BDB]">
                <BriefcaseBusiness size={23} />
              </div>

            </div>

            {/* Search */}
            <div className="mt-5 flex items-center gap-3 rounded-xl border border-[#EAE8F5] bg-[#FAFAFF] px-4 py-3.5">
              <Search size={18} className="text-[#9996B4]" />

              <span className="flex-1 text-sm text-[#A4A2B7]">
                Search skills, projects, opportunities...
              </span>

              <div className="rounded-lg bg-[#5B4BDB] px-3 py-1.5 text-xs font-bold text-white">
                Search
              </div>
            </div>

            {/* Featured Header */}
            <div className="mb-4 mt-7 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-[#9996B4]">
                  Discover what is possible
                </p>

                <h3 className="mt-1 text-base font-black text-[#17152F]">
                  Featured Opportunities
                </h3>
              </div>

              <Link
                to="/gigs"
                className="flex items-center gap-1 text-xs font-bold text-[#5B4BDB] hover:text-[#392CA8]"
              >
                View all
                <ArrowUpRight size={14} />
              </Link>
            </div>

            {/* Opportunity 1 */}
            <div className="group rounded-2xl border border-[#ECEAF7] bg-white p-4 transition duration-300 hover:-translate-y-1 hover:border-[#C7C0FF] hover:shadow-lg hover:shadow-[#5B4BDB]/10">

              <div className="flex items-start gap-3">

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#EEE9FF] to-[#E1DCFF] text-[#6551D8]">
                  <Megaphone size={23} />
                </div>

                <div className="min-w-0 flex-1">

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-black tracking-wider text-[#6551D8]">
                      CAMPUS AMBASSADOR
                    </span>

                    <span className="rounded-full bg-[#F0EDFF] px-2 py-1 text-[9px] font-bold text-[#6551D8]">
                      BRAND GIG
                    </span>
                  </div>

                  <h4 className="mt-2 font-bold text-[#25223F]">
                    Become a Campus Ambassador
                  </h4>

                  <p className="mt-1 text-sm text-[#9290A7]">
                    Represent brands at your university.
                  </p>

                  <div className="mt-3 flex flex-wrap gap-4 text-xs text-[#9290A7]">
                    <span className="flex items-center gap-1">
                      <MapPin size={13} />
                      On-site / Hybrid
                    </span>

                    <span className="flex items-center gap-1">
                      <Clock3 size={13} />
                      Flexible Work
                    </span>
                  </div>

                </div>

                <ArrowUpRight
                  size={18}
                  className="shrink-0 text-[#B7B4CB] transition group-hover:text-[#5B4BDB]"
                />

              </div>
            </div>

            {/* Opportunity 2 */}
            <div className="group mt-3 rounded-2xl border border-[#ECEAF7] bg-white p-4 transition duration-300 hover:-translate-y-1 hover:border-[#B9DFFF] hover:shadow-lg hover:shadow-[#2994E8]/10">

              <div className="flex items-start gap-3">

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#E1F2FF] to-[#D5E8FF] text-[#2585D4]">
                  <Video size={23} />
                </div>

                <div className="min-w-0 flex-1">

                  <span className="text-[10px] font-black tracking-wider text-[#2585D4]">
                    CONTENT CREATION
                  </span>

                  <h4 className="mt-2 font-bold text-[#25223F]">
                    Create Content for Brands
                  </h4>

                  <p className="mt-1 text-sm text-[#9290A7]">
                    Turn creativity into real-world experience.
                  </p>

                  <div className="mt-3 flex flex-wrap gap-4 text-xs text-[#9290A7]">
                    <span className="flex items-center gap-1">
                      <MapPin size={13} />
                      Remote
                    </span>

                    <span className="flex items-center gap-1">
                      <Clock3 size={13} />
                      Project Based
                    </span>
                  </div>

                </div>

                <ArrowUpRight
                  size={18}
                  className="shrink-0 text-[#B7B4CB] transition group-hover:text-[#2585D4]"
                />

              </div>
            </div>

            {/* Opportunity 3 */}
            <div className="mt-3 flex items-center gap-3 rounded-2xl border border-[#ECEAF7] bg-[#FAFAFF] p-3.5">

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E7F6F0] text-[#269B70]">
                <Zap size={20} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-extrabold text-[#25223F]">
                  Your next big break starts here.
                </p>

                <p className="mt-0.5 text-xs text-[#9290A7]">
                  Explore projects that match your skills.
                </p>
              </div>

              <Star
                size={18}
                className="shrink-0 fill-[#F3C969] text-[#F3C969]"
              />
            </div>

            {/* Bottom Banner */}
            <div className="relative mt-5 overflow-hidden rounded-2xl bg-gradient-to-r from-[#4033B8] via-[#6250DB] to-[#398EE5] p-5">

              <div className="absolute -right-8 -top-12 h-36 w-36 rounded-full border-[20px] border-white/10" />

              <div className="absolute -bottom-16 right-24 h-32 w-32 rounded-full bg-white/10" />

              <div className="relative flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold tracking-wide text-[#DCD7FF]">
                    YOUR POTENTIAL IS LIMITLESS
                  </p>

                  <h3 className="mt-2 text-lg font-black text-white">
                    Make Your Skills Count.
                  </h3>
                </div>

                <Link
                  to="/signup/student"
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-[#5B4BDB] transition duration-300 hover:scale-110"
                  aria-label="Join as a student"
                >
                  <ArrowRight size={21} />
                </Link>
              </div>

            </div>

          </div>

          {/* Floating Student Card */}
          <div className="absolute -left-5 top-20 hidden items-center gap-3 rounded-2xl border border-white bg-white p-3.5 shadow-xl shadow-[#5145B5]/10 sm:flex lg:-left-12">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAE6FF] text-[#5B4BDB]">
              <GraduationCap size={23} />
            </div>

            <div>
              <p className="text-[11px] font-medium text-[#9996B4]">
                Student Community
              </p>

              <p className="text-sm font-black text-[#25223F]">
                Learn & Grow
              </p>
            </div>

          </div>

          {/* Floating Brand Card */}
          <div className="absolute -bottom-5 -right-3 hidden items-center gap-3 rounded-2xl border border-white bg-white p-3.5 shadow-xl shadow-[#5145B5]/10 sm:flex lg:-right-9">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E4F1FF] text-[#2585D4]">
              <BriefcaseBusiness size={21} />
            </div>

            <div>
              <p className="text-[11px] font-medium text-[#9996B4]">
                Brand Partnership
              </p>

              <p className="text-sm font-black text-[#25223F]">
                Find New Talent
              </p>
            </div>

          </div>

        </div>

      </div>

      {/* Bottom Accent */}
      <div className="h-1 bg-gradient-to-r from-[#5B4BDB] via-[#A78BFA] to-[#2399F2]" />

    </section>
  );
}

export default HeroSection;
