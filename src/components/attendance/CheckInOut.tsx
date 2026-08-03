import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../api/client";
import { MapPin, Camera } from "lucide-react";

export function CheckInOut() {
  const [showModal, setShowModal] = useState<"in" | "out" | null>(null);
  const [lat, setLat] = useState(0);
  const [lng, setLng] = useState(0);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const qc = useQueryClient();

  const { data: myAttendance } = useQuery({
    queryKey: ["my-attendance-today"],
    queryFn: () => api.get("/attendance/my", { params: { startDate: new Date().toISOString().slice(0, 10), endDate: new Date().toISOString().slice(0, 10) } }).then((r) => r.data.data),
  });

  const todayAttendance = myAttendance?.[0];
  const isCheckedIn = !!todayAttendance?.checkInTime;
  const isCheckedOut = !!todayAttendance?.checkOutTime;

  const getLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation not supported");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude);
        setLng(pos.coords.longitude);
        setError("");
      },
      () => setError("Failed to get location"),
    );
  };

  const openModal = (type: "in" | "out") => {
    setShowModal(type);
    setError("");
    setNotes("");
    setPhoto(null);
    getLocation();
  };

  const checkIn = useMutation({
    mutationFn: () => {
      const formData = new FormData();
      formData.append("lat", String(lat));
      formData.append("lng", String(lng));
      if (notes) formData.append("notes", notes);
      if (photo) formData.append("photo", photo);
      return api.post("/attendance/check-in", formData, { headers: { "Content-Type": "multipart/form-data" } });
    },
    onSuccess: () => {
      setShowModal(null);
      qc.invalidateQueries({ queryKey: ["my-attendance-today"] });
      qc.invalidateQueries({ queryKey: ["attendance-today"] });
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? "Check-in failed";
      setError(msg);
    },
  });

  const checkOut = useMutation({
    mutationFn: () => {
      const formData = new FormData();
      formData.append("lat", String(lat));
      formData.append("lng", String(lng));
      if (notes) formData.append("notes", notes);
      if (photo) formData.append("photo", photo);
      return api.post("/attendance/check-out", formData, { headers: { "Content-Type": "multipart/form-data" } });
    },
    onSuccess: () => {
      setShowModal(null);
      qc.invalidateQueries({ queryKey: ["my-attendance-today"] });
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? "Check-out failed";
      setError(msg);
    },
  });

  return (
    <>
      <div className="flex gap-4">
        <button
          onClick={() => openModal("in")}
          disabled={isCheckedIn}
          className="flex-1 bg-green-600 text-white py-4 rounded-xl font-semibold hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          {isCheckedIn ? "Already Checked In" : "Check In"}
        </button>
        <button
          onClick={() => openModal("out")}
          disabled={!isCheckedIn || isCheckedOut}
          className="flex-1 bg-red-600 text-white py-4 rounded-xl font-semibold hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          {isCheckedOut ? "Checked Out" : !isCheckedIn ? "Check In First" : "Check Out"}
        </button>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-lg font-bold mb-4">
              {showModal === "in" ? "Check In" : "Check Out"}
            </h2>

            {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg p-3 mb-4">{error}</div>}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <MapPin size={14} className="inline mr-1" />
                  Location (click to refresh)
                </label>
                <button
                  type="button"
                  onClick={getLocation}
                  className="w-full text-left px-4 py-2.5 border border-gray-300 rounded-lg text-sm hover:bg-gray-50"
                >
                  {lat && lng ? `${lat.toFixed(6)}, ${lng.toFixed(6)}` : "Click to get location..."}
                </button>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <Camera size={14} className="inline mr-1" />
                  Photo (optional)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
                  className="w-full text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes (optional)</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="Add notes..."
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowModal(null)}
                className="flex-1 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => showModal === "in" ? checkIn.mutate() : checkOut.mutate()}
                disabled={!lat || !lng || checkIn.isPending || checkOut.isPending}
                className={`flex-1 py-2.5 rounded-lg text-white font-medium transition-colors disabled:opacity-50 ${
                  showModal === "in" ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"
                }`}
              >
                {checkIn.isPending || checkOut.isPending ? "Processing..." : showModal === "in" ? "Check In" : "Check Out"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
