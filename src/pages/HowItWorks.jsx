
import { Link } from "react-router-dom";
import {
  GraduationCap,
  Building2,
  UserPlus,
  ShieldCheck,
  Search,
  Send,
  BriefcaseBusiness,
  ClipboardCheck,
  Wallet,
  FileText,
  Users,
  CheckCircle2,
  ArrowRight,
  CircleHelp,
  Target,
  Handshake,
} from "lucide-react";

const studentSteps = [
  {
    icon: UserPlus,
    number: "01",
    title: "Create Your Account",
    description:
      "Sign up as a student and create your personal ReachKet account.",
  },
  {
    icon: GraduationCap,
    number: "02",
    title: "Build Your Profile",
    description:
      "Add your education, skills, interests, portfolio and professional information.",
  },
  {
    icon: ShieldCheck,
    number: "03",
    title: "Verify Your University",
    description:
      "Submit your university information and complete student verification.",
  },
  {
    icon: Search,
    number: "04",
    title: "Explore Opportunities",
    description:
      "Discover GIG opportunities posted by brands that match your skills.",
  },
  {
    icon: Send,
    number: "05",
    title: "Apply for GIGs",
    description:
      "Submit applications and track your application status from your dashboard.",
  },
  {
    icon: Wallet,
    number: "06",
    title: "Work and Earn",
    description:
      "Complete your assigned work, submit deliverables and receive your earnings.",
  },
];

const brandSteps = [
  {
    icon: UserPlus,
    number: "01",
    title: "Register Your Brand",
    description:
      "Create a brand account and set up your company profile.",
  },
  {
    icon: Building2,
    number: "02",
    title: "Complete Your Profile",
    description:
      "Introduce your company, industry, brand identity and contact information.",
  },
  {
    icon: BriefcaseBusiness,
    number: "03",
    title: "Create a GIG",
    description:
      "Define your project requirements, deliverables, budget and timeline.",
  },
  {
    icon: Users,
    number: "04",
    title: "Review Applications",
    description:
      "Explore student applications, review their profiles and shortlist suitable candidates.",
  },
  {
    icon: Handshake,
    number: "05",
    title: "Hire Student Talent",
    description:
      "Select students and manage their work through the contract system.",
  },
  {
    icon: ClipboardCheck,
    number: "06",
    title: "Manage Deliverables",
    description:
      "Review submissions, provide feedback and complete the project workflow.",
  },
];

const faqs = [
  {
    question: "What is ReachKet?",
    answer:
      "ReachKet is a student-brand opportunity marketplace that connects university students with brands through GIG-based projects and work opportunities.",
  },
  {
    question: "Who can join ReachKet as a student?",
    answer:
      "University students can create a student account, complete their profile and submit university verification information.",
  },
  {
    question: "Do students need university verification?",
    answer:
      "Yes. Students need approved university verification to access the student features that require verified status.",
  },
  {
    question: "How can brands hire students?",
    answer:
      "Brands can publish GIG opportunities, review applications, shortlist candidates and hire suitable students.",
  },
  {
    question: "How do students receive their earnings?",
    answer:
      "Earnings from completed work are recorded in the student's ReachKet wallet according to the applicable contract and payment workflow.",
  },
  {
    question: "Can a brand hire multiple students?",
    answer:
      "Brands can create opportunities with student requirements and select eligible applicants according to the GIG configuration.",
  },
];

function StepCard({ step }) {
  const Icon = step.icon;

  return (
    <div className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className="flex items-center justify-between">
        <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
          <Icon size={24} />
        </div>

        <span className="text-3xl font-black text-slate-100">
          {step.number}
        </span>
      </div>

      <h3 className="mt-6 text-lg font-bold text-slate-900">
        {step.title}
      </h3>

      <p className="mt-2 text-sm leading-7 text-slate-600">
        {step.description}
      </p>
    </div>
  );
}

function HowItWorks() {
  return (
    <main className="overflow-hidden bg-white">

      {/* Hero */}
      <section className="relative bg-[#101C2C] px-5 py-20 text-white sm:py-28">
        <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 h-80 w-80 rounded-full bg-lime-300/10 blur-3xl" />

        <div className="relative mx-auto max-w-5xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-lime-300">
            <Target size={16} />
            THE REACHKET PROCESS
          </span>

          <h1 className="mt-7 text-4xl font-black leading-tight sm:text-5xl lg:text-6xl">
            Opportunities Start
            <span className="block text-lime-300">
              With Connection.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
            Whether you're a student looking to gain experience or
            a brand searching for fresh talent, ReachKet makes the
            journey simple and structured.
          </p>

          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <a
              href="#students"
              className="inline-flex items-center gap-2 rounded-xl bg-lime-300 px-6 py-3.5 font-bold text-slate-900 transition hover:bg-lime-200"
            >
              For Students <ArrowRight size={18} />
            </a>

            <a
              href="#brands"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-6 py-3.5 font-bold text-white transition hover:bg-white/10"
            >
              For Brands <ArrowRight size={18} />
            </a>
          </div>
        </div>
      </section>

      {/* Overview */}
      <section className="px-5 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl text-center">
          <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
            Simple. Structured. Meaningful.
          </p>

          <h2 className="mt-3 text-3xl font-black text-slate-900 sm:text-4xl">
            One Platform, Two Journeys
          </h2>

          <p className="mx-auto mt-4 max-w-2xl leading-7 text-slate-600">
            ReachKet brings students and brands together through
            real project opportunities and a transparent workflow.
          </p>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-blue-100 bg-blue-50/50 p-8 text-left">
              <div className="inline-flex rounded-2xl bg-blue-100 p-4 text-blue-700">
                <GraduationCap size={30} />
              </div>

              <h3 className="mt-5 text-2xl font-bold text-slate-900">
                Student Journey
              </h3>

              <p className="mt-3 leading-7 text-slate-600">
                Build your profile, verify your student identity,
                discover GIGs, gain practical experience and earn.
              </p>

              <a href="#students" className="mt-6 inline-flex items-center gap-2 font-bold text-blue-700">
                See student steps <ArrowRight size={17} />
              </a>
            </div>

            <div className="rounded-3xl border border-lime-200 bg-lime-50/50 p-8 text-left">
              <div className="inline-flex rounded-2xl bg-lime-100 p-4 text-lime-800">
                <Building2 size={30} />
              </div>

              <h3 className="mt-5 text-2xl font-bold text-slate-900">
                Brand Journey
              </h3>

              <p className="mt-3 leading-7 text-slate-600">
                Create opportunities, discover student talent,
                hire suitable candidates and manage projects.
              </p>

              <a href="#brands" className="mt-6 inline-flex items-center gap-2 font-bold text-lime-800">
                See brand steps <ArrowRight size={17} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Students */}
      <section id="students" className="scroll-mt-24 bg-slate-50 px-5 py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="font-bold uppercase tracking-widest text-blue-600">
              For Students
            </span>

            <h2 className="mt-3 text-3xl font-black text-slate-900 sm:text-4xl">
              Turn Your Skills Into Opportunities
            </h2>

            <p className="mt-4 leading-7 text-slate-600">
              Follow these steps to get started as a student on ReachKet.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {studentSteps.map((step) => (
              <StepCard key={step.number} step={step} />
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
            >
              Join as a Student <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Brands */}
      <section id="brands" className="scroll-mt-24 px-5 py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="font-bold uppercase tracking-widest text-lime-700">
              For Brands
            </span>

            <h2 className="mt-3 text-3xl font-black text-slate-900 sm:text-4xl">
              Find Talent. Build Something Great.
            </h2>

            <p className="mt-4 leading-7 text-slate-600">
              Connect with motivated university students and manage
              your project opportunities through ReachKet.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {brandSteps.map((step) => (
              <StepCard key={step.number} step={step} />
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 rounded-xl bg-[#101C2C] px-7 py-3.5 font-bold text-white shadow-lg transition hover:bg-slate-800"
            >
              Join as a Brand <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Why ReachKet */}
      <section className="bg-[#101C2C] px-5 py-20 text-white">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <p className="font-bold uppercase tracking-widest text-lime-300">
              Why ReachKet
            </p>

            <h2 className="mt-3 text-3xl font-black sm:text-4xl">
              Built for Better Connections
            </h2>
          </div>

          <div className="mt-12 grid gap-8 sm:grid-cols-3">
            {[
              {
                icon: ShieldCheck,
                title: "Verified Students",
                description: "University verification helps brands connect with eligible student talent.",
              },
              {
                icon: Target,
                title: "Focused Opportunities",
                description: "GIG-based opportunities help students find work aligned with their skills.",
              },
              {
                icon: Handshake,
                title: "Structured Workflow",
                description: "Applications, hiring, contracts and submissions stay organized in one platform.",
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div key={item.title} className="text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-lime-300">
                    <Icon size={30} />
                  </div>

                  <h3 className="mt-5 text-lg font-bold">
                    {item.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-300">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="px-5 py-20">
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <CircleHelp className="mx-auto text-blue-600" size={32} />

            <h2 className="mt-4 text-3xl font-black text-slate-900">
              Frequently Asked Questions
            </h2>

            <p className="mt-3 text-slate-500">
              Some common questions about getting started with ReachKet.
            </p>
          </div>

          <div className="mt-10 space-y-4">
            {faqs.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-2xl border border-slate-200 bg-white p-5"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-slate-900">
                  {faq.question}

                  <span className="text-xl text-blue-600 transition group-open:rotate-45">
                    +
                  </span>
                </summary>

                <p className="mt-4 border-t border-slate-100 pt-4 text-sm leading-7 text-slate-600">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-5 pb-20">
        <div className="mx-auto max-w-6xl rounded-3xl bg-lime-300 px-6 py-14 text-center sm:px-12">
          <CheckCircle2 className="mx-auto text-slate-900" size={38} />

          <h2 className="mt-5 text-3xl font-black text-slate-900 sm:text-4xl">
            Ready to Get Started?
          </h2>

          <p className="mx-auto mt-4 max-w-xl leading-7 text-slate-800">
            Join ReachKet and become part of a growing student-brand
            opportunity ecosystem.
          </p>

          <Link
            to="/signup"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#101C2C] px-7 py-3.5 font-bold text-white transition hover:bg-slate-800"
          >
            Create Your Account <ArrowRight size={18} />
          </Link>
        </div>
      </section>

    </main>
  );
}

export default HowItWorks;
