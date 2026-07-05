import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../context/ToastContext";
import { useAuth } from "../context/AuthContext";
import { createIssue } from "../services/issueService";
import Layout from "../components/Layout";
import { detectCategory } from "../utils/categoryDetector";

export default function ReportIssue() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("infrastructure");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Geo state
  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);
  const [readableAddress, setReadableAddress] = useState(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState("");

  const [isManuallySet, setIsManuallySet] = useState(false);

  // Auto detect category from title and description
  const suggestedCategory = useMemo(() => {
    if (!title.trim() && !description.trim()) {
      return null;
    }
    return detectCategory(title, description);
  }, [title, description]);

  useEffect(() => {
    if (!title.trim() && !description.trim()) {
      setIsManuallySet(false);
      setCategory("infrastructure");
    } else if (suggestedCategory && !isManuallySet) {
      setCategory(suggestedCategory);
    }
  }, [suggestedCategory, isManuallySet, title, description]);

  const showBadge = suggestedCategory !== null && category === suggestedCategory;

  /** Browser Geolocation → reverse geocode via Nominatim */
  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setGeoError("Geolocation is not supported by your browser.");
      return;
    }
    setGeoLoading(true);
    setGeoError("");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        setLatitude(lat);
        setLongitude(lng);

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
            { headers: { "Accept-Language": "en" } }
          );
          const json = await res.json();
          const addr = json.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
          setReadableAddress(addr);
          setLocation(addr);
        } catch {
          const fallback = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
          setReadableAddress(fallback);
          setLocation(fallback);
        } finally {
          setGeoLoading(false);
        }
      },
      (err) => {
        setGeoLoading(false);
        setGeoError(
          err.code === 1
            ? "Location access denied. Please allow location or enter manually."
            : "Unable to retrieve your location. Please enter it manually."
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!title.trim() || !description.trim() || !location.trim() || !category) {
      setError("Please fill in title, description, location, and category.");
      return;
    }

    if (!user) {
      setError("You must be logged in to submit an issue.");
      return;
    }

    setLoading(true);

    try {
      await createIssue({
        title: title.trim(),
        description: description.trim(),
        location: location.trim(),
        category,
        userId: user.uid,
        latitude,
        longitude,
        readableAddress,
      });

      showToast("Report submitted successfully", "success");
      navigate("/track", { replace: false });
    } catch (err) {
      setError(err.message || "Failed to submit report.");
      showToast(err.message || "Failed to submit report", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <div className="bg-white shadow-md rounded-lg p-8">
          <h1 className="text-2xl font-semibold text-sky-700 mb-2">Report an Issue</h1>
          <p className="text-sm text-slate-500 mb-6">
            Tell us about a problem in your neighborhood — we'll route it to the right department.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">Title</label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-200 shadow-sm focus:ring-2 focus:ring-sky-300 focus:border-sky-500"
                placeholder="Pothole on Elm St."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-medium text-slate-700">Category</label>
                  {showBadge && (
                    <span className="inline-flex items-center gap-1 rounded border border-sky-200 bg-sky-50 px-2 py-0.5 text-xs font-medium text-sky-700 shadow-sm">
                      <svg className="h-3 w-3 text-sky-500 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                      </svg>
                      AI Suggested Category
                    </span>
                  )}
                </div>
                <select
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    setIsManuallySet(true);
                  }}
                  className="mt-1 block w-full rounded-md border-gray-200 shadow-sm focus:ring-2 focus:ring-sky-300 focus:border-sky-500"
                >
                  <option value="infrastructure">Infrastructure</option>
                  <option value="sanitation">Sanitation</option>
                  <option value="lighting">Street Lighting</option>
                  <option value="noise">Noise</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Location</label>
                <div className="mt-1 flex gap-2">
                  <input
                    value={location}
                    onChange={(e) => {
                      setLocation(e.target.value);
                      // If user edits manually, clear geo coords so we don't
                      // save stale coordinates with a different address
                      setLatitude(null);
                      setLongitude(null);
                      setReadableAddress(null);
                    }}
                    className="block w-full rounded-md border-gray-200 shadow-sm focus:ring-2 focus:ring-sky-300 focus:border-sky-500"
                    placeholder="123 Elm St, Anytown"
                  />
                  <button
                    type="button"
                    onClick={handleUseLocation}
                    disabled={geoLoading}
                    title="Use current location"
                    className="shrink-0 flex items-center gap-1.5 rounded-md border border-sky-300 bg-sky-50 px-3 py-2 text-xs font-medium text-sky-700 transition hover:bg-sky-100 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {geoLoading ? (
                      <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                      </svg>
                    ) : (
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 11c0-1.105.895-2 2-2s2 .895 2 2-.895 2-2 2-2-.895-2-2z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 2C8.134 2 5 5.134 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.866-3.134-7-7-7z" />
                      </svg>
                    )}
                    {geoLoading ? "Locating…" : "Use My Location"}
                  </button>
                </div>

                {/* Geo feedback */}
                {geoError && (
                  <p className="mt-1 text-xs text-red-500">{geoError}</p>
                )}
                {latitude && !geoLoading && (
                  <p className="mt-1 text-xs text-green-600">
                    ✓ Location captured ({latitude.toFixed(4)}, {longitude.toFixed(4)})
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Description</label>
              <textarea
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={5}
                className="mt-1 block w-full rounded-md border-gray-200 shadow-sm focus:ring-2 focus:ring-sky-300 focus:border-sky-500"
                placeholder="Describe the issue in as much detail as you can..."
              />
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:space-x-3">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center px-4 py-2 bg-sky-600 text-white rounded hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-400 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? "Submitting..." : "Submit Report"}
              </button>
              {error && <span className="text-sm text-red-600">{error}</span>}
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}