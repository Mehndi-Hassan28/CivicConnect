import { useEffect, useState } from "react";
import Navbar from "./Navbar";
import { ErrorBoundary } from "./ErrorBoundary";
import { Link } from "react-router-dom";

function Layout({ children, showNavbar = true }) {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50/50 via-white to-slate-100/50 text-slate-800">
      {isOffline && (
        <div className="bg-amber-500 text-white text-xs font-semibold py-2 px-4 text-center z-50 animate-pulse relative shadow-md">
          ⚠️ You are currently offline. Some features may not work as expected.
        </div>
      )}

      {showNavbar && <Navbar />}

      <main id="main-content" className="flex-grow mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 animate-fade-in-up">
        <ErrorBoundary>
          {children}
        </ErrorBoundary>
      </main>

      {/* Global Premium Footer */}
      <footer className="border-t border-blue-100/60 bg-white/70 backdrop-blur-md py-8 text-center text-sm text-slate-500 font-medium">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex justify-center gap-6 text-xs">
            <Link to="/" className="hover:text-blue-600 transition">Home</Link>
            <Link to="/about" className="hover:text-blue-600 transition">About</Link>
            <Link to="/report" className="hover:text-blue-600 transition">Report Issue</Link>
            <Link to="/track" className="hover:text-blue-600 transition">Track Issues</Link>
          </div>
          <div>
            © 2026 CivicConnect. Building better neighborhoods together.
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Layout;
