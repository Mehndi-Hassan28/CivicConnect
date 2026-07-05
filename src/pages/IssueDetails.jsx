import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../services/firebase";
import Layout from "../components/Layout";

export default function IssueDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchIssue = async () => {
      try {
        const docRef = doc(db, "issues", id);
        const snapshot = await getDoc(docRef);

        if (snapshot.exists()) {
          setIssue({ id: snapshot.id, ...snapshot.data() });
        } else {
          setIssue(null);
        }
      } catch {
        setError("Failed to load issue details.");
      } finally {
        setLoading(false);
      }
    };

    fetchIssue();
  }, [id]);

  const formatDate = (value) => {
    if (!value) return "N/A";
    if (typeof value?.toDate === "function") {
      return value.toDate().toLocaleDateString();
    }
    return new Date(value).toLocaleDateString();
  };

  const formatStatus = (status) => {
    if (!status) return "Pending";
    const lower = status.toLowerCase();
    if (lower === "pending") return "Pending";
    if (lower === "in-progress") return "In Progress";
    if (lower === "resolved") return "Resolved";
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  if (loading) {
    return (
      <Layout>
        <div className="max-w-3xl mx-auto">
          <div className="rounded-lg bg-white p-8 shadow-md text-sm text-slate-500">Loading...</div>
        </div>
      </Layout>
    );
  }

  if (!issue) {
    return (
      <Layout>
        <div className="max-w-3xl mx-auto">
          <div className="rounded-lg bg-white p-8 shadow-md text-sm text-slate-500">Issue not found.</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        <div className="rounded-lg bg-white p-8 shadow-md">
          <button
            onClick={() => navigate(-1)}
            className="mb-6 text-sm text-sky-600 hover:text-sky-700"
          >
            ← Back
          </button>

          <h1 className="text-2xl font-semibold text-sky-700">{issue.title}</h1>
          <p className="mt-2 text-sm text-slate-500">{issue.description}</p>

          <div className="mt-6 grid gap-4 md:grid-cols-2 text-sm text-slate-700">
            <div><span className="font-medium">Category:</span> {issue.category}</div>
            <div><span className="font-medium">Location:</span> {issue.location}</div>
            <div><span className="font-medium">Status:</span> {formatStatus(issue.status)}</div>
            <div><span className="font-medium">Created:</span> {formatDate(issue.createdAt)}</div>
          </div>

          <div className="mt-6 text-sm text-slate-700">
            <span className="font-medium">Reported By:</span> {issue.userEmail || "N/A"}
          </div>

          {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
        </div>
      </div>
    </Layout>
  );
}
