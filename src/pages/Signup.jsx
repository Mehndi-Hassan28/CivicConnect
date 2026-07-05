import { useState } from "react";
import Layout from "../components/Layout";
import { useToast } from "../context/ToastContext";
import { signup } from "../services/auth";
import { getFriendlyAuthErrorMessage } from "../utils/authErrors";

function Signup() {
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!email.trim() || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await signup(email.trim(), password);
      setMessage("Account created successfully.");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      showToast("Account created successfully", "success");
    } catch (err) {
      const msg = getFriendlyAuthErrorMessage(err);
      setError(msg);
      showToast(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout showNavbar={false}>
      <div className="flex min-h-[70vh] items-center justify-center rounded-3xl border border-blue-100 bg-white/80 p-8 shadow-sm">
        <div className="w-full max-w-md rounded-3xl border border-blue-100 bg-white p-8 shadow-sm">
          <h1 className="text-4xl font-semibold text-blue-800 sm:text-5xl">Signup</h1>
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="w-full rounded-md border border-blue-200 px-3 py-2 focus:border-blue-500 focus:outline-none"
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full rounded-md border border-blue-200 px-3 py-2 focus:border-blue-500 focus:outline-none"
            />
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm Password"
              className="w-full rounded-md border border-blue-200 px-3 py-2 focus:border-blue-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-blue-700 px-4 py-2 font-medium text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? "Creating account..." : "Signup"}
            </button>
          </form>
          {message && <p className="mt-4 text-sm text-green-600">{message}</p>}
          {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
        </div>
      </div>
    </Layout>
  );
}

export default Signup;
