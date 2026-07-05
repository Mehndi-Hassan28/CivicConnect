import {
  FaClipboardList,
  FaChartLine,
  FaRobot,
  FaBolt,
  FaMapMarkerAlt,
  FaShieldAlt,
  FaBell,
  FaCity,
  FaCheckCircle,
  FaUsers,
} from "react-icons/fa";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";

const features = [
  {
    icon: <FaClipboardList className="text-2xl text-blue-700" />,
    title: "Easy Reporting",
    description: "Submit civic issues in seconds with a simple guided form.",
    to: "/report",
  },
  {
    icon: <FaChartLine className="text-2xl text-blue-700" />,
    title: "Live Tracking",
    description: "Monitor every complaint from submission to resolution in real time.",
    to: "/track",
  },
  {
    icon: <FaRobot className="text-2xl text-blue-700" />,
    title: "AI Categorization",
    description: "Intelligent routing helps prioritize service requests instantly.",
    to: "/about",
  },
  {
    icon: <FaBolt className="text-2xl text-blue-700" />,
    title: "Fast Resolution",
    description: "Accelerate responses and keep communities informed with updates.",
    to: "/dashboard",
  },
];

const stats = [
  { icon: <FaClipboardList className="text-2xl" />, value: "25K+", label: "Issues Reported" },
  { icon: <FaCheckCircle className="text-2xl" />, value: "22K+", label: "Issues Resolved" },
  { icon: <FaUsers className="text-2xl" />, value: "12K+", label: "Active Citizens" },
  { icon: <FaCity className="text-2xl" />, value: "150+", label: "Cities Connected" },
];

function Home() {
  return (
    <Layout>
      <section className="relative flex min-h-[85vh] items-center overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50/50 via-white to-slate-50/50 p-8 shadow-md sm:p-10 lg:p-16 glass-card animate-fade-in-up">
        {/* subtle decorative background gradients */}
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-blue-200/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-green-200/30 blur-3xl" />

        <div className="relative grid w-full items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          {/* Left: copy */}
          <div>
            <span className="inline-flex rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-sm font-semibold text-blue-700 shadow-sm">
              Civic engagement made simple
            </span>
            <h1 className="mt-6 text-4xl font-extrabold leading-tight text-slate-900 sm:text-5xl lg:text-6xl tracking-tight">
              Report Civic Issues. <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Build Better Communities.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-slate-600 leading-relaxed">
              CivicConnect helps residents report issues, track progress, and stay connected with the public services that matter most.
            </p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <Link
                to="/report"
                className="premium-btn-primary rounded-full px-8 py-3.5 text-center font-semibold text-white shadow-lg shadow-blue-500/25"
              >
                Report Issue
              </Link>
              <Link
                to="/about"
                className="premium-btn-secondary rounded-full px-8 py-3.5 text-center font-semibold border"
              >
                Learn More
              </Link>
            </div>
          </div>

          {/* Right: civic-themed illustration placeholder */}
          <div className="relative mx-auto aspect-square w-full max-w-md">
            <div
              className="absolute inset-0 rounded-3xl opacity-[0.12]"
              style={{
                backgroundImage:
                  "linear-gradient(#2563EB 1px, transparent 1px), linear-gradient(90deg, #2563EB 1px, transparent 1px)",
                backgroundSize: "22px 22px",
              }}
            />
            <div className="relative flex h-full flex-col items-center justify-center rounded-3xl border border-blue-100/60 bg-white/70 p-8 shadow-xl backdrop-blur-md">
              <FaCity className="h-20 w-20 text-blue-600 animate-pulse" />
              <p className="mt-4 text-sm font-semibold text-slate-500">
                Your city, connected
              </p>

              <div className="absolute left-6 top-6 flex items-center gap-2 rounded-2xl border border-blue-100 bg-white/90 px-3 py-2 shadow-md transition-all hover:scale-105">
                <FaMapMarkerAlt className="text-blue-600 animate-bounce" />
                <span className="text-xs font-semibold text-slate-700">Issue Reported</span>
              </div>

              <div className="absolute bottom-8 right-6 flex items-center gap-2 rounded-2xl border border-green-100 bg-white/90 px-3 py-2 shadow-md transition-all hover:scale-105">
                <FaShieldAlt className="text-green-600" />
                <span className="text-xs font-semibold text-slate-700">Verified</span>
              </div>

              <div className="absolute right-8 top-1/3 flex items-center gap-2 rounded-2xl border border-blue-100 bg-white/90 px-3 py-2 shadow-md transition-all hover:scale-105">
                <FaBell className="text-blue-600" />
                <span className="text-xs font-semibold text-slate-700">Live Update</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-16">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Why people choose CivicConnect</h2>
          <p className="mt-2 text-slate-600 max-w-xl mx-auto">A trusted experience for modern public service engagement.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {features.map((feature) => (
            <Link
              key={feature.title}
              to={feature.to}
              className="block glass-card p-6 rounded-2xl border border-blue-100/50 transition-all duration-300 hover:-translate-y-1.5 hover:scale-[1.02] hover:border-blue-300 hover:shadow-lg"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50/80 shadow-inner">
                {feature.icon}
              </div>
              <h3 className="mt-5 text-xl font-bold text-slate-900">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 font-medium">{feature.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-16 rounded-[2.5rem] border border-slate-800 bg-slate-950 px-6 py-12 text-white sm:px-10 lg:px-16 shadow-2xl relative overflow-hidden">
        <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-blue-600/10 blur-3xl pointer-events-none" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 relative z-10">
          {stats.map((stat) => (
            <Link
              key={stat.label}
              to="/dashboard"
              className="group glass-card-dark rounded-2xl p-6 text-center transition-all duration-300 hover:-translate-y-1.5 hover:scale-[1.02] hover:border-blue-500/30 hover:shadow-xl"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400 transition-all duration-300 group-hover:bg-blue-600 group-hover:text-white group-hover:shadow-lg group-hover:shadow-blue-500/30">
                {stat.icon}
              </div>
              <div className="mt-4 text-3xl font-extrabold tracking-tight">{stat.value}</div>
              <div className="mt-1 text-sm text-slate-400 font-medium">{stat.label}</div>
            </Link>
          ))}
        </div>
      </section>

      <footer className="mt-16 border-t border-blue-100/50 py-8 text-center text-sm text-slate-500 font-medium">
        © 2026 CivicConnect. Building better neighborhoods together.
      </footer>
    </Layout>
  );
}

export default Home;
