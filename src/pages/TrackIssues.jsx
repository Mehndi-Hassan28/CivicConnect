import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, getDocs, orderBy, query, where } from "firebase/firestore";
import { db } from "../services/firebase";
import Layout from "../components/Layout";
import { useAuth } from "../context/AuthContext";

const STATUS_STYLES = {
  pending: "bg-amber-100 text-amber-700 border border-amber-200",
  "in-progress": "bg-indigo-100 text-indigo-700 border border-indigo-200",
  resolved: "bg-green-100 text-green-700 border border-green-200",
};

const formatStatus = (status) => {
  if (!status) return "Pending";
  const lower = status.toLowerCase();
  if (lower === "pending") return "Pending";
  if (lower === "in-progress") return "In Progress";
  if (lower === "resolved") return "Resolved";
  return status.charAt(0).toUpperCase() + status.slice(1);
};

const formatDate = (value) => {
  if (!value) return "N/A";
  if (typeof value.toDate === "function") return value.toDate().toLocaleDateString();
  return new Date(value).toLocaleDateString();
};

export default function TrackIssues() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [issues, setIssues] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [fetched, setFetched] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    // Wait for auth to resolve before doing anything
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
        const q = query(
          issuesRef,
          where("userId", "==", user.uid)
        );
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

  // Derived filtered list — no extra state, no duplicate effect
  const filteredIssues = useMemo(() => {
    const term = search.toLowerCase().trim();
    if (!term) return issues;
    return issues.filter((issue) => {
      const title = issue.title?.toLowerCase() || "";
      const category = issue.category?.toLowerCase() || "";
      return title.includes(term) || category.includes(term);
    });
  }, [search, issues]);

  const isLoading = authLoading || dataLoading;
  const noIssues = fetched && !isLoading && issues.length === 0;
  const noResults = fetched && !isLoading && issues.length > 0 && filteredIssues.length === 0;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <div className="bg-white shadow-md rounded-lg p-8">
          <h1 className="text-2xl font-semibold text-sky-700 mb-2">Your Issues</h1>
          <p className="text-sm text-slate-500 mb-6">Here are the issues you have submitted.</p>

          {/* Search */}
          <div className="relative mb-6">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-md border border-slate-300 bg-white px-4 py-2 text-sm text-slate-800 placeholder-slate-400 shadow-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
              placeholder="Search by title or category…"
              aria-label="Search issues"
              disabled={isLoading}
            />
          </div>

          {/* Loading State */}
          {isLoading && (
            <div className="flex items-center justify-center py-16 text-slate-500">
              <svg className="animate-spin mr-3 h-5 w-5 text-sky-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              <span className="text-sm">Loading your issues…</span>
            </div>
          )}

          {/* Empty State — user has no issues at all */}
          {noIssues && (
            <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-200 py-16 text-center">
              <svg className="h-12 w-12 text-slate-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="text-slate-600 font-medium mb-1">No issues submitted yet</p>
              <p className="text-sm text-slate-400 mb-5">Start by reporting your first civic issue.</p>
              <button
                onClick={() => navigate("/report")}
                className="rounded-md bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 transition-colors"
              >
                Report an Issue
              </button>
            </div>
          )}

          {/* No Search Results */}
          {noResults && (
            <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-200 py-16 text-center">
              <svg className="h-12 w-12 text-slate-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <p className="text-slate-600 font-medium mb-1">No results found</p>
              <p className="text-sm text-slate-400">Try a different title or category.</p>
            </div>
          )}

          {/* Issue Cards */}
          {!isLoading && filteredIssues.length > 0 && (
            <div className="space-y-4">
              {filteredIssues.map((issue) => {
                const statusKey = issue.status?.toLowerCase() || "pending";
                const badgeStyle = STATUS_STYLES[statusKey] || "bg-slate-100 text-slate-600 border border-slate-200";

                return (
                  <div
                    key={issue.id}
                    className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
                  >
                    {/* Card header */}
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 flex-1">
                        <h2 className="truncate text-base font-semibold text-slate-800 sm:text-lg">
                          {issue.title}
                        </h2>
                        <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                          {issue.description}
                        </p>
                      </div>
                      <span className={`inline-flex w-fit shrink-0 items-center rounded-full px-3 py-1 text-xs font-medium sm:text-sm ${badgeStyle}`}>
                        {formatStatus(issue.status)}
                      </span>
                    </div>

                    {/* Card meta */}
                    <div className="mt-4 grid grid-cols-1 gap-2 text-sm text-slate-600 sm:grid-cols-3">
                      <div><span className="font-medium">Category:</span> {issue.category || "—"}</div>
                      <div><span className="font-medium">Location:</span> {issue.location || "—"}</div>
                      <div><span className="font-medium">Date:</span> {formatDate(issue.createdAt)}</div>
                    </div>

                    {/* Action */}
                    <button
                      onClick={() => navigate(`/issue/${issue.id}`)}
                      className="mt-4 rounded-md bg-sky-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-400"
                    >
                      View Details
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
