
import { useState } from "react";
import {
  Link,
  NavLink,
  useNavigate,
} from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Menu,
  X,
  ArrowUpRight,
  LayoutDashboard,
  LogOut,
  UserRound,
  GraduationCap,
  Building2,
  BriefcaseBusiness,
  UserCircle,
} from "lucide-react";
import { logoutSuccess } from "../../features/auth/authSlice";

const navLinkClass = ({ isActive }) =>
  `flex items-center gap-2 rounded-full px-4 py-2.5 text-[14px] font-semibold transition-all duration-200 ${
    isActive
      ? "bg-blue-50 text-blue-700"
      : "text-slate-600 hover:bg-slate-50 hover:text-blue-700"
  }`;

function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);

  const { user, isAuthenticated } = useSelector(
    (state) => state.auth
  );

  const role = String(user?.role || "").trim().toUpperCase();

  const dashboardPath =
    role === "BRAND"
      ? "/brand/dashboard"
      : role === "STUDENT"
        ? "/student/dashboard"
        : role === "ADMIN" || role === "SUPERUSER"
          ? "/admin/dashboard"
          : "/";

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const handleLogout = () => {
    dispatch(logoutSuccess());
    closeMenu();
    navigate("/login", { replace: true });
  };

  // Role-based navigation
  const getRoleLinks = () => {
    if (!isAuthenticated) return [];

    if (role === "STUDENT") {
      return [
        {
          label: "Dashboard",
          path: "/student/dashboard",
        },
        {
          label: "My Profile",
          path: "/student/profile",
        },
        {
          label: "Verification",
          path: "/student/verification",
        },
      ];
    }

    if (role === "BRAND") {
      return [
        {
          label: "Dashboard",
          path: "/brand/dashboard",
        },
        {
          label: "Company Profile",
          path: "/brand/profile",
        },
        {
          label: "My GIGs",
          path: "/brand/gigs",
        },
      ];
    }

    if (role === "ADMIN" || role === "SUPERUSER") {
      return [
        {
          label: "Admin Dashboard",
          path: "/admin/dashboard",
        },
      ];
    }

    return [];
  };

  const roleLinks = getRoleLinks();

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/90 backdrop-blur-2xl">

      <nav className="mx-auto flex h-[82px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">

        {/* Logo */}
        <Link
          to="/"
          onClick={closeMenu}
          className="group flex shrink-0 items-center"
        >
          <img
            src="/images/ReachKet_final_logo3.png"
            alt="ReachKet"
            className="h-12 w-auto object-contain transition duration-300 group-hover:scale-[1.03]"
          />
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-1 rounded-full border border-slate-100 bg-slate-50/70 p-1.5 lg:flex">

          <NavLink
            to="/"
            end
            className={navLinkClass}
          >
            Home
          </NavLink>

          {!isAuthenticated ? (
            <>
              <NavLink
                to="/students"
                className={navLinkClass}
              >
                Students
              </NavLink>

              <NavLink
                to="/brands"
                className={navLinkClass}
              >
                Brands
              </NavLink>

              <NavLink
                to="/gigs"
                className={navLinkClass}
              >
                How It Works
              </NavLink>
            </>
          ) : (
            roleLinks.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={navLinkClass}
              >
                {item.label}
              </NavLink>
            ))
          )}

        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 lg:flex">

          {isAuthenticated ? (
            <>
              {/* User Information */}
              <div className="flex items-center gap-2.5 rounded-full border border-slate-100 bg-slate-50/80 py-1.5 pl-2 pr-4">

                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-500/20">
                  <UserRound size={17} />
                </div>

                <div className="max-w-[120px]">
                  <p className="truncate text-sm font-bold text-slate-800">
                    {user?.first_name || user?.username || "User"}
                  </p>

                  <p className="text-[11px] font-medium text-slate-500">
                    {role === "BRAND"
                      ? "Brand Account"
                      : role === "STUDENT"
                        ? "Student Account"
                        : "Administrator"}
                  </p>
                </div>

              </div>

              {/* Dashboard Button */}
              <Link
                to={dashboardPath}
                className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-600/30"
              >
                <LayoutDashboard size={16} />

                Dashboard

                <ArrowUpRight
                  size={15}
                  className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>

              {/* Logout Button */}
              <button
                onClick={handleLogout}
                title="Logout"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              >
                <LogOut size={17} />
              </button>
            </>
          ) : (
            <>
              {/* Login */}
              <Link
                to="/login"
                className="rounded-full px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50 hover:text-blue-700"
              >
                Log in
              </Link>

              {/* Get Started */}
              <Link
                to="/signup"
                className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-600/30"
              >
                Get Started

                <ArrowUpRight
                  size={17}
                  className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>
            </>
          )}

        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50 lg:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? (
            <X size={21} />
          ) : (
            <Menu size={21} />
          )}
        </button>

      </nav>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div className="border-t border-slate-100 bg-white px-5 pb-6 pt-4 shadow-xl shadow-slate-900/5 lg:hidden">

          <div className="mx-auto max-w-7xl space-y-1">

            {/* Home */}
            <NavLink
              to="/"
              end
              onClick={closeMenu}
              className={navLinkClass}
            >
              Home
            </NavLink>

            {!isAuthenticated ? (
              <>
                {/* Students */}
                <NavLink
                  to="/students"
                  onClick={closeMenu}
                  className={navLinkClass}
                >
                  <GraduationCap size={17} />
                  Students
                </NavLink>

                {/* Brands */}
                <NavLink
                  to="/brands"
                  onClick={closeMenu}
                  className={navLinkClass}
                >
                  <Building2 size={17} />
                  Brands
                </NavLink>

                {/* Explore GIGs */}
                <NavLink
                  to="/gigs"
                  onClick={closeMenu}
                  className={navLinkClass}
                >
                  <BriefcaseBusiness size={17} />
                  Explore GIGs
                </NavLink>
              </>
            ) : (
              <>
                {/* Authenticated User Navigation */}
                {roleLinks.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={closeMenu}
                    className={navLinkClass}
                  >
                    {item.label}
                  </NavLink>
                ))}
              </>
            )}

            <div className="my-4 border-t border-slate-100" />

            {/* Mobile User Actions */}
            {isAuthenticated ? (
              <>
                {/* User Information */}
                <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4">

                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                    <UserCircle size={23} />
                  </div>

                  <div>
                    <p className="text-sm font-bold text-slate-800">
                      {user?.first_name || user?.username || "User"}
                    </p>

                    <p className="mt-0.5 text-xs font-medium text-slate-500">
                      {role}
                    </p>
                  </div>

                </div>

                {/* Dashboard */}
                <Link
                  to={dashboardPath}
                  onClick={closeMenu}
                  className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20"
                >
                  <LayoutDashboard size={17} />
                  Go to Dashboard
                </Link>

                {/* Logout */}
                <button
                  onClick={handleLogout}
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-red-100 px-4 py-3.5 text-sm font-bold text-red-600 transition hover:bg-red-50"
                >
                  <LogOut size={17} />
                  Logout
                </button>

              </>
            ) : (
              /* Guest Actions */
              <div className="grid grid-cols-2 gap-3 pt-2">

                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="rounded-xl border border-slate-200 px-4 py-3.5 text-center text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                >
                  Log in
                </Link>

                <Link
                  to="/signup"
                  onClick={closeMenu}
                  className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-3.5 text-center text-sm font-bold text-white shadow-lg shadow-blue-600/20"
                >
                  Get Started
                </Link>

              </div>
            )}

          </div>
        </div>
      )}

    </header>
  );
}

export default Navbar;
