import Layout from "../components/Layout";
import { Link } from "react-router-dom";
import {
  FaClipboardList,
  FaRoute,
  FaRobot,
  FaBell,
  FaMapMarkerAlt,
  FaShieldAlt,
  FaUsers,
  FaHandsHelping,
  FaBolt,
  FaEnvelope,
  FaPhoneAlt,
  FaTwitter,
  FaGithub,
  FaLinkedin,
} from "react-icons/fa";

const howItWorks = [
  {
    step: "01",
    icon: <FaClipboardList className="h-6 w-6 text-blue-600" />,
    title: "Submit a Report",
    description:
      "Fill out the guided form with your issue's title, category, description, and location. Our AI auto-suggests the category as you type.",
  },
  {
    step: "02",
    icon: <FaBell className="h-6 w-6 text-indigo-600" />,
    title: "Get Notified",
    description:
      "Receive real-time in-app notifications as your issue moves through Pending → In Progress → Resolved.",
  },
  {
    step: "03",
    icon: <FaRoute className="h-6 w-6 text-blue-600" />,
    title: "Track Progress",
    description:
      "Monitor every issue you've submitted from your personal dashboard with status breakdowns and timeline activity.",
  },
  {
    step: "04",
    icon: <FaMapMarkerAlt className="h-6 w-6 text-green-600" />,
    title: "See Issues on the Map",
    description:
      "Explore all reported issues near you on the Live Map with color-coded status markers and full details.",
  },
];

const values = [
  {
    icon: <FaShieldAlt className="h-5 w-5 text-blue-700" />,
    title: "Transparency",
    description: "Every status change is logged and visible to the citizen who filed the report.",
  },
  {
    icon: <FaBolt className="h-5 w-5 text-amber-600" />,
    title: "Speed",
    description: "AI categorization and smart routing accelerate issue assignment and resolution.",
  },
  {
    icon: <FaHandsHelping className="h-5 w-5 text-green-600" />,
    title: "Community",
    description: "Built to foster collaboration between residents and the services that support them.",
  },
  {
    icon: <FaUsers className="h-5 w-5 text-indigo-600" />,
    title: "Inclusivity",
    description: "Designed to be accessible and usable by every resident regardless of technical expertise.",
  },
];

const team = [
  { name: "City Operations", role: "Municipal Integration Partner" },
  { name: "AI Research", role: "Categorization & Routing Logic" },
  { name: "UX Design", role: "Accessibility & Interface" },
  { name: "Backend Engineering", role: "Real-time Data & Security" },
];

export default function About() {
  return (
    <Layout>
      <div className="max-w-5xl mx-auto space-y-16">

        {/* ── Hero ────────────────────────────────────── */}
        <section className="relative rounded-3xl overflow-hidden glass-card border border-blue-100/60 p-10 lg:p-16 animate-fade-in-up text-center shadow-md">
          <div className="pointer-events-none absolute -top-16 -left-16 h-64 w-64 rounded-full bg-blue-200/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 -right-16 h-64 w-64 rounded-full bg-indigo-200/20 blur-3xl" />
          <div className="relative z-10">
            <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-4 py-1 text-sm font-semibold text-blue-700 shadow-sm mb-4">
              Our Story
            </span>
            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight sm:text-5xl">
              About <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">CivicConnect</span>
            </h1>
            <p className="mt-5 max-w-2xl mx-auto text-base text-slate-600 leading-relaxed font-medium">
              CivicConnect is a modern civic engagement platform that helps residents report local infrastructure issues,
              track their resolution, and stay informed — all in one place. We bridge the gap between communities and the
              municipal services that keep cities running.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="/report" className="premium-btn-primary rounded-full px-7 py-3 text-sm font-semibold text-white shadow-lg cursor-pointer">
                Report an Issue
              </Link>
              <Link to="/map" className="premium-btn-secondary rounded-full px-7 py-3 text-sm font-semibold border cursor-pointer">
                View Live Map
              </Link>
            </div>
          </div>
        </section>

        {/* ── Mission ─────────────────────────────────── */}
        <section>
          <div className="text-center mb-10">
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Our Mission</h2>
            <p className="mt-2 text-slate-500 font-medium max-w-xl mx-auto">
              To make civic participation effortless, transparent, and effective for every resident.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {values.map((v) => (
              <div
                key={v.title}
                className="glass-card flex gap-4 items-start rounded-2xl border border-blue-100/50 p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 shadow-inner">
                  {v.icon}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">{v.title}</h3>
                  <p className="mt-1 text-sm text-slate-600 leading-relaxed">{v.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── How it Works ────────────────────────────── */}
        <section>
          <div className="text-center mb-10">
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">How It Works</h2>
            <p className="mt-2 text-slate-500 font-medium">Four simple steps from report to resolution.</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {howItWorks.map((item) => (
              <div
                key={item.step}
                className="glass-card relative rounded-2xl border border-blue-100/50 p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg text-center"
              >
                <span className="absolute top-4 right-4 text-xs font-black text-blue-200 tracking-widest">
                  {item.step}
                </span>
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 shadow-inner">
                  {item.icon}
                </div>
                <h3 className="font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Team / Departments ──────────────────────── */}
        <section>
          <div className="text-center mb-10">
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Behind CivicConnect</h2>
            <p className="mt-2 text-slate-500 font-medium">Built by a cross-functional team dedicated to better civic tech.</p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {team.map((t) => (
              <div
                key={t.name}
                className="glass-card rounded-2xl border border-blue-100/50 p-6 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-black text-lg shadow-md">
                  {t.name.charAt(0)}
                </div>
                <h3 className="font-bold text-slate-900 text-sm">{t.name}</h3>
                <p className="mt-1 text-xs text-slate-500 font-medium">{t.role}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Contact / CTA ───────────────────────────── */}
        <section id="contact" className="rounded-3xl border border-blue-100/60 bg-gradient-to-br from-blue-600 to-indigo-700 p-10 lg:p-14 text-white shadow-xl text-center relative overflow-hidden">
          <div className="pointer-events-none absolute -top-12 -right-12 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-12 -left-12 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
          <div className="relative z-10">
            <h2 className="text-3xl font-extrabold tracking-tight">Get in Touch</h2>
            <p className="mt-3 max-w-xl mx-auto text-blue-100 font-medium leading-relaxed text-sm">
              Interested in integrating CivicConnect with your municipality, or want to learn more about our platform?
              Our team is happy to help.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center items-center">
              <a
                href="mailto:hello@civicconnect.io"
                className="flex items-center gap-2 rounded-full bg-white/20 border border-white/30 px-6 py-3 text-sm font-semibold text-white backdrop-blur-md hover:bg-white/30 transition-all duration-300 hover:-translate-y-1"
                aria-label="Email CivicConnect"
              >
                <FaEnvelope className="shrink-0" />
                hello@civicconnect.io
              </a>
              <a
                href="tel:+18005555000"
                className="flex items-center gap-2 rounded-full bg-white/20 border border-white/30 px-6 py-3 text-sm font-semibold text-white backdrop-blur-md hover:bg-white/30 transition-all duration-300 hover:-translate-y-1"
                aria-label="Call CivicConnect"
              >
                <FaPhoneAlt className="shrink-0" />
                +1 (800) 555-5000
              </a>
            </div>

            <div className="mt-8 flex justify-center gap-5">
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="CivicConnect on Twitter"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 border border-white/30 text-white hover:bg-white/30 transition-all duration-300 hover:-translate-y-1"
              >
                <FaTwitter />
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="CivicConnect on GitHub"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 border border-white/30 text-white hover:bg-white/30 transition-all duration-300 hover:-translate-y-1"
              >
                <FaGithub />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="CivicConnect on LinkedIn"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 border border-white/30 text-white hover:bg-white/30 transition-all duration-300 hover:-translate-y-1"
              >
                <FaLinkedin />
              </a>
            </div>
          </div>
        </section>

      </div>
    </Layout>
  );
}