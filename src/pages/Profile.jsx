import { useEffect, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../services/firebase";
import Layout from "../components/Layout";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user, loading: authLoading } = useAuth();
  const [issues, setIssues] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [fetched, setFetched] = useState(false);
  const [editNotice, setEditNotice] = useState(false);

  useEffect(() => {
    if (authLoading) return;

    if (!user?.uid) {
      setIssues([]);
      setFetched(true);
      return;
    }

    let isMounted = true;
    setDataLoading(true);

    const fetchIssues = async () => {
      try {
        const issuesRef = collection(db, "issues");
        const q = query(issuesRef, where("userId", "==", user.uid));
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        if (isMounted) setIssues(data);
      } catch {
        if (isMounted) setIssues([]);
      } finally {
        if (isMounted) {
          setDataLoading(false);
          setFetched(true);
        }
      }
    };

    fetchIssues();

    return () => {
      isMounted = false;
    };
  }, [user, authLoading]);

  const totalIssues = issues.length;
  const pendingIssues = issues.filter((i) => i.status === "pending").length;
  const inProgressIssues = issues.filter((i) => i.status === "in-progress").length;
  const resolvedIssues = issues.filter((i) => i.status === "resolved").length;

  const isLoading = authLoading || dataLoading;

  const stats = [
    { label: "Total Issues", value: totalIssues, color: "text-sky-700" },
    { label: "Pending", value: pendingIssues, color: "text-amber-600" },
    { label: "In Progress", value: inProgressIssues, color: "text-indigo-600" },
    { label: "Resolved", value: resolvedIssues, color: "text-green-600" },
  ];

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <div className="rounded-lg bg-white p-8 shadow-md">
          <h1 className="text-2xl font-semibold text-sky-700">Profile</h1>
          <p className="mt-2 text-sm text-slate-500">Your account overview</p>

          {isLoading ? (
            <div className="mt-10 flex items-center gap-3 text-sm text-slate-500">
              <svg className="animate-spin h-5 w-5 text-sky-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              Loading profile…
            </div>
          ) : fetched ? (
            <>
              {/* User Info */}
              <div className="mt-6 rounded-lg border border-slate-200 p-5 space-y-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Name</p>
                  <p className="mt-1 text-lg font-semibold text-slate-800">
                    {user?.displayName || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Email</p>
                  <p className="mt-1 text-lg font-semibold text-slate-800">
                    {user?.email || "—"}
                  </p>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
                {stats.map(({ label, value, color }) => (
                  <div
                    key={label}
                    className="rounded-lg border border-slate-200 p-4 text-center"
                  >
                    <p className="text-sm text-slate-500">{label}</p>
                    <p className={`mt-2 text-3xl font-bold ${color}`}>{value}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex items-center gap-4 flex-wrap">
                <button
                  onClick={() => setEditNotice(true)}
                  className="rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Edit Profile
                </button>
                {editNotice && (
                  <span className="flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700">
                    Coming Soon
                    <button
                      onClick={() => setEditNotice(false)}
                      aria-label="Dismiss"
                      className="ml-1 text-amber-500 hover:text-amber-700"
                    >
                      ✕
                    </button>
                  </span>
                )}
              </div>
            </>
          ) : null}
        </div>
      </div>
    </Layout>
  );
}
