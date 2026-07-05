import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import { FaExclamationTriangle } from "react-icons/fa";

function NotFound() {
  return (
    <Layout>
      <div className="flex min-h-[70vh] items-center justify-center rounded-3xl border border-blue-100/50 bg-white/70 p-8 shadow-md glass-card text-center animate-fade-in-up">
        <div className="max-w-md mx-auto">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-blue-600 mb-6 shadow-inner animate-pulse">
            <FaExclamationTriangle className="h-10 w-10" />
          </div>
          
          <h1 className="text-5xl font-extrabold text-slate-900 tracking-tight">404</h1>
          <p className="mt-4 text-xl font-bold text-slate-800">Page Not Found</p>
          <p className="mt-2 text-sm text-slate-500 font-medium leading-relaxed">
            The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
          </p>
          
          <div className="mt-8 flex flex-col gap-3 sm:flex-row justify-center">
            <Link
              to="/"
              className="premium-btn-primary rounded-full px-6 py-3 text-center text-sm font-semibold text-white shadow-md cursor-pointer"
            >
              Go to Home
            </Link>
            <Link
              to="/dashboard"
              className="premium-btn-secondary rounded-full px-6 py-3 text-center text-sm font-semibold border cursor-pointer"
            >
              Go to Dashboard
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default NotFound;
