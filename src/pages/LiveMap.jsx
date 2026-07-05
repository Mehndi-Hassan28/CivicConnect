import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import Layout from "../components/Layout";
import { subscribeToGeoIssues } from "../services/issueService";

// ─── Fix Leaflet default icon paths broken by Vite bundling ──────────────────
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// ─── Custom colored circle markers per status ─────────────────────────────────
const createDotIcon = (color) =>
  L.divIcon({
    className: "",
    html: `<div style="
      width:14px;height:14px;
      border-radius:50%;
      background:${color};
      border:2px solid #fff;
      box-shadow:0 1px 4px rgba(0,0,0,0.35);
    "></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
    popupAnchor: [0, -10],
  });

const STATUS_COLORS = {
  pending: "#EAB308",      // yellow
  "in-progress": "#2563EB", // blue
  resolved: "#22C55E",     // green
};

const getIcon = (status) =>
  createDotIcon(STATUS_COLORS[status?.toLowerCase()] || "#94A3B8");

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

// ─── Sub-component: fly map to user location ──────────────────────────────────
function LocateControl({ onLocate }) {
  const map = useMap();

  const handleClick = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        map.flyTo([latitude, longitude], 15, { animate: true, duration: 1.2 });
        onLocate(latitude, longitude);
      },
      () => {},
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <button
      onClick={handleClick}
      title="Locate Me"
      className="absolute bottom-8 right-4 z-[1000] flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-3 py-2 text-sm font-medium text-blue-700 shadow-md transition hover:bg-blue-50"
    >
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <circle cx="12" cy="12" r="3" />
        <path strokeLinecap="round" d="M12 2v3M12 19v3M2 12h3M19 12h3" />
      </svg>
      Locate Me
    </button>
  );
}

// ─── Sub-component: auto fit map bounds to markers ───────────────────────────
function AutoFitBounds({ issues }) {
  const map = useMap();

  useEffect(() => {
    if (!issues || issues.length === 0) return;

    const points = issues
      .filter((issue) => issue.latitude != null && issue.longitude != null)
      .map((issue) => [issue.latitude, issue.longitude]);

    if (points.length === 0) return;

    if (points.length === 1) {
      map.setView(points[0], 13);
    } else {
      const bounds = L.latLngBounds(points);
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [issues, map]);

  return null;
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function LiveMap() {
  const navigate = useNavigate();
  const [issues, setIssues] = useState([]);
  const [mapReady, setMapReady] = useState(false);
  const [userMarker, setUserMarker] = useState(null);
  const userDot = useRef(null);

  // Subscribe to real-time Firestore updates
  useEffect(() => {
    const unsubscribe = subscribeToGeoIssues((data) => {
      setIssues(data);
    });
    return () => unsubscribe();
  }, []);

  // Place / update a user location marker (blue pulsing dot)
  const handleLocate = (lat, lng) => {
    setUserMarker([lat, lng]);
  };

  const pendingCount   = issues.filter((i) => i.status === "pending").length;
  const inProgCount    = issues.filter((i) => i.status === "in-progress").length;
  const resolvedCount  = issues.filter((i) => i.status === "resolved").length;

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-sky-700">Live Issue Map</h1>
            <p className="text-sm text-slate-500">Real-time civic issues in your community.</p>
          </div>
          {/* Legend */}
          <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600">
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-3 w-3 rounded-full bg-yellow-500 shadow" />
              Pending ({pendingCount})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-3 w-3 rounded-full bg-blue-600 shadow" />
              In Progress ({inProgCount})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-3 w-3 rounded-full bg-green-500 shadow" />
              Resolved ({resolvedCount})
            </span>
            <span className="text-slate-400">|</span>
            <span className="text-slate-500">{issues.length} issue{issues.length !== 1 ? "s" : ""} on map</span>
          </div>
        </div>

        {/* Map */}
        <div className="relative overflow-hidden rounded-2xl border border-blue-100 shadow-md"
             style={{ height: "560px" }}>
          <MapContainer
            center={[20, 0]}
            zoom={2}
            style={{ height: "100%", width: "100%" }}
            whenReady={() => setMapReady(true)}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {/* Auto fit bounds to markers */}
            <AutoFitBounds issues={issues} />

            {/* Issue markers */}
            {issues.map((issue) => (
              <Marker
                key={issue.id}
                position={[issue.latitude, issue.longitude]}
                icon={getIcon(issue.status)}
              >
                <Popup minWidth={250}>
                  <div className="space-y-2 p-1 text-slate-700">
                    <div>
                      <p className="font-bold text-slate-900 text-sm leading-snug mb-0.5">{issue.title}</p>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-slate-500 capitalize">{issue.category}</span>
                        <span className="text-slate-400">•</span>
                        <span className="text-slate-500">{formatDate(issue.createdAt)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className="inline-block rounded-full px-2 py-0.5 text-xs font-semibold"
                        style={{
                          background:
                            issue.status === "resolved"   ? "#dcfce7" :
                            issue.status === "in-progress" ? "#dbeafe" : "#fef3c7",
                          color:
                            issue.status === "resolved"   ? "#16a34a" :
                            issue.status === "in-progress" ? "#2563eb" : "#d97706",
                        }}
                      >
                        {formatStatus(issue.status)}
                      </span>
                    </div>

                    {issue.description && (
                      <p className="text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-1.5 line-clamp-3">
                        {issue.description}
                      </p>
                    )}

                    {(issue.readableAddress || issue.location) && (
                      <p className="text-xs text-slate-500 leading-snug border-t border-slate-100 pt-1.5">
                        <span className="font-medium text-slate-600">Address:</span> {issue.readableAddress || issue.location}
                      </p>
                    )}

                    <button
                      onClick={() => navigate(`/issue/${issue.id}`)}
                      className="mt-2 block w-full rounded-md bg-sky-600 px-3 py-1.5 text-center text-xs font-semibold text-white hover:bg-sky-700 transition-colors"
                    >
                      View Details
                    </button>
                  </div>
                </Popup>
              </Marker>
            ))}

            {/* User location dot */}
            {userMarker && (
              <Marker
                position={userMarker}
                ref={userDot}
                icon={L.divIcon({
                  className: "",
                  html: `<div style="
                    width:16px;height:16px;border-radius:50%;
                    background:#2563EB;border:3px solid #fff;
                    box-shadow:0 0 0 4px rgba(37,99,235,0.25);
                  "></div>`,
                  iconSize: [16, 16],
                  iconAnchor: [8, 8],
                })}
              >
                <Popup>📍 Your location</Popup>
              </Marker>
            )}

            <LocateControl onLocate={handleLocate} />
          </MapContainer>

          {/* Legend Overlay on Map */}
          <div className="absolute bottom-4 left-4 z-[1000] rounded-xl border border-slate-200 bg-white/95 backdrop-blur-sm p-3 shadow-md min-w-[130px]">
            <p className="font-semibold text-slate-800 border-b border-slate-100 pb-1 mb-2 text-xs">Map Legend</p>
            <div className="space-y-1.5 text-xs text-slate-600 font-medium">
              <div className="flex items-center gap-2">
                <span className="inline-block h-3.5 w-3.5 rounded-full bg-yellow-500 shadow border border-white" />
                <span>Pending ({pendingCount})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-block h-3.5 w-3.5 rounded-full bg-blue-600 shadow border border-white" />
                <span>In Progress ({inProgCount})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-block h-3.5 w-3.5 rounded-full bg-green-500 shadow border border-white" />
                <span>Resolved ({resolvedCount})</span>
              </div>
            </div>
          </div>

          {/* No geotagged issues overlay */}
          {mapReady && issues.length === 0 && (
            <div className="pointer-events-none absolute inset-0 flex items-end justify-center pb-10 z-[999]">
              <div className="rounded-2xl border border-blue-100 bg-white/90 px-5 py-3 shadow-md text-center">
                <p className="text-sm font-medium text-slate-700">No geo-tagged issues yet</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Issues reported with "Use My Location" will appear here.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
