import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FaBars,
  FaTimes,
  FaUserCircle,
  FaSignOutAlt,
} from "react-icons/fa";
import { useToast } from "../context/ToastContext";
import { useAuth } from "../context/AuthContext";

const navLinks = [
  { name: "Home", path: "/" },
  { name: "Dashboard", path: "/dashboard" },
  { name: "Report Issue", path: "/report" },
  { name: "Track Issues", path: "/track" },
  { name: "Live Map", path: "/map" },
  { name: "About", path: "/about" },
];

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout } = useAuth();
  const linksToRender = user
    ? [...navLinks, { name: "Admin", path: "/admin" }]
    : navLinks;
  const [scrolled, setScrolled] = useState(
    () => typeof window !== "undefined" && window.scrollY > 8
  );
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close the mobile menu automatically on route change
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  const isActive = (path) => location.pathname === path;

  const handleLogout = async () => {
    try {
      setIsOpen(false);
      await logout();
      showToast("Logout successful", "success");
      navigate("/login", { replace: true });
    } catch {
      showToast("Logout failed", "error");
    }
  };

  return (
    <>
      {/* Accessibility: skip to main content */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[9999] focus:rounded-lg focus:bg-blue-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>
      <header
        role="banner"
        className={`sticky top-0 z-50 border-b backdrop-blur-md transition-shadow duration-300 ${
          scrolled
            ? "border-blue-100 bg-white/70 shadow-md"
            : "border-blue-100/60 bg-white/50 shadow-none"
        }`}
      >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="text-xl font-semibold tracking-tight text-blue-800 transition-colors hover:text-blue-700"
        >
          CivicConnect
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation" role="navigation">
          {linksToRender.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              aria-current={isActive(link.path) ? "page" : undefined}
              className={`relative rounded-full px-3 py-2 text-sm font-medium transition-colors duration-200 ${
                isActive(link.path)
                  ? "text-blue-700"
                  : "text-slate-700 hover:text-blue-700"
              }`}
            >
              {link.name}
              <span
                className={`absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-blue-700 transition-all duration-200 ${
                  isActive(link.path) ? "opacity-100" : "scale-x-0 opacity-0"
                }`}
              />
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <Link
                to="/profile"
                className="flex items-center gap-2 rounded-full border border-blue-100 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
              >
                <FaUserCircle className="text-lg text-blue-700" />
                Profile
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-full bg-blue-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-800"
              >
                <FaSignOutAlt />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-full border border-blue-200 px-4 py-2 text-sm font-medium text-blue-700 transition hover:bg-blue-50"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="rounded-full bg-blue-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-800"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        <button
          className="rounded-md p-2 text-blue-700 transition hover:bg-blue-50 md:hidden"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
        >
          {isOpen ? <FaTimes className="h-5 w-5" aria-hidden="true" /> : <FaBars className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>

      {/* Mobile menu — animated open/close */}
      <div
        id="mobile-menu"
        role="navigation"
        aria-label="Mobile navigation"
        className={`overflow-hidden border-t border-blue-100 bg-white/90 backdrop-blur-md transition-all duration-300 ease-in-out md:hidden ${
          isOpen ? "max-h-[28rem] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="flex flex-col gap-1 px-4 py-4">
          {linksToRender.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              aria-current={isActive(link.path) ? "page" : undefined}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive(link.path)
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-700 hover:bg-blue-50 hover:text-blue-700"
              }`}
              onClick={() => setIsOpen(false)}
            >
              {link.name}
            </Link>
          ))}

          <div className="mt-2 flex flex-col gap-2 border-t border-blue-100 pt-3">
            {user ? (
              <>
                <Link
                  to="/profile"
                  className="flex items-center gap-2 rounded-full border border-blue-200 px-4 py-2 text-sm font-medium text-blue-700"
                  onClick={() => setIsOpen(false)}
                >
                  <FaUserCircle className="text-lg" />
                  Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-2 rounded-full bg-blue-700 px-4 py-2 text-sm font-medium text-white"
                >
                  <FaSignOutAlt />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-full border border-blue-200 px-4 py-2 text-center text-sm font-medium text-blue-700"
                  onClick={() => setIsOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="rounded-full bg-blue-700 px-4 py-2 text-center text-sm font-medium text-white"
                  onClick={() => setIsOpen(false)}
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
    </>
  );
}

export default Navbar;
