
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Users,
  Sparkles,
} from "lucide-react";

function BrandHeroSection() {
  return (
    <section className="relative overflow-hidden bg-[#F7F7FF]">
      {/* Background Decoration */}
      <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-purple-200/40 blur-3xl" />
      <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-blue-200/40 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 py-20 md:grid-cols-2 md:py-28 lg:px-8">

        {/* Left Content */}
        <div>
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-purple-200 bg-white px-4 py-2 text-sm font-semibold text-[#5B4BDB] shadow-sm">
            <Sparkles size={16} />
            <span>For Brands & Businesses</span>
          </div>

          <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-[#17152F] sm:text-5xl lg:text-6xl">
            Connect With
            <span className="block text-[#5B4BDB]">
              Campus Talent.
            </span>
            Build Your Brand.
          </h1>

          <p className="mt-6 max-w-xl text-base leading-8 text-gray-600 md:text-lg">
            Discover talented university students, launch impactful campus
            campaigns, and turn real student creativity into meaningful
            brand growth.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              to="/signup/brand"
              className="inline-flex items-center gap-2 rounded-xl bg-[#5B4BDB] px-7 py-4 font-semibold text-white shadow-lg shadow-purple-200 transition hover:-translate-y-1 hover:bg-[#4938C5]"
            >
              Create a Campaign
              <ArrowRight size={19} />
            </Link>

            <Link
              to="/students"
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-7 py-4 font-semibold text-[#17152F] transition hover:-translate-y-1 hover:border-purple-300 hover:text-[#5B4BDB]"
            >
              Explore Students
              <ArrowUpRight size={19} />
            </Link>
          </div>

          <div className="mt-12 flex flex-wrap gap-8">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-100 text-[#5B4BDB]">
                <Users size={22} />
              </div>
              <div>
                <p className="font-bold text-[#17152F]">Campus Talent</p>
                <p className="text-sm text-gray-500">Connect with students</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                <BriefcaseBusiness size={22} />
              </div>
              <div>
                <p className="font-bold text-[#17152F]">Real Campaigns</p>
                <p className="text-sm text-gray-500">Create brand opportunities</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Image */}
        <div className="relative mx-auto w-full max-w-xl">
          <div className="absolute -right-5 -top-5 h-32 w-32 rounded-3xl bg-[#A78BFA]/30" />
          <div className="absolute -bottom-5 -left-5 h-32 w-32 rounded-3xl bg-[#2399F2]/20" />

          <div className="relative overflow-hidden rounded-[2rem] shadow-2xl">
            <img
              src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1200&q=85"
              alt="Brand team collaborating on a campaign"
              className="h-[380px] w-full object-cover sm:h-[480px]"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#17152F]/50 via-transparent to-transparent" />
          </div>

          {/* Floating Card */}
          <div className="absolute -bottom-7 left-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-xl sm:-left-10 sm:p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100 text-[#5B4BDB]">
                <Sparkles size={24} />
              </div>
              <div>
                <p className="font-bold text-[#17152F]">
                  Your Next Campaign
                </p>
                <p className="text-sm text-gray-500">
                  Starts with the right talent
                </p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}

export default BrandHeroSection;
