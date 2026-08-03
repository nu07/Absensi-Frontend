import { useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { MapContainer, TileLayer, Marker, Circle, useMapEvents, useMap } from "react-leaflet";
import L from "leaflet";
import { api } from "../../api/client";
import { Plus, Pencil, Trash2, UserPlus, ShieldPlus, MapPin, Gauge, X, Save, Loader2, Navigation } from "lucide-react";
import type { Location, UserLocation, User } from "../../types";

const pinIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41] as L.PointTuple,
  iconAnchor: [12, 41] as L.PointTuple,
  popupAnchor: [1, -34] as L.PointTuple,
  shadowSize: [41, 41] as L.PointTuple,
});

function MapPicker({
  lat,
  lng,
  radius,
  onChange,
}: {
  lat: number;
  lng: number;
  radius: number;
  onChange: (lat: number, lng: number) => void;
}) {
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<{ display_name: string; lat: string; lon: string }[]>([]);
  const [searching, setSearching] = useState(false);

  const doSearch = useCallback(async (q: string) => {
    if (q.length < 2) { setResults([]); return; }
    setSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=5&accept-language=id`
      );
      if (!res.ok) throw new Error("Search failed");
      const data = await res.json();
      setResults(data);
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  }, []);

  const selectResult = (latStr: string, lonStr: string) => {
    onChange(Number(latStr), Number(lonStr));
    setSearch("");
    setResults([]);
  };

  const goToMyLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => onChange(pos.coords.latitude, pos.coords.longitude),
      () => {},
      { enableHighAccuracy: true },
    );
  };

  const Recenter = () => {
    const map = useMap();
    map.setView([lat, lng], map.getZoom());
    return null;
  };

  const ClickHandler = () => {
    useMapEvents({
      click(e) {
        onChange(e.latlng.lat, e.latlng.lng);
      },
    });
    return null;
  };

  return (
    <div>
      <div className="flex gap-2 mb-2">
        <div className="relative flex-1">
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); doSearch(e.target.value); }}
            placeholder="Cari kota / alamat... (contoh: Bogor)"
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm pr-10"
          />
          {searching && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            </div>
          )}
          {results.length > 0 && (
            <ul className="absolute z-10 w-full bg-white border border-gray-200 rounded-lg mt-1 shadow-lg max-h-48 overflow-y-auto">
              {results.map((r, i) => (
                <li
                  key={i}
                  onClick={() => selectResult(r.lat, r.lon)}
                  className="px-4 py-2 text-sm hover:bg-indigo-50 cursor-pointer border-b border-gray-100 last:border-0"
                >
                  {r.display_name}
                </li>
              ))}
            </ul>
          )}
        </div>
        <button
          type="button"
          onClick={goToMyLocation}
          className="px-3 py-2.5 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 whitespace-nowrap flex items-center gap-1 text-gray-600"
          title="Gunakan lokasi saya saat ini"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/></svg>
          My Location
        </button>
      </div>
      <MapContainer
        center={[lat || -6.2, lng || 106.8]}
        zoom={15}
        className="w-full h-[350px] rounded-lg border"
        style={{ zIndex: 1 }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Recenter />
        <ClickHandler />
        <Marker
          position={[lat, lng]}
          icon={pinIcon}
          draggable
          eventHandlers={{
            dragend: (e) => {
              const marker = e.target;
              const pos = marker.getLatLng();
              onChange(pos.lat, pos.lng);
            },
          }}
        />
        {radius > 0 && (
          <Circle
            center={[lat, lng]}
            radius={radius}
            pathOptions={{
              color: "#4f46e5",
              fillColor: "#4f46e5",
              fillOpacity: 0.15,
            }}
          />
        )}
      </MapContainer>
    </div>
  );
}

export function LocationList() {
  const [showForm, setShowForm] = useState(false);
  const [editLoc, setEditLoc] = useState<Location | null>(null);
  const [showAssign, setShowAssign] = useState<number | null>(null);
  const [showRoleAssign, setShowRoleAssign] = useState<number | null>(null);
  const [assignUserId, setAssignUserId] = useState("");
  const [assignRadius, setAssignRadius] = useState("");
  const [assignRoleId, setAssignRoleId] = useState("");
  const [roleRadius, setRoleRadius] = useState("");
  const [form, setForm] = useState({ name: "", latitude: -6.2, longitude: 106.8, radius: 100 });
  const qc = useQueryClient();

  const { data: locations } = useQuery({
    queryKey: ["locations"],
    queryFn: () => api.get("/locations").then((r) => r.data.data as Location[]),
  });

  const { data: users } = useQuery({
    queryKey: ["users-list"],
    queryFn: () => api.get("/users", { params: { limit: 200 } }).then((r) => r.data.data as User[]),
  });

  const { data: roles } = useQuery({
    queryKey: ["roles"],
    queryFn: () => api.get("/roles").then((r) => r.data.data as { id: number; name: string; level: number }[]),
  });

  const createMut = useMutation({
    mutationFn: (body: typeof form) => api.post("/locations", body),
    onSuccess: () => { setShowForm(false); qc.invalidateQueries({ queryKey: ["locations"] }); },
  });
  const updateMut = useMutation({
    mutationFn: (body: typeof form) => api.put(`/locations/${editLoc?.id}`, body),
    onSuccess: () => { setShowForm(false); setEditLoc(null); qc.invalidateQueries({ queryKey: ["locations"] }); },
  });
  const deleteMut = useMutation({
    mutationFn: (id: number) => api.delete(`/locations/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["locations"] }),
  });
  const assignMut = useMutation({
    mutationFn: (body: { userId: number; locationId: number; radius?: number | null }) =>
      api.post("/locations/assign", body),
    onSuccess: () => { setShowAssign(null); setAssignUserId(""); setAssignRadius(""); qc.invalidateQueries({ queryKey: ["locations"] }); },
  });

  const roleAssignMut = useMutation({
    mutationFn: (body: { roleId: number; locationId: number; radius?: number | null }) =>
      api.post("/locations/role-assign", body),
    onSuccess: () => { setShowRoleAssign(null); setRoleRadius(""); setAssignRoleId(""); qc.invalidateQueries({ queryKey: ["locations"] }); },
  });

  const { data: locationUsers } = useQuery({
    queryKey: ["location-users", showAssign],
    queryFn: () => api.get(`/locations/${showAssign}/users`).then((r) => r.data.data as UserLocation[]),
    enabled: !!showAssign,
  });

  const { data: locationRoles } = useQuery({
    queryKey: ["location-roles", showRoleAssign],
    queryFn: () => api.get(`/locations/${showRoleAssign}/roles`).then((r) => r.data.data),
    enabled: !!showRoleAssign,
  });

  const { data: allAssignments } = useQuery({
    queryKey: ["all-assignments"],
    queryFn: async () => {
      const locs = locations ?? [];
      if (locs.length === 0) return {};
      const results: Record<number, { users: number; roles: string[] }> = {};
      await Promise.all(locs.map(async (loc) => {
        const [u, r] = await Promise.all([
          api.get(`/locations/${loc.id}/users`).then((r2) => r2.data.data as UserLocation[]),
          api.get(`/locations/${loc.id}/roles`).then((r2) => r2.data.data as { role: { name: string } }[]),
        ]);
        results[loc.id] = { users: u.length, roles: r.map((x) => x.role.name) };
      }));
      return results;
    },
    enabled: locations && locations.length > 0,
  });

  const openEdit = (l: Location) => {
    setEditLoc(l);
    setForm({ name: l.name, latitude: l.latitude, longitude: l.longitude, radius: l.radius });
    setShowForm(true);
  };

  const openNew = () => {
    setEditLoc(null);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setForm({ name: "", latitude: pos.coords.latitude, longitude: pos.coords.longitude, radius: 100 }),
        () => setForm({ name: "", latitude: -6.2, longitude: 106.8, radius: 100 }),
      );
    } else {
      setForm({ name: "", latitude: -6.2, longitude: 106.8, radius: 100 });
    }
    setShowForm(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Locations</h1>
          <p className="text-sm text-gray-500">Define office / WFH geofencing zones</p>
        </div>
        <button onClick={openNew} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm">
          <Plus size={18} /> Add Location
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <div className="px-6 py-4 border-b bg-indigo-50/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                <MapPin size={16} className="text-indigo-600" />
              </div>
              <h2 className="font-semibold text-gray-900">{editLoc ? "Edit Location" : "Create New Location"}</h2>
            </div>
            <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
          </div>

          <div className="p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-1.5">
                  <MapPin size={14} className="text-gray-400" /> Location Name
                </label>
                <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Kantor Pusat" className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none" />
              </div>
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-1.5">
                  <Gauge size={14} className="text-gray-400" /> Radius (meters)
                </label>
                <input type="number" value={form.radius} onChange={(e) => setForm((f) => ({ ...f, radius: Number(e.target.value) }))} min={1} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none" />
                <p className="text-xs text-gray-400 mt-1">Geofencing detection radius</p>
              </div>
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-1.5">
                  <Navigation size={14} className="text-gray-400" /> Coordinates
                </label>
                <div className="px-4 py-2.5 border border-gray-200 rounded-lg bg-gray-50 text-sm font-mono text-gray-600 truncate">
                  {form.latitude.toFixed(6)}, {form.longitude.toFixed(6)}
                </div>
              </div>
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-1.5">
                Click or drag the pin to set the center point
              </label>
              <MapPicker
                lat={form.latitude}
                lng={form.longitude}
                radius={form.radius}
                onChange={(lat, lng) => setForm((f) => ({ ...f, latitude: lat, longitude: lng }))}
              />
            </div>
          </div>

          <div className="px-6 py-4 bg-gray-50 border-t flex justify-end gap-3 rounded-b-xl">
            <button onClick={() => setShowForm(false)} className="px-5 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-100 transition-colors">Cancel</button>
            <button
              onClick={() => editLoc ? updateMut.mutate(form) : createMut.mutate(form)}
              disabled={!form.name || createMut.isPending || updateMut.isPending}
              className="flex items-center gap-2 px-5 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-sm"
            >
              {(createMut.isPending || updateMut.isPending) ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              {editLoc ? "Save Changes" : "Create Location"}
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 text-left text-sm text-gray-500">
            <tr>
              <th className="px-5 py-3">Name</th>
              <th className="px-5 py-3">Lat/Lng</th>
              <th className="px-5 py-3">Radius</th>
              <th className="px-5 py-3">Assigned</th>
              <th className="px-5 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {(locations ?? []).map((l: Location) => (
              <tr key={l.id} className="text-sm hover:bg-gray-50">
                <td className="px-5 py-3 font-medium text-gray-900">{l.name}</td>
                <td className="px-5 py-3 text-gray-600 font-mono text-xs">{l.latitude.toFixed(6)}, {l.longitude.toFixed(6)}</td>
                <td className="px-5 py-3 text-gray-600">{l.radius}m</td>
                <td className="px-5 py-3">
                  {allAssignments?.[l.id] ? (
                    <div className="flex flex-wrap gap-1">
                      {allAssignments[l.id].roles.map((r) => (
                        <span key={r} className="px-1.5 py-0.5 bg-purple-50 text-purple-700 rounded text-[10px] font-medium uppercase">{r}</span>
                      ))}
                      {allAssignments[l.id].users > 0 && (
                        <span className="px-1.5 py-0.5 bg-green-50 text-green-700 rounded text-[10px] font-medium">{allAssignments[l.id].users} users</span>
                      )}
                    </div>
                  ) : (
                    <span className="text-xs text-gray-300">-</span>
                  )}
                </td>
                <td className="px-5 py-3 flex gap-2">
                  <button onClick={() => openEdit(l)} className="text-indigo-600 hover:text-indigo-800"><Pencil size={16} /></button>
                  <button onClick={() => setShowRoleAssign(l.id)} className="text-purple-600 hover:text-purple-800" title="Assign Role"><ShieldPlus size={16} /></button>
                  <button onClick={() => setShowAssign(l.id)} className="text-green-600 hover:text-green-800"><UserPlus size={16} /></button>
                  <button onClick={() => { if (confirm("Delete location?")) deleteMut.mutate(l.id); }} className="text-red-600 hover:text-red-800"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showAssign && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl space-y-4">
            <h2 className="text-lg font-bold">Assign User to Location</h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">User</label>
              <select value={assignUserId} onChange={(e) => setAssignUserId(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                <option value="">Select user...</option>
                {(users ?? []).map((u: User) => (
                  <option key={u.id} value={u.id}>{u.name} ({u.role.name})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Radius Override (meter, kosongkan untuk default)
              </label>
              <input
                type="number"
                value={assignRadius}
                onChange={(e) => setAssignRadius(e.target.value)}
                placeholder={`Default: ${(locations ?? []).find((l) => l.id === showAssign)?.radius ?? 100}m`}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
              <p className="text-xs text-gray-400 mt-1">
                Isi 50000 untuk WFH (50km). Kosongkan = ikuti radius lokasi.
              </p>
            </div>

            <button
              onClick={() => assignMut.mutate({
                userId: Number(assignUserId),
                locationId: showAssign,
                radius: assignRadius ? Number(assignRadius) : null,
              })}
              disabled={!assignUserId}
              className="w-full bg-indigo-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
            >
              Assign User
            </button>

            {locationUsers && locationUsers.length > 0 && (
              <div className="border-t pt-3">
                <h3 className="text-sm font-medium mb-2 text-gray-700">Already Assigned Users</h3>
                <ul className="space-y-1 text-sm text-gray-600">
                  {locationUsers.map((ul) => (
                    <li key={ul.id} className="flex justify-between items-center py-1">
                      <span>{ul.user.name} <span className="text-xs text-gray-400">({ul.user.email})</span></span>
                      <span className={`text-xs font-medium ${ul.radius ? "text-indigo-600" : "text-gray-400"}`}>
                        {ul.radius ? `${ul.radius}m` : "default"}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <button onClick={() => setShowAssign(null)} className="w-full py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">
              Close
            </button>
          </div>
        </div>
      )}

      {showRoleAssign && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl space-y-4">
            <h2 className="text-lg font-bold">Assign Role to Location</h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
              <select value={assignRoleId} onChange={(e) => setAssignRoleId(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white">
                <option value="">Select role...</option>
                {(roles ?? []).map((r) => (
                  <option key={r.id} value={r.id}>{r.name} (level {r.level})</option>
                ))}
              </select>
              <p className="text-xs text-gray-400 mt-1">
                Semua user dengan role ini bisa absen di lokasi ini
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Radius Override (meter, kosongkan untuk default)
              </label>
              <input
                type="number"
                value={roleRadius}
                onChange={(e) => setRoleRadius(e.target.value)}
                placeholder={`Default: ${(locations ?? []).find((l) => l.id === showRoleAssign)?.radius ?? 100}m`}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
            </div>

            <button
              onClick={() => roleAssignMut.mutate({
                roleId: Number(assignRoleId),
                locationId: showRoleAssign,
                radius: roleRadius ? Number(roleRadius) : null,
              })}
              disabled={!assignRoleId}
              className="w-full bg-purple-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-purple-700 disabled:opacity-50"
            >
              Assign Role
            </button>

            {locationRoles && locationRoles.length > 0 && (
              <div className="border-t pt-3">
                <h3 className="text-sm font-medium mb-2 text-gray-700">Assigned Roles</h3>
                <ul className="space-y-1 text-sm text-gray-600">
                  {locationRoles.map((rl: { id: number; role: { id: number; name: string }; radius: number | null }) => (
                    <li key={rl.id} className="flex justify-between items-center py-1">
                      <span className="px-2 py-0.5 bg-purple-50 text-purple-700 rounded text-xs font-medium uppercase">{rl.role?.name ?? "Role"}</span>
                      <span className={`text-xs font-medium ${rl.radius ? "text-purple-600" : "text-gray-400"}`}>
                        {rl.radius ? `${rl.radius}m` : "default"}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <button onClick={() => setShowRoleAssign(null)} className="w-full py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
