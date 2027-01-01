
import { createBrowserRouter } from "react-router-dom";

import PublicLayout from "../layouts/PublicLayout";
import DashboardLayout from "../layouts/DashboardLayout";
import VerifiedStudentRoute from "../features/auth/VerifiedStudentRoute";
import Brandes from "../pages/brandes";
import Students from "../pages/Students";
import Home from "../pages/Home";
import Login from "../pages/accounts/Login";
import Signup from "../pages/accounts/Signup";
import StudentSignup from "../pages/accounts/StudentSignup";
import BrandSignup from "../pages/accounts/BrandSignup";
import VerifyOTP from "../pages/accounts/VerifyOTP";
import HowItWorks from "../pages/HowItWorks";

import StudentProfile from "../pages/student/StudentProfile";
import StudentVerification from "../pages/student/StudentVerification";
import StudentDashboard from "../pages/student/StudentDashboard";

import BrandProfile from "../pages/brand/BrandProfile";
import BrandDashboard from "../pages/brand/BrandDashboard";

import ProtectedRoute from "../features/auth/ProtectedRoute";

import CreateGig from "../pages/gig_management/CreateGig";
import Drafts from "../pages/gig_management/Drafts";
import MyGigs from "../pages/gig_management/MyGigs";
import Applications from "../pages/gig_management/Applications";
import GigDetails from "../pages/gig_management/GigDetails";
import SelectedStudents from "../pages/gig_management/SelectedStudents";
import BrandContracts from "../pages/brand_contract/BrandContracts";
import ContractDetails from "../pages/brand_contract/ContractDetails";
import BrandSubmissions from "../pages/brand_submission/BrandSubmissions";
import SubmissionDetails from "../pages/brand_submission/SubmissionDetails";
import BrandNotifications from "../pages/brand_notifications/BrandNotifications";
import Packages from "../pages/brand_finance/Packages";
import PaymentHistory from "../pages/brand_finance/PaymentHistory";
import RefundHistory from "../pages/brand_finance/RefundHistory";
import MySubscription from "../pages/brand_finance/MySubscription";
import InvoicesReceipts from "../pages/brand_finance/InvoicesReceipts";
import CampaignExpenses from "../pages/brand_finance/CampaignExpenses";

import StudentEducation from "../pages/student/StudentEducation";
import StudentSkillsInterests from "../pages/student/StudentSkillsInterests";
import StudentPortfolio from "../pages/student/StudentPortfolio";
import StudentSocialProfiles from "../pages/student/StudentSocialProfiles";


import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminUsers from "../pages/admin/AdminUsers";
import AdminStudents from "../pages/admin/AdminStudents";
import AdminBrands from "../pages/admin/AdminBrands";
import AdminStudentVerifications from "../pages/admin/AdminStudentVerifications";
import AdminGigs from "../pages/admingig/AdminGigs";
import PendingGigReviews from "../pages/admingig/PendingGigReviews";
import PublishedGigs from "../pages/admingig/PublishedGigs";
import RejectedGigs from "../pages/admingig/RejectedGigs";
import GigModerationHistory from "../pages/admingig/GigModerationHistory";
import AdminApplications from "../pages/admingig/AdminApplications";
import AdminContracts from "../pages/admincontact/AdminContracts";
import AdminSubmissions from "../pages/admincontact/AdminSubmissions";
import AllPackages from "../pages/adminpackage/AllPackages";
import CreatePackage from "../pages/adminpackage/CreatePackage";
import Subscriptions from "../pages/adminpackage/Subscriptions";

import PackageDetails from "../pages/public_home/PackageDetails";
import Checkout from "../pages/brand_payment/Checkout";
import PaymentMethod from "../pages/brand_payment/PaymentMethod";
import PaymentAccounts from "../pages/admin_accounts/PaymentAccounts";
import ManualPaymentReview from "../pages/admin_accounts/ManualPaymentReview";
import Payments from "../pages/admin_accounts/Payments";
import RefundManagement from "../pages/admin_accounts/RefundManagement";
import CommissionManagement from "../pages/admin_accounts/CommissionManagement";
import WithdrawalRequests from "../pages/admin_accounts/WithdrawalRequests";
import PublicGigDetails from "../pages/public_home/GigDetails";
import StudentExploreGigs from "../pages/student_gigs/StudentExploreGigs";
import StudentMyApplications from "../pages/student_gigs/StudentMyApplications";
import StudentMyContracts from "../pages/student_work/StudentMyContracts";
import StudentContractDetails from "../pages/student_work/StudentContractDetails";
import StudentWorkSubmissions from "../pages/student_work/StudentWorkSubmissions";
import StudentSubmissionHistory from "../pages/student_work/StudentSubmissionHistory";
import StudentMyReviews from "../pages/student_work/StudentMyReviews";
import StudentWallet from "../pages/Wallet & Earnings/studentWallet";
import StudentWithdrawals from "../pages/Wallet & Earnings/studentWithdrawals";
import StudentTransactions from "../pages/Wallet & Earnings/studentTransactions";
import StudentEarnings from "../pages/Wallet & Earnings/studentEarnings";
import StudentNotifications from "../pages/student/StudentNotifications";
import StudentDetails from "../pages/public_students/StudentDetails";
import AdminNotifications from "../pages/admin_notification/AdminNotifications";

export const router = createBrowserRouter([
  // Public website
  {
    element: <PublicLayout />,
    children: [
      {
        path: "/",
        element: <Home />,
      },
      {
  path: "students",
  element: <Students />,
},
{
  path: "brands",
  element: <Brandes />,
},
{
  path: "packages/:id",
  element: <PackageDetails />,
},
{
  path: "/gigs/:id",
  element: <PublicGigDetails />,
},

      {
        path: "/login",
        element: <Login />,
      },
      {
        path: "/signup",
        element: <Signup />,
      },
      {
        path: "/signup/student",
        element: <StudentSignup />,
      },
      {
        path: "/signup/brand",
        element: <BrandSignup />,
      },
      {
        path: "/verify-otp",
        element: <VerifyOTP />,
      },
      {
  path: "/how-it-works",
  element: <HowItWorks />,
},
{
  path: "/students/:studentId",
  element: <StudentDetails />,
},

    ],
  },

  // Authenticated user dashboard pages
  
{
  element: <DashboardLayout />,
  children: [
    {
  path: "/admin/dashboard",
  element: (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <AdminDashboard />
    </ProtectedRoute>
  ),
},
{
  path: "/admin/users",
  element: (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <AdminUsers />
    </ProtectedRoute>
  ),
},
{
  path: "/admin/students",
  element: (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <AdminStudents />
    </ProtectedRoute>
  ),
},
{
  path: "/admin/notifications",
  element: (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <AdminNotifications />
    </ProtectedRoute>
  ),
},
{
  path: "/admin/brands",
  element: (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <AdminBrands />
    </ProtectedRoute>
  ),
},
{
  path: "/admin/student-verifications",
  element: (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <AdminStudentVerifications />
    </ProtectedRoute>
  ),
},
{
  path: "/admin/gigs",
  element: (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <AdminGigs />
    </ProtectedRoute>
  ),
},
{
  path: "/admin/gigs/pending",
  element: (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <PendingGigReviews />
    </ProtectedRoute>
  ),
},
{
  path: "/admin/gigs/published",
  element: (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <PublishedGigs />
    </ProtectedRoute>
  ),
},
{
  path: "/admin/gigs/rejected",
  element: (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <RejectedGigs />
    </ProtectedRoute>
  ),
},
{
  path: "/admin/gig-moderation-history",
  element: (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <GigModerationHistory />
    </ProtectedRoute>
  ),
},
{
  path: "/admin/applications",
  element: (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <AdminApplications />
    </ProtectedRoute>
  ),
},
{
  path: "/admin/contracts",
  element: (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <AdminContracts />
    </ProtectedRoute>
  ),
},
{
  path: "admin/submissions",
  element: (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <AdminSubmissions />
    </ProtectedRoute>
  ),
},
{
  path: "admin/packages",
  element: (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <AllPackages />
    </ProtectedRoute>
  ),
},
{
  path: "admin/packages/create",
  element: (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <CreatePackage />
    </ProtectedRoute>
  ),
},
{
  path: "subscriptions",
  element: (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <Subscriptions />
    </ProtectedRoute>
  ),
},
{
  path: "/admin/payment-accounts",
  element: (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <PaymentAccounts />
    </ProtectedRoute>
  ),
},
{
  path: "/admin/manual-payments",
  element: (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <ManualPaymentReview />
    </ProtectedRoute>
  ),
},
{
  path: "/admin/payments",
  element: (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <Payments />
    </ProtectedRoute>
  ),
},
{
  path: "/admin/refunds",
  element: (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <RefundManagement />
    </ProtectedRoute>
  ),
},
{
  path: "/admin/commissions",
  element: (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <CommissionManagement />
    </ProtectedRoute>
  ),
},
{
  path: "/admin/withdrawals",
  element: (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <WithdrawalRequests />
    </ProtectedRoute>
  ),
},

    {
      path: "/brand/dashboard",
      element: (
        <ProtectedRoute allowedRoles={["BRAND"]}>
          <BrandDashboard />
        </ProtectedRoute>
      ),
    },
    {
      path: "/brand/profile",
      element: (
        <ProtectedRoute allowedRoles={["BRAND"]}>
          <BrandProfile />
        </ProtectedRoute>
      ),
    },
    {
  path: "/brand/gigs/create",
  element: (
    <ProtectedRoute allowedRoles={["BRAND"]}>
      <CreateGig />
    </ProtectedRoute>
  ),
},
{
  path: "/brand/gigs/drafts",
  element: (
    <ProtectedRoute allowedRoles={["BRAND"]}>
      <Drafts />
    </ProtectedRoute>
  ),
},
{
  path: "/brand/gigs",
  element: (
    <ProtectedRoute allowedRoles={["BRAND"]}>
      <MyGigs />
    </ProtectedRoute>
  ),
},
{
  path: "/brand/applications",
  element: (
    <ProtectedRoute allowedRoles={["BRAND"]}>
      <Applications />
    </ProtectedRoute>
  ),
},
{
  path: "/brand/gigs/:id",
  element: (
    <ProtectedRoute allowedRoles={["BRAND"]}>
      <GigDetails />
    </ProtectedRoute>
  ),
},
{
  path: "/brand/selected-students",
  element: (
    <ProtectedRoute allowedRoles={["BRAND"]}>
      <SelectedStudents />
    </ProtectedRoute>
  ),
},
{
  path: "/brand/contracts",
  element: (
    <ProtectedRoute allowedRoles={["BRAND"]}>
      <BrandContracts />
    </ProtectedRoute>
  ),
},
{
  path: "/brand/contracts/:id",
  element: (
    <ProtectedRoute allowedRoles={["BRAND"]}>
      <ContractDetails />
    </ProtectedRoute>
  ),
},
{
  path: "/brand/submissions",
  element: (
    <ProtectedRoute allowedRoles={["BRAND"]}>
      <BrandSubmissions />
    </ProtectedRoute>
  ),
},
{
  path: "/brand/submissions/:id",
  element: (
    <ProtectedRoute allowedRoles={["BRAND"]}>
      <SubmissionDetails />
    </ProtectedRoute>
  ),
},
{
  path: "/brand/notifications",
  element: (
    <ProtectedRoute allowedRoles={["BRAND"]}>
      <BrandNotifications />
    </ProtectedRoute>
  ),
},
{
  path: "/brand/packages",
  element: (
    <ProtectedRoute allowedRoles={["BRAND"]}>
      <Packages />
    </ProtectedRoute>
  ),
},
{
  path: "/brand/packages/checkout/:id",
  element: (
    <ProtectedRoute allowedRoles={["BRAND"]}>
      <Checkout />
    </ProtectedRoute>
  ),
},
{
  path: "/brand/payments/:id",
  element: (
    <ProtectedRoute allowedRoles={["BRAND"]}>
      <PaymentMethod />
    </ProtectedRoute>
  ),
},
{
  path: "/brand/gig-payments/:id",
  element: (
    <ProtectedRoute allowedRoles={["BRAND"]}>
      <PaymentMethod />
    </ProtectedRoute>
  ),
},
{
  path: "/brand/payments",
  element: (
    <ProtectedRoute allowedRoles={["BRAND"]}>
      <PaymentHistory />
    </ProtectedRoute>
  ),
},

{
  path: "/brand/refunds",
  element: (
    <ProtectedRoute allowedRoles={["BRAND"]}>
      <RefundHistory />
    </ProtectedRoute>
  ),
},
{
  path: "/brand/subscription",
  element: (
    <ProtectedRoute allowedRoles={["BRAND"]}>
      <MySubscription />
    </ProtectedRoute>
  ),
},
{
  path: "/brand/invoices",
  element: (
    <ProtectedRoute allowedRoles={["BRAND"]}>
      <InvoicesReceipts />
    </ProtectedRoute>
  ),
},
{
  path: "/brand/expenses",
  element: (
    <ProtectedRoute allowedRoles={["BRAND"]}>
      <CampaignExpenses />
    </ProtectedRoute>
  ),
},
    
    {
      path: "/student/profile",
      element: (
        <ProtectedRoute allowedRoles={["STUDENT"]}>
          <StudentProfile />
        </ProtectedRoute>
      ),
    },
    {
  path: "/student/education",
  element: (
    <ProtectedRoute allowedRoles={["STUDENT"]}>
      <StudentEducation />
    </ProtectedRoute>
  ),
},
    {
      path: "/student/dashboard",
      element: (
        <ProtectedRoute allowedRoles={["STUDENT"]}>
          <StudentDashboard />
        </ProtectedRoute>
      ),
    },
    {
      path: "/student/verification",
      element: (
        <ProtectedRoute allowedRoles={["STUDENT"]}>
          <StudentVerification />
        </ProtectedRoute>
      ),
    },
    
{
  path: "/student/skills",
  element: (
    <ProtectedRoute allowedRoles={["STUDENT"]}>
      <VerifiedStudentRoute>
        <StudentSkillsInterests />
      </VerifiedStudentRoute>
    </ProtectedRoute>
  ),
  
},
{
  path: "/student/portfolio",
  element: (
    <ProtectedRoute allowedRoles={["STUDENT"]}>
      <VerifiedStudentRoute>
        <StudentPortfolio />
      </VerifiedStudentRoute>
    </ProtectedRoute>
  ),
},
{
  path: "/student/social-profiles",
  element: (
    <ProtectedRoute allowedRoles={["STUDENT"]}>
      <VerifiedStudentRoute>
        <StudentSocialProfiles />
      </VerifiedStudentRoute>
    </ProtectedRoute>
  ),
},
{
  path: "/student/gigs",
  element: (
    <ProtectedRoute allowedRoles={["STUDENT"]}>
      <StudentExploreGigs />
    </ProtectedRoute>
  ),
},
{
  path: "/student/applications",
  element: (
    <ProtectedRoute allowedRoles={["STUDENT"]}>
      <StudentMyApplications />
    </ProtectedRoute>
  ),
},
{
  path: "/student/contracts",
  element: (
    <ProtectedRoute allowedRoles={["STUDENT"]}>
      <StudentMyContracts />
    </ProtectedRoute>
  ),
},
{
  path: "/student/contracts/:id",
  element: (
    <ProtectedRoute allowedRoles={["STUDENT"]}>
      <StudentContractDetails />
    </ProtectedRoute>
  ),
},
{
  path: "/student/submissions",
  element: (
    <ProtectedRoute allowedRoles={["STUDENT"]}>
      <StudentWorkSubmissions />
    </ProtectedRoute>
  ),
},
{
  path: "/student/submissions/history",
  element: (
    <ProtectedRoute allowedRoles={["STUDENT"]}>
      <StudentSubmissionHistory />
    </ProtectedRoute>
  ),
},
{
  path: "/student/reviews",
  element: (
    <ProtectedRoute allowedRoles={["STUDENT"]}>
      <StudentMyReviews />
    </ProtectedRoute>
  ),
},
{
  path: "/student/wallet",
  element: (
    <ProtectedRoute allowedRoles={["STUDENT"]}>
      <StudentWallet />
    </ProtectedRoute>
  ),
},
{
  path: "/student/withdrawals",
  element: (
    <ProtectedRoute allowedRoles={["STUDENT"]}>
      <StudentWithdrawals />
    </ProtectedRoute>
  ),
},
{
  path: "/student/transactions",
  element: (
    <ProtectedRoute allowedRoles={["STUDENT"]}>
      <StudentTransactions />
    </ProtectedRoute>
  ),
},
{
  path: "/student/earnings",
  element: (
    <ProtectedRoute allowedRoles={["STUDENT"]}>
      <StudentEarnings />
    </ProtectedRoute>
  ),
},
{
  path: "/student/notifications",
  element: (
    <ProtectedRoute allowedRoles={["STUDENT"]}>
      <StudentNotifications />
    </ProtectedRoute>
  ),
},

  ],
}

]);
