import { useEffect, useMemo, useState } from "react";
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "../services/firebase";
import Layout from "../components/Layout";
import { useToast } from "../context/ToastContext";
import { updateIssueStatus } from "../services/issueService";
import {
  FaSearch,
  FaFilter,
  FaExchangeAlt,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaEnvelope,
  FaSpinner,
  FaInbox,
} from "react-icons/fa";

const STATUS_STYLES = {
  pending: "bg-amber-100 text-amber-800 border border-amber-200",
  "in-progress": "bg-blue-100 text-blue-800 border border-blue-200",
  resolved: "bg-green-100 text-green-800 border border-green-200",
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

export default function Admin() {
  const { showToast } = useToast();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedStatuses, setSelectedStatuses] = useState({});

  useEffect(() => {
    const issuesRef = collection(db, "issues");
    const q = query(issuesRef, orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setIssues(data);
        setLoading(false);
      },
      () => {
        showToast("Failed to load issues.", "error");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [showToast]);

  const handleStatusChange = (issueId, status) => {
    setSelectedStatuses((prev) => ({
      ...prev,
      [issueId]: status,
    }));
  };

  const handleUpdateStatus = async (issueId) => {
    const statusToUpdate =
      selectedStatuses[issueId] ??
      issues.find((i) => i.id === issueId)?.status ??
      "pending";

    setUpdatingId(issueId);
    try {
      await updateIssueStatus(issueId, statusToUpdate);
      // Clear the local override so the dropdown re-derives from the
      // freshly-confirmed Firestore value that onSnapshot will deliver
      setSelectedStatuses((prev) => {
        const next = { ...prev };
        delete next[issueId];
        return next;
      });
      showToast("Issue status updated successfully.", "success");
    } catch (err) {
      // Surface the real Firebase reason so it is not silently swallowed
      showToast(
        err?.message ? `Update failed: ${err.message}` : "Failed to update issue status.",
        "error"
      );
    } finally {
      // Must be null, not false — the spinner check is: updatingId === issue.id
      setUpdatingId(null);
    }
  };

  // Filter issues based on search and status filter
  const filteredIssues = useMemo(() => {
    return issues.filter((issue) => {
      const matchesStatus =
        statusFilter === "all" ||
        issue.status?.toLowerCase() === statusFilter.toLowerCase();

      const term = search.toLowerCase().trim();
      const matchesSearch =
        !term ||
        issue.title?.toLowerCase().includes(term) ||
        issue.category?.toLowerCase().includes(term) ||
        issue.location?.toLowerCase().includes(term) ||
        issue.userEmail?.toLowerCase().includes(term) ||
        issue.description?.toLowerCase().includes(term);

      return matchesStatus && matchesSearch;
    });
  }, [issues, search, statusFilter]);

  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-8 animate-fade-in-up">
        {/* Header section */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Admin Dashboard</h1>
            <p className="mt-1 text-sm text-slate-500 font-medium">Manage and update all reported community issues.</p>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="grid gap-4 md:grid-cols-[1fr_240px] glass-card p-4 rounded-2xl border border-blue-100/50 shadow-sm">
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <FaSearch className="h-4 w-4" />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, description, location, category or email..."
              className="premium-input pl-10"
              aria-label="Search all issues"
            />
          </div>

          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <FaFilter className="h-4 w-4" />
            </span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="premium-input pl-10 appearance-none bg-no-repeat bg-[right_12px_center] cursor-pointer"
              aria-label="Filter issues by status"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>
        </div>

        {/* Loading Spinner */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 text-slate-500 gap-3">
            <FaSpinner className="animate-spin h-8 w-8 text-blue-600" />
            <span className="text-sm font-semibold animate-pulse">Loading all issues...</span>
          </div>
        )}

        {/* Empty state */}
        {!loading && filteredIssues.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-blue-100/60 bg-white/70 py-16 px-4 text-center glass-card">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600 mb-4 shadow-inner">
              <FaInbox className="h-6 w-6" />
            </div>
            <p className="text-slate-700 font-bold text-lg">No issues found</p>
            <p className="text-sm text-slate-500 font-medium max-w-sm mt-1">
              Try adjusting your filters or search keywords to find the reported issues.
            </p>
          </div>
        )}

        {/* Responsive Cards Grid */}
        {!loading && filteredIssues.length > 0 && (
          <div className="grid gap-6 md:grid-cols-2">
            {filteredIssues.map((issue) => {
              const statusKey = issue.status?.toLowerCase() || "pending";
              const badgeStyle = STATUS_STYLES[statusKey] || "bg-slate-100 text-slate-800 border-slate-200";
              const currentSelectValue = selectedStatuses[issue.id] ?? issue.status ?? "pending";
              const isUpdating = updatingId === issue.id;

              return (
                <div
                  key={issue.id}
                  className="glass-card flex flex-col justify-between rounded-2xl border border-blue-100/50 p-6 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg"
                >
                  <div className="space-y-4">
                    {/* Header info */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="text-lg font-bold text-slate-900 truncate" title={issue.title}>
                          {issue.title}
                        </h2>
                        <span className="inline-flex rounded-full bg-blue-50/70 border border-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-700 mt-1 capitalize">
                          {issue.category || "Other"}
                        </span>
                      </div>
                      <span className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-bold ${badgeStyle}`}>
                        {formatStatus(issue.status)}
                      </span>
                    </div>

                    {/* Description */}
                    <p className="text-sm text-slate-600 font-medium leading-relaxed line-clamp-3">
                      {issue.description}
                    </p>

                    {/* Metadata lines */}
                    <div className="space-y-2 border-t border-slate-100 pt-3 text-xs text-slate-500 font-medium">
                      <div className="flex items-center gap-2">
                        <FaMapMarkerAlt className="text-blue-500 shrink-0" />
                        <span className="truncate">{issue.location || "N/A"}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <FaEnvelope className="text-indigo-500 shrink-0" />
                        <span className="truncate">{issue.userEmail || "Anonymous"}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <FaCalendarAlt className="text-amber-500 shrink-0" />
                        <span>Reported on: {formatDate(issue.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Status update controls */}
                  <div className="mt-5 border-t border-slate-100 pt-4 flex items-center gap-3">
                    <select
                      value={currentSelectValue}
                      onChange={(e) => handleStatusChange(issue.id, e.target.value)}
                      disabled={isUpdating}
                      className="premium-input py-2 text-xs font-semibold bg-no-repeat bg-[right_10px_center] cursor-pointer max-w-[140px]"
                      aria-label={`Change status for ${issue.title}`}
                    >
                      <option value="pending">Pending</option>
                      <option value="in-progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                    </select>

                    <button
                      onClick={() => handleUpdateStatus(issue.id)}
                      disabled={isUpdating}
                      className="premium-btn-primary flex-grow text-center text-xs font-bold text-white rounded-xl py-2 px-3 shadow-md hover:shadow-lg disabled:opacity-50 cursor-pointer"
                    >
                      {isUpdating ? (
                        <>
                          <FaSpinner className="animate-spin mr-1 h-3.5 w-3.5 inline" />
                          Updating...
                        </>
                      ) : (
                        <>
                          <FaExchangeAlt className="mr-1 h-3 w-3 inline" />
                          Update Status
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}
