
import { useCallback, useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { useSelector } from "react-redux";
import api from "../../api/axios";

// ==========================================
// SIDEBAR SVG ICONS
// ==========================================

const icons = {
  dashboard: (
    <>
      <rect x="3" y="3" width="8" height="8" rx="2" />
      <rect x="13" y="3" width="8" height="5" rx="2" />
      <rect x="13" y="10" width="8" height="11" rx="2" />
      <rect x="3" y="13" width="8" height="8" rx="2" />
    </>
  ),

  bell: (
    <>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
      <path d="M10 21h4" />
    </>
  ),

  building: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M9 21V9h6v12M7 7h.01M17 7h.01M7 11h.01M17 11h.01" />
    </>
  ),

  shield: (
    <>
      <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),

  users: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="10" cy="7" r="4" />
      <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),

  briefcase: (
    <>
      <rect x="3" y="7" width="18" height="14" rx="2" />
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" />
    </>
  ),

  plus: (
    <>
      <path d="M12 5v14M5 12h14" />
    </>
  ),

  file: (
    <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
      <path d="M14 2v6h6M8 13h8M8 17h8" />
    </>
  ),

  graduation: (
    <>
      <path d="m22 10-10-5-10 5 10 5 10-5Z" />
      <path d="M6 12v5c3 3 9 3 12 0v-5M22 10v6" />
    </>
  ),

  handshake: (
    <>
      <path d="m11 17 2 2a2 2 0 0 0 3-3l-3-3M8 14l-2 3a2 2 0 0 0 3 3l2-2" />
      <path d="m2 11 5-5 5 2 5-2 5 5-4 6-4-3-4 3-5-5Z" />
    </>
  ),

  message: (
    <>
      <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
    </>
  ),

  star: (
    <>
      <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" />
    </>
  ),

  wallet: (
    <>
      <rect x="3" y="5" width="18" height="15" rx="2" />
      <path d="M3 9h18M16 14h.01M7 5V3h11" />
    </>
  ),

  credit: (
    <>
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <path d="M2 10h20M6 15h4" />
    </>
  ),

  "credit-card": (
    <>
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <path d="M2 10h20M6 15h4" />
    </>
  ),

  receipt: (
    <>
      <path d="M4 2v20l4-2 4 2 4-2 4 2V2l-4 2-4-2-4 2-4-2Z" />
      <path d="M8 9h8M8 13h8" />
    </>
  ),

  chart: (
    <>
      <path d="M3 3v18h18" />
      <path d="m19 9-5 5-4-4-5 5" />
    </>
  ),

  download: (
    <>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <path d="m7 10 5 5 5-5M12 15V3" />
    </>
  ),

  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.6-1.4-2.4 1.4-1.1a8 8 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.6 1.4 2.4-1.4 1.1a8 8 0 0 1 0 2Z" />
    </>
  ),

  help: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01" />
    </>
  ),

  skills: (
    <>
      <path d="M12 3v18M3 12h18" />
      <circle cx="12" cy="12" r="9" />
    </>
  ),

  social: (
    <>
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <path d="m8.7 10.5 6.6-4M8.7 13.5l6.6 4" />
    </>
  ),
};

// ==========================================
// ICON COMPONENT
// ==========================================

function SidebarIcon({ name }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-[19px] w-[19px] shrink-0"
      aria-hidden="true"
    >
      {icons[name] || icons.file}
    </svg>
  );
}

// ==========================================
// BRAND SIDEBAR
// ==========================================

const brandSections = [
  {
    title: "Workspace",
    links: [
      {
        label: "Dashboard",
        to: "/brand/dashboard",
        icon: "dashboard",
        active: true,
        end: true,
      },
      {
        label: "Notifications",
        to: "/brand/notifications",
        icon: "bell",
        active: true,
      },
    ],
  },
  {
    title: "Company Management",
    links: [
      {
        label: "Company Profile",
        to: "/brand/profile",
        icon: "building",
        active: true,
      },
      {
        label: "Business Verification",
        to: "/brand/verification",
        icon: "shield",
      },
      {
        label: "Team Members",
        to: "/brand/team",
        icon: "users",
      },
    ],
  },
  {
    title: "Campaign Management",
    links: [
      {
        label: "My GIGs",
        to: "/brand/gigs",
        icon: "briefcase",
        active: true,
        end: true,
      },
      {
        label: "Create GIG",
        to: "/brand/gigs/create",
        icon: "plus",
        active: true,
      },
      {
        label: "Drafts",
        to: "/brand/gigs/drafts",
        icon: "file",
        active: true,
      },
      {
        label: "Applications",
        to: "/brand/applications",
        icon: "users",
        active: true,
      },
      {
        label: "Selected Students",
        to: "/brand/selected-students",
        icon: "graduation",
        active: true,
      },
      {
        label: "Archived Campaigns",
        to: "/brand/gigs/archived",
        icon: "file",
      },
    ],
  },
  {
    title: "Collaboration",
    links: [
      {
        label: "Contracts",
        to: "/brand/contracts",
        icon: "handshake",
        active: true,
      },
      {
        label: "Work Submissions",
        to: "/brand/submissions",
        icon: "download",
        active: true,
      },
      {
        label: "Messages",
        to: "/brand/messages",
        icon: "message",
      },
      {
        label: "Student Reviews",
        to: "/brand/reviews",
        icon: "star",
      },
    ],
  },
  {
    title: "Subscription & Finance",
    links: [
      {
        label: "Packages",
        to: "/brand/packages",
        icon: "wallet",
        active: true,
      },
      {
        label: "My Subscription",
        to: "/brand/subscription",
        icon: "credit-card",
        active: true,
      },
      {
        label: "Payment History",
        to: "/brand/payments",
        icon: "receipt",
        active: true,
      },
      {
        label: "Refund History",
        to: "/brand/refunds",
        icon: "receipt",
        active: true,
      },
      {
        label: "Invoices & Receipts",
        to: "/brand/invoices",
        icon: "receipt",
        active: true,
      },
      {
        label: "Campaign Expenses",
        to: "/brand/expenses",
        icon: "wallet",
        active: true,
      },
    ],
  },
  {
    title: "Insights & Reports",
    links: [
      {
        label: "Campaign Analytics",
        to: "/brand/analytics",
        icon: "chart",
      },
      {
        label: "Reports & Export",
        to: "/brand/reports",
        icon: "download",
      },
    ],
  },
  {
    title: "Account & Support",
    links: [
      {
        label: "Settings",
        to: "/brand/settings",
        icon: "settings",
      },
      {
        label: "Help & Support",
        to: "/brand/support",
        icon: "help",
      },
    ],
  },
];

// ==========================================
// STUDENT SIDEBAR
// Existing student navigation preserved
// ==========================================

const studentSections = [
  {
    title: "Workspace",
    links: [
      {
        label: "Dashboard",
        to: "/student/dashboard",
        icon: "dashboard",
        active: true,
        end: true,
      },
      {
        label: "Notifications",
        to: "/student/notifications",
        icon: "bell",
        active: true,
      },
    ],
  },
  {
    title: "My Profile",
    links: [
      {
        label: "My Profile",
        to: "/student/profile",
        icon: "users",
        active: true,
      },
      {
        label: "Education",
        to: "/student/education",
        icon: "graduation",
        active: true,
      },
      {
        label: "University Verification",
        to: "/student/verification",
        icon: "shield",
        active: true,
      },
      {
        label: "Skills & Interests",
        to: "/student/skills",
        icon: "skills",
        active: true,
      },
      {
        label: "Portfolio",
        to: "/student/portfolio",
        icon: "file",
        active: true,
      },
      {
        label: "Social Profiles",
        to: "/student/social-profiles",
        icon: "social",
        active: true,
      },
    ],
  },
  {
    title: "GIG Marketplace",
    links: [
      {
        label: "Explore GIGs",
        to: "/student/gigs",
        icon: "briefcase",
        active: true,
      },
      {
        label: "My Applications",
        to: "/student/applications",
        icon: "file",
        active: true,
      },
      {
        label: "Saved GIGs",
        to: "/student/saved-gigs",
        icon: "star",
      },
    ],
  },
  {
    title: "My Work",
    links: [
      {
        label: "My Contracts",
        to: "/student/contracts",
        icon: "handshake",
        active: true,
      },
      {
        label: "Work Submissions",
        to: "/student/submissions",
        icon: "download",
        active: true,
      },
      {
        label: "Submission History",
        to: "/student/submissions/history",
        icon: "receipt",
        active: true,
      },
      {
        label: "My Reviews",
        to: "/student/reviews",
        icon: "star",
        active: true,
      },
    ],
  },
  {
    title: "Wallet & Earnings",
    links: [
      {
        label: "My Wallet",
        to: "/student/wallet",
        icon: "wallet",
        active: true,
      },
      {
        label: "Earnings",
        to: "/student/earnings",
        icon: "chart",
        active: true,
      },
      {
        label: "Transactions",
        to: "/student/transactions",
        icon: "credit",
        active: true,
      },
      {
        label: "Withdrawals",
        to: "/student/withdrawals",
        icon: "receipt",
        active: true,
      },
    ],
  },
  {
    title: "Communication",
    links: [
      {
        label: "Messages",
        to: "/student/messages",
        icon: "message",
      },
    ],
  },
  {
    title: "Account & Support",
    links: [
      {
        label: "Settings",
        to: "/student/settings",
        icon: "settings",
      },
      {
        label: "Help & Support",
        to: "/student/support",
        icon: "help",
      },
    ],
  },
];

// ==========================================
// ADMIN SIDEBAR
// ==========================================

const adminSections = [
  {
    title: "Workspace",
    links: [
      {
        label: "Dashboard",
        to: "/admin/dashboard",
        icon: "dashboard",
        active: true,
        end: true,
      },
      {
        label: "Notifications",
        to: "/admin/notifications",
        icon: "bell",
        active: true,
      },
    ],
  },
  {
    title: "User Management",
    links: [
      {
        label: "All Users",
        to: "/admin/users",
        icon: "users",
         active: true,
      },
      {
        label: "Students",
        to: "/admin/students",
        icon: "graduation",
        active: true,
      },
      {
        label: "Brands",
        to: "/admin/brands",
        icon: "building",
        active: true
      },
    ],
  },
  {
    title: "Verification Management",
    links: [
      {
        label: "University Verification",
        to: "/admin/student-verifications",
        icon: "graduation",
        active: true,
      },
      {
        label: "Brand Verification",
        to: "/admin/brand-verifications",
        icon: "shield",
      },
    ],
  },
  {
    title: "Package Management",
    links: [
      {
  label: "All Packages",
  to: "/admin/packages",
  icon: "package",
  active: true,
},
      {
        label: "Create Package",
        to: "/admin/packages/create",
        icon: "plus",
        active: true,
      },
      {
        label: "Subscriptions",
        to: "/admin/subscriptions",
        icon: "credit-card",
      },
    ],
  },
  {
    title: "GIG Management",
    links: [
      {
        label: "All GIGs",
        to: "/admin/gigs",
        icon: "briefcase",
        active: true,
      },
      {
        label: "Pending GIG Review",
        to: "/admin/gigs/pending",
        icon: "file",
        active: true,
      },
      {
        label: "Published GIGs",
        to: "/admin/gigs/published",
        icon: "shield",
        active: true,
      },
      {
        label: "Rejected GIGs",
        to: "/admin/gigs/rejected",
        icon: "file",
        active: true,
      },
      {
  label: "Moderation History",
  to: "/admin/gig-moderation-history",
  icon: "file",
  active: true,
},
    ],
  },
  {
    title: "Collaboration Management",
    links: [
      {
        label: "Applications",
        to: "/admin/applications",
        icon: "users",
        active: true,
      },
      {
        label: "Contracts",
        to: "/admin/contracts",
        icon: "handshake",
        active: true,
      },
      {
        label: "Work Submissions",
        to: "/admin/submissions",
        icon: "download",
        active: true,
      },
    ],
  },
  {
  title: "Finance & Payments",
  links: [
    {
      label: "Payment Accounts",
      to: "/admin/payment-accounts",
      icon: "wallet",
      active: true,
    },
    {
      label: "Manual Payment Review",
      to: "/admin/manual-payments",
      icon: "credit-card",
      active: true,
    },
    {
      label: "Payments",
      to: "/admin/payments",
      icon: "credit",
      active: true,
    },
    {
      label: "Refund Management",
      to: "/admin/refunds",
      icon: "receipt",
      active: true,
    },
    {
      label: "Commission Management",
      to: "/admin/commissions",
      icon: "wallet",
      active: true,
    },
    {
      label: "Withdrawal Requests",
      to: "/admin/withdrawals",
      icon: "receipt",
      active: true,
    },
  ],
},
  {
    title: "Insights & Reports",
    links: [
      {
        label: "Platform Analytics",
        to: "/admin/analytics",
        icon: "chart",
      },
      {
        label: "Reports & Export",
        to: "/admin/reports",
        icon: "download",
      },
    ],
  },
  {
    title: "Account & Support",
    links: [
      {
        label: "Admin Profile",
        to: "/admin/profile",
        icon: "users",
      },
      {
        label: "Platform Settings",
        to: "/admin/settings",
        icon: "settings",
      },
      {
        label: "Help & Support",
        to: "/admin/support",
        icon: "help",
      },
    ],
  },
];

// ==========================================
// SHARED NAVIGATION STYLES
// ==========================================

function navLinkClass({ isActive }) {
  return `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all duration-200 ${
    isActive
      ? "bg-blue-50 text-blue-700 shadow-sm shadow-blue-100/70"
      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
  }`;
}

// ==========================================
// SIDEBAR COMPONENT
// ==========================================

function DashboardSidebar() {
  const { user } = useSelector((state) => state.auth);

  const [unreadCount, setUnreadCount] = useState(0);

  const role = (
    user?.role ||
    user?.user_type ||
    user?.account_type ||
    ""
  ).toUpperCase();

  const isBrand = role === "BRAND";
  const isAdmin = role === "ADMIN" || user?.is_superuser === true;

  const portalName = isAdmin
    ? "Admin Portal"
    : isBrand
      ? "Brand Portal"
      : "Student Portal";

  const sections = isAdmin
    ? adminSections
    : isBrand
      ? brandSections
      : studentSections;

  // ========================================
  // BRAND UNREAD NOTIFICATIONS
  // ========================================

  const fetchUnreadCount = useCallback(async () => {
    if (!isBrand) return;

    try {
      const response = await api.get("/notifications/");

      setUnreadCount(
        Number(response.data?.unread_count || 0)
      );
    } catch (error) {
      console.error(
        "Failed to fetch unread notifications:",
        error
      );
    }
  }, [isBrand]);

  useEffect(() => {
    if (!isBrand) {
      setUnreadCount(0);
      return;
    }

    fetchUnreadCount();

    const interval = setInterval(() => {
      fetchUnreadCount();
    }, 30000);

    return () => clearInterval(interval);
  }, [isBrand, fetchUnreadCount]);

  useEffect(() => {
    if (!isBrand) return;

    const handleNotificationUpdate = () => {
      fetchUnreadCount();
    };

    window.addEventListener(
      "notifications:updated",
      handleNotificationUpdate
    );

    return () => {
      window.removeEventListener(
        "notifications:updated",
        handleNotificationUpdate
      );
    };
  }, [isBrand, fetchUnreadCount]);

  // ========================================
  // RENDER
  // ========================================

  return (
    <aside className="hidden min-h-[calc(100vh-4rem)] w-[280px] shrink-0 flex-col border-r border-slate-200/80 bg-white md:flex">

      {/* SIDEBAR HEADER */}

      <div className="border-b border-slate-100 px-5 py-5">
        <div className="flex items-center gap-3">

          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-200/60">
            <SidebarIcon name="dashboard" />
          </div>

          <div className="min-w-0">
            <h2 className="truncate text-sm font-bold tracking-tight text-slate-900">
              {portalName}
            </h2>

            <p className="mt-0.5 text-xs text-slate-400">
              Opportunity Marketplace
            </p>
          </div>

        </div>
      </div>

      {/* NAVIGATION */}

      <div className="flex-1 overflow-y-auto px-3 py-5">

        <nav className="space-y-7">

          {sections.map((section) => (

            <div key={section.title}>

              <h3 className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.13em] text-slate-400">
                {section.title}
              </h3>

              <div className="space-y-1">

                {section.links.map((link) =>

                  link.active ? (

                    <NavLink
                      key={link.to}
                      to={link.to}
                      end={link.end}
                      className={navLinkClass}
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && (
                            <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-blue-600" />
                          )}

                          <span
                            className={`transition-colors ${
                              isActive
                                ? "text-blue-600"
                                : "text-slate-400 group-hover:text-slate-600"
                            }`}
                          >
                            <SidebarIcon name={link.icon} />
                          </span>

                          <span className="flex-1">
                            {link.label}
                          </span>

                          {isBrand &&
                            link.label === "Notifications" &&
                            unreadCount > 0 && (
                              <span
                                className="min-w-[22px] rounded-full bg-red-100 px-2 py-0.5 text-center text-[10px] font-bold leading-4 text-red-700"
                                aria-label={`${unreadCount} unread notifications`}
                              >
                                {unreadCount > 99
                                  ? "99+"
                                  : unreadCount}
                              </span>
                            )}
                        </>
                      )}
                    </NavLink>

                  ) : (

                    <div
                      key={link.to}
                      className="flex cursor-not-allowed items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] text-slate-400"
                      title="Coming soon"
                    >
                      <SidebarIcon name={link.icon} />

                      <span className="flex-1">
                        {link.label}
                      </span>

                      <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-slate-400">
                        Soon
                      </span>
                    </div>

                  )

                )}

              </div>

            </div>

          ))}

        </nav>

      </div>

      {/* SIDEBAR FOOTER */}

      <div className="border-t border-slate-100 p-4">
        <div className="rounded-xl bg-slate-50 px-3 py-3">

          <p className="text-xs font-semibold text-slate-700">
            Need assistance?
          </p>

          <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
            We're here to help you grow your opportunities.
          </p>

        </div>
      </div>

    </aside>
  );
}

export default DashboardSidebar;
