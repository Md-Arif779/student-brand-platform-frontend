
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-800 bg-[#101C2C] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">

        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">

          {/* Brand */}
          <div>
            <Link to="/" className="inline-flex items-center">
              <img
                src="/images/reachket_test.png"
                alt="ReachKet"
                className="h-12 w-auto object-contain"
              />
            </Link>

            <p className="mt-5 max-w-xs text-sm leading-7 text-slate-400">
              Bangladesh's student opportunity platform.
              Connecting talented students with brands through
              meaningful collaborations, real projects, and
              earning opportunities.
            </p>
          </div>

          {/* Platform */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Platform
            </h3>

            <ul className="mt-5 space-y-4 text-sm">
              <li>
                <Link to="/" className="transition hover:text-[#C6F36B]">
                  Home
                </Link>
              </li>

              <li>
                <Link to="/gigs" className="transition hover:text-[#C6F36B]">
                  Explore GIGs
                </Link>
              </li>

              <li>
                <Link to="/how-it-works" className="transition hover:text-[#C6F36B]">
                  How It Works
                </Link>
              </li>

              <li>
                <Link to="/brands" className="transition hover:text-[#C6F36B]">
                  For Brands
                </Link>
              </li>
            </ul>
          </div>

          {/* Students */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              For Students
            </h3>

            <ul className="mt-5 space-y-4 text-sm">
              <li>
                <Link to="/signup" className="transition hover:text-[#C6F36B]">
                  Join as a Student
                </Link>
              </li>

              <li>
                <Link to="/gigs" className="transition hover:text-[#C6F36B]">
                  Find Opportunities
                </Link>
              </li>

              <li>
                <Link to="/login" className="transition hover:text-[#C6F36B]">
                  Student Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Brands */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              For Brands
            </h3>

            <ul className="mt-5 space-y-4 text-sm">
              <li>
                <Link to="/signup" className="transition hover:text-[#C6F36B]">
                  Hire Student Talent
                </Link>
              </li>

              <li>
                <Link to="/brands" className="transition hover:text-[#C6F36B]">
                  Brand Benefits
                </Link>
              </li>

              <li>
                <Link to="/login" className="transition hover:text-[#C6F36B]">
                  Brand Login
                </Link>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom */}
        <div className="mt-12 flex flex-col gap-5 border-t border-slate-700 pt-7 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between">

          <p>
            © {currentYear} ReachKet. All rights reserved.
          </p>

          <Link
            to="/how-it-works"
            className="inline-flex items-center gap-1 transition hover:text-[#C6F36B]"
          >
            Connecting Students & Brands
            <ArrowUpRight size={15} />
          </Link>

        </div>
      </div>
    </footer>
  );
}

export default Footer;
