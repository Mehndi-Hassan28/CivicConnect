import { useEffect, useRef, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { collection, getDocs, orderBy, query, where } from "firebase/firestore";
import { db } from "../services/firebase";
import { useAuth } from "../context/AuthContext";
import Layout from "../components/Layout";
import {
  FaBell,
  FaClipboardList,
  FaHourglassHalf,
  FaSpinner,
  FaCheckCircle,
  FaFileAlt,
  FaMapMarkedAlt,
  FaUserCircle,
} from "react-icons/fa";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  LineChart,
  Line,
  CartesianGrid,
} from "recharts";

const cardColorStyles = {
  blue: "bg-blue-50 text-blue-700",
  amber: "bg-amber-50 text-amber-700",
  indigo: "bg-indigo-50 text-indigo-700",
  green: "bg-green-50 text-green-700",
};

const statusBadgeStyles = {
  pending: "bg-amber-50 text-amber-700 border border-amber-200",
  "in-progress": "bg-indigo-50 text-indigo-700 border border-indigo-200",
  resolved: "bg-green-50 text-green-700 border border-green-200",
};

const getStatusStyle = (status) => {
  return statusBadgeStyles[status?.toLowerCase()] || "bg-slate-50 text-slate-700 border border-slate-200";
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
  if (typeof value.toDate === "function") {
    return value.toDate().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);

  // Close notification dropdown when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      navigate("/login", { replace: true });
      return;
    }

    let isMounted = true;

    const fetchIssues = async () => {
      try {
        const issuesRef = collection(db, "issues");
        const q = query(issuesRef, where("userId", "==", user.uid), orderBy("createdAt", "desc"));
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        if (isMounted) {
          setIssues(data);
        }
      } catch (err) {
        console.error("Error fetching issues:", err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchIssues();

    return () => {
      isMounted = false;
    };
  }, [user, authLoading, navigate]);

  const displayName = user?.displayName || user?.email || "Citizen";

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  if (authLoading || loading || !user) {
    return (
      <Layout>
        {/* Header Skeleton */}
        <div className="flex flex-col gap-4 rounded-2xl border border-blue-100 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between animate-pulse">
          <div className="space-y-2">
            <div className="h-7 w-48 rounded bg-slate-200" />
            <div className="h-4 w-32 rounded bg-slate-200" />
          </div>
          <div className="h-11 w-11 rounded-full bg-slate-200" />
        </div>

        {/* Stats Cards Skeleton */}
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
              <div className="h-12 w-12 rounded-xl bg-slate-200" />
              <div className="mt-4 h-8 w-16 rounded bg-slate-200" />
              <div className="mt-2 h-4 w-24 rounded bg-slate-200" />
            </div>
          ))}
        </div>

        {/* Quick Actions Skeleton */}
        <div className="mt-8 rounded-2xl border border-blue-100 bg-white p-6 shadow-sm animate-pulse">
          <div className="h-6 w-36 rounded bg-slate-200 mb-4" />
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="h-12 rounded-xl bg-slate-200" />
            <div className="h-12 rounded-xl bg-slate-200" />
            <div className="h-12 rounded-xl bg-slate-200" />
          </div>
        </div>

        {/* Charts & Details Skeletons */}
        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 rounded-2xl border border-blue-100 bg-white p-6 shadow-sm animate-pulse space-y-4">
            <div className="h-6 w-48 rounded bg-slate-200" />
            <div className="h-64 rounded-xl bg-slate-100" />
          </div>
          <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm animate-pulse space-y-4">
            <div className="h-6 w-48 rounded bg-slate-200" />
            <div className="space-y-3">
              <div className="h-16 rounded-xl bg-slate-100" />
              <div className="h-16 rounded-xl bg-slate-100" />
              <div className="h-16 rounded-xl bg-slate-100" />
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  // Calculate statistics
  const totalIssues = issues.length;
  const pendingCount = issues.filter((issue) => issue.status === "pending").length;
  const inProgressCount = issues.filter((issue) => issue.status === "in-progress").length;
  const resolvedCount = issues.filter((issue) => issue.status === "resolved").length;

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const todayCount = issues.filter((issue) => {
    if (!issue.createdAt) return false;
    const date = typeof issue.createdAt.toDate === "function" ? issue.createdAt.toDate() : new Date(issue.createdAt);
    return date >= todayStart;
  }).length;

  const monthCount = issues.filter((issue) => {
    if (!issue.createdAt) return false;
    const date = typeof issue.createdAt.toDate === "function" ? issue.createdAt.toDate() : new Date(issue.createdAt);
    return date >= monthStart;
  }).length;

  const stats = [
    { label: "Total Issues", value: totalIssues, icon: FaClipboardList, color: "blue" },
    { label: "Pending Issues", value: pendingCount, icon: FaHourglassHalf, color: "amber" },
    { label: "In Progress", value: inProgressCount, icon: FaSpinner, color: "indigo" },
    { label: "Resolved", value: resolvedCount, icon: FaCheckCircle, color: "green" },
  ];

  const statusOverview = [
    { label: "Pending", count: pendingCount, style: "bg-amber-50 text-amber-700 border border-amber-200" },
    { label: "In Progress", count: inProgressCount, style: "bg-indigo-50 text-indigo-700 border border-indigo-200" },
    { label: "Resolved", count: resolvedCount, style: "bg-green-50 text-green-700 border border-green-200" },
  ];

  // Recharts: Pie Chart data
  const pieData = [
    { name: "Pending", value: pendingCount, color: "#EAB308" },
    { name: "In Progress", value: inProgressCount, color: "#2563EB" },
    { name: "Resolved", value: resolvedCount, color: "#22C55E" },
  ].filter((d) => d.value > 0);

  // Recharts: Bar Chart (Issues by Category)
  const categoryCounts = {};
  issues.forEach((issue) => {
    const cat = issue.category ? formatStatus(issue.category) : "Other";
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
  });
  const barData = Object.entries(categoryCounts).map(([name, value]) => ({
    name,
    value,
  })).sort((a, b) => b.value - a.value);

  // Recharts: Line Chart (Issues reported over time - last 7 days daily counts)
  const lineData = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(now.getDate() - i);
    const dayStr = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const dayEnd = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);

    const count = issues.filter((issue) => {
      if (!issue.createdAt) return false;
      const date = typeof issue.createdAt.toDate === "function" ? issue.createdAt.toDate() : new Date(issue.createdAt);
      return date >= dayStart && date < dayEnd;
    }).length;

    lineData.push({
      date: dayStr,
      issues: count,
    });
  }

  // Top Categories (with progress bar percentage)
  const topCategories = barData.slice(0, 3).map((cat) => ({
    ...cat,
    percentage: totalIssues > 0 ? Math.round((cat.value / totalIssues) * 100) : 0,
  }));

  // Recent Activity timeline details
  const recentActivities = issues.slice(0, 5).map((issue) => {
    const timeStr = formatDate(issue.createdAt);
    let text = `Reported a new issue: "${issue.title}"`;
    let statusColor = "bg-yellow-500";
    if (issue.status === "resolved") {
      text = `Issue resolved: "${issue.title}"`;
      statusColor = "bg-green-500";
    } else if (issue.status === "in-progress") {
      text = `Issue is now in progress: "${issue.title}"`;
      statusColor = "bg-blue-600";
    }
    return {
      id: issue.id,
      text,
      time: timeStr,
      status: issue.status,
      category: issue.category,
      statusColor,
    };
  });

  return (
    <Layout>
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-blue-100 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Welcome back, <span className="text-blue-700">{displayName}</span>
          </h1>
          <p className="mt-1 text-sm text-slate-500">{today}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 border border-blue-100">
              Today: <strong className="text-sm">{todayCount}</strong> reports
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 border border-indigo-100">
              This Month: <strong className="text-sm">{monthCount}</strong> reports
            </span>
          </div>
        </div>

        <div className="relative" ref={notifRef}>
          <button
            type="button"
            aria-label="Notifications"
            onClick={() => setNotifOpen((prev) => !prev)}
            className="relative flex h-11 w-11 items-center justify-center rounded-full border border-blue-100 bg-blue-50 text-blue-700 transition hover:bg-blue-100"
          >
            <FaBell className="h-5 w-5" />
            <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-red-500" />
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-14 z-50 w-72 rounded-2xl border border-blue-100 bg-white p-4 shadow-xl">
              <p className="mb-3 text-sm font-semibold text-slate-800">Notifications</p>
              <div className="flex flex-col items-center justify-center py-6 text-center">
                <FaBell className="mb-2 h-8 w-8 text-slate-200" />
                <p className="text-sm font-medium text-slate-500">No notifications yet</p>
                <p className="mt-1 text-xs text-slate-400">You'll see issue updates here.</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <Link
            key={label}
            to="/track"
            className="group rounded-2xl border border-blue-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
          >
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-xl ${cardColorStyles[color]}`}
            >
              <Icon className="h-5 w-5" />
            </div>
            <p className="mt-4 text-3xl font-semibold text-slate-900">{value}</p>
            <p className="mt-1 text-sm text-slate-500">{label}</p>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="mt-8 rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Quick Actions</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <button
            onClick={() => navigate("/report")}
            className="flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-3 text-sm font-medium text-white transition hover:-translate-y-0.5 hover:bg-blue-800 cursor-pointer"
          >
            <FaFileAlt />
            Report New Issue
          </button>
          <button
            onClick={() => navigate("/track")}
            className="flex items-center justify-center gap-2 rounded-xl border border-blue-200 px-4 py-3 text-sm font-medium text-blue-700 transition hover:-translate-y-0.5 hover:bg-blue-50 cursor-pointer"
          >
            <FaMapMarkedAlt />
            Track Issues
          </button>
          <button
            onClick={() => navigate("/profile")}
            className="flex items-center justify-center gap-2 rounded-xl border border-blue-200 px-4 py-3 text-sm font-medium text-blue-700 transition hover:-translate-y-0.5 hover:bg-blue-50 cursor-pointer"
          >
            <FaUserCircle />
            View Profile
          </button>
        </div>
      </div>

      {/* Analytics Section */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Analytics & Insights</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Line Chart */}
          <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm lg:col-span-3 transition hover:shadow-md">
            <h3 className="text-sm font-semibold text-slate-700 mb-4">Reports Over Time (Last 7 Days)</h3>
            {totalIssues === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center text-slate-400">
                <FaClipboardList className="h-8 w-8 mb-2 animate-pulse" />
                <p className="text-sm">No reporting history available</p>
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={lineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="date" tick={{ fill: "#64748b", fontSize: 11 }} stroke="#cbd5e1" />
                    <YAxis allowDecimals={false} tick={{ fill: "#64748b", fontSize: 11 }} stroke="#cbd5e1" />
                    <Tooltip contentStyle={{ background: "#fff", borderRadius: "12px", border: "1px solid #e2e8f0" }} />
                    <Line type="monotone" dataKey="issues" stroke="#2563EB" strokeWidth={3} activeDot={{ r: 6 }} dot={{ strokeWidth: 2, r: 4 }} isAnimationActive={true} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Pie Chart */}
          <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm transition hover:shadow-md">
            <h3 className="text-sm font-semibold text-slate-700 mb-4">Status Breakdown</h3>
            {totalIssues === 0 ? (
              <div className="h-60 flex flex-col items-center justify-center text-slate-400">
                <FaClipboardList className="h-8 w-8 mb-2 animate-pulse" />
                <p className="text-sm">No status data available</p>
              </div>
            ) : (
              <div className="h-60 w-full flex flex-col items-center justify-center">
                <ResponsiveContainer width="100%" height="80%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={4}
                      dataKey="value"
                      isAnimationActive={true}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [`${value} issues`, "Count"]} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex gap-4 text-xs font-semibold text-slate-600 mt-2">
                  {pieData.map((d) => (
                    <span key={d.name} className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.color }} />
                      {d.name} ({d.value})
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Bar Chart */}
          <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm md:col-span-1 lg:col-span-2 transition hover:shadow-md">
            <h3 className="text-sm font-semibold text-slate-700 mb-4">Issues by Category</h3>
            {totalIssues === 0 ? (
              <div className="h-60 flex flex-col items-center justify-center text-slate-400">
                <FaClipboardList className="h-8 w-8 mb-2 animate-pulse" />
                <p className="text-sm">No category data available</p>
              </div>
            ) : (
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 11 }} stroke="#cbd5e1" />
                    <YAxis allowDecimals={false} tick={{ fill: "#64748b", fontSize: 11 }} stroke="#cbd5e1" />
                    <Tooltip cursor={{ fill: "#f8fafc" }} />
                    <Bar dataKey="value" fill="#3B82F6" radius={[4, 4, 0, 0]} isAnimationActive={true}>
                      {barData.map((entry, index) => {
                        const colors = ["#3B82F6", "#6366F1", "#EC4899", "#8B5CF6", "#F59E0B"];
                        return <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />;
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Activity and Lists */}
      <div className="mt-8 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        {/* Left Column: Recent Activity and Recent Issues */}
        <div className="space-y-8">
          {/* Recent Activity */}
          <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Recent Activity</h2>
            {recentActivities.length === 0 ? (
              <div className="py-8 text-center text-slate-400">
                <FaBell className="mx-auto h-8 w-8 text-slate-200 mb-2 animate-pulse" />
                <p className="text-sm">No activity recorded yet</p>
              </div>
            ) : (
              <div className="relative border-l border-slate-100 pl-4 ml-2 space-y-6">
                {recentActivities.map((act) => (
                  <div key={act.id} className="relative transition hover:translate-x-0.5 duration-200">
                    <span className={`absolute -left-[22px] top-1.5 h-3.5 w-3.5 rounded-full border-2 border-white shadow-sm ${act.statusColor}`} />
                    <div className="flex justify-between gap-4">
                      <div>
                        <p className="text-sm text-slate-700 font-semibold">{act.text}</p>
                        <span className="inline-block mt-1.5 text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded font-medium capitalize">
                          {act.category}
                        </span>
                      </div>
                      <span className="text-xs text-slate-400 shrink-0 font-medium">{act.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Issues List */}
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Recent Issues</h2>
            {issues.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center shadow-sm">
                <FaClipboardList className="mx-auto h-12 w-12 text-slate-300 animate-pulse" />
                <h3 className="mt-4 text-sm font-semibold text-slate-900">No issues reported</h3>
                <p className="mt-1 text-xs text-slate-500 font-medium">Get started by reporting a new community issue.</p>
              </div>
            ) : (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {issues.slice(0, 4).map((issue) => (
                  <div
                    key={issue.id}
                    onClick={() => navigate(`/issue/${issue.id}`)}
                    className="cursor-pointer rounded-2xl border border-blue-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-blue-200"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-sm font-semibold text-slate-900 line-clamp-1">{issue.title}</h3>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusStyle(issue.status)}`}
                      >
                        {formatStatus(issue.status)}
                      </span>
                    </div>
                    <p className="mt-2 text-xs font-medium uppercase tracking-wide text-slate-400">
                      {issue.category}
                    </p>
                    <p className="mt-3 text-xs text-slate-500">
                      {formatDate(issue.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Top Categories and Status Overview */}
        <div className="space-y-8">
          {/* Top Categories */}
          <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Top Categories</h2>
            {topCategories.length === 0 ? (
              <div className="py-8 text-center text-slate-400">
                <FaClipboardList className="mx-auto h-8 w-8 text-slate-200 mb-2 animate-pulse" />
                <p className="text-sm">No category analytics available</p>
              </div>
            ) : (
              <div className="space-y-4">
                {topCategories.map((cat) => (
                  <div key={cat.name} className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-slate-700">{cat.name}</span>
                      <span className="text-slate-500 font-semibold">{cat.value} reports ({cat.percentage}%)</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-1000 ease-out shadow-sm"
                        style={{ width: `${cat.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Status Overview */}
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Status Overview</h2>
            <div className="mt-4 flex flex-col gap-3">
              {statusOverview.map((status) => (
                <Link
                  key={status.label}
                  to="/track"
                  className="flex items-center justify-between rounded-2xl border border-blue-100 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  <span className={`rounded-full px-3 py-1 text-sm font-semibold ${status.style}`}>
                    {status.label}
                  </span>
                  <span className="text-lg font-bold text-slate-900">{status.count}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}