import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../api/client";
import { MapPin, Camera, CheckCircle2, LogIn, LogOut, AlertCircle } from "lucide-react";

// Definisikan tipe data untuk attendance
interface AttendanceRecord {
    _id: string;
    userId: string;
    date: string;
    checkInTime?: string;
    checkOutTime?: string;
    checkInLat?: number;
    checkInLng?: number;
    checkOutLat?: number;
    checkOutLng?: number;
    notes?: string;
}

export function CheckInOut() {
    const [showModal, setShowModal] = useState<"in" | "out" | null>(null);
    const [lat, setLat] = useState(0);
    const [lng, setLng] = useState(0);
    const [notes, setNotes] = useState("");
    const [error, setError] = useState("");
    const [photo, setPhoto] = useState<File | null>(null);
    const qc = useQueryClient();
    const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
    const [loading, setLoading] = useState(false);

    const { data: myAttendance } = useQuery({
        queryKey: ["my-attendance-today"],
        queryFn: () =>
            api
                .get("/attendance/my", {
                    params: { startDate: new Date().toISOString().slice(0, 10), endDate: new Date().toISOString().slice(0, 10) },
                })
                .then(r => r.data.data as AttendanceRecord[]),
    });

    // Gunakan default data kosong agar tidak error saat data belum ada
    const todayAttendance = myAttendance?.[0];
    const isCheckedIn = !!todayAttendance?.checkInTime;
    const isCheckedOut = !!todayAttendance?.checkOutTime;

    const getLocation = () => {
        if (!navigator.geolocation) {
            setError("Geolocation not supported");
            return;
        }
        navigator.geolocation.getCurrentPosition(
            pos => {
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
            setMessage({ type: "success", text: "Check-in berhasil!" });
            qc.invalidateQueries({ queryKey: ["my-attendance-today"] });
            qc.invalidateQueries({ queryKey: ["attendance-today"] });
        },
        onError: (err: unknown) => {
            const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? "Check-in failed";
            setError(msg);
            setMessage({ type: "error", text: msg });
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
            setMessage({ type: "success", text: "Check-out berhasil!" });
            qc.invalidateQueries({ queryKey: ["my-attendance-today"] });
        },
        onError: (err: unknown) => {
            const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? "Check-out failed";
            setError(msg);
            setMessage({ type: "error", text: msg });
        },
    });

    // Helper untuk memformat waktu dengan aman
    const formatTime = (time?: string) => {
        if (!time) return "-";
        return new Date(time).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
    };

    // Handler untuk menangani aksi dengan loading state
    const handleCheckIn = () => {
        setLoading(true);
        checkIn.mutate(undefined, {
            onSettled: () => setLoading(false),
        });
    };

    const handleCheckOut = () => {
        setLoading(true);
        checkOut.mutate(undefined, {
            onSettled: () => setLoading(false),
        });
    };

    return (
        <div className="space-y-3">
            {message && (
                <div
                    className={`px-4 py-3 rounded-xl text-sm flex items-center justify-between border ${
                        message.type === "success" ? "bg-emerald-50 text-emerald-800 border-emerald-200" : "bg-rose-50 text-rose-800 border-rose-200"
                    }`}>
                    <div className="flex items-center gap-2">
                        {message.type === "success" ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : (
                            <AlertCircle className="w-4 h-4 text-rose-600" />
                        )}
                        <span>{message.text}</span>
                    </div>
                    <button onClick={() => setMessage(null)} className="text-xs font-semibold text-gray-500 hover:text-gray-800 cursor-pointer">
                        Tutup
                    </button>
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {!isCheckedIn ? (
                    <button
                        onClick={handleCheckIn}
                        disabled={loading}
                        className="w-full py-4 px-6 rounded-xl font-bold text-white bg-[#00a84e] hover:bg-[#009244] active:scale-[0.99] transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer text-base tracking-wide">
                        <LogIn size={20} />
                        {loading ? "Processing..." : "Check In"}
                    </button>
                ) : (
                    <div className="w-full py-4 px-6 rounded-xl font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 flex items-center justify-center gap-2 text-base">
                        <CheckCircle2 size={20} className="text-emerald-600" />
                        Checked In at {formatTime(todayAttendance?.checkInTime)}
                    </div>
                )}

                {!isCheckedIn ? (
                    <button
                        disabled
                        className="w-full py-4 px-6 rounded-xl font-bold text-gray-400 bg-gray-200/90 cursor-not-allowed flex items-center justify-center gap-2 text-base select-none">
                        Check In First
                    </button>
                ) : isCheckedOut ? (
                    <div className="w-full py-4 px-6 rounded-xl font-semibold text-gray-600 bg-gray-100 border border-gray-200 flex items-center justify-center gap-2 text-base">
                        <CheckCircle2 size={20} className="text-gray-500" />
                        Checked Out at {formatTime(todayAttendance?.checkOutTime)}
                    </div>
                ) : (
                    <button
                        onClick={handleCheckOut}
                        disabled={loading}
                        className="w-full py-4 px-6 rounded-xl font-bold text-white bg-rose-600 hover:bg-rose-700 active:scale-[0.99] transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer text-base tracking-wide">
                        <LogOut size={20} />
                        {loading ? "Processing..." : "Check Out"}
                    </button>
                )}
            </div>
        </div>
    );
}
