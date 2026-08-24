import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";
import { useAuthStore } from "../stores/auth";
import { CheckInOut } from "../components/attendance/CheckInOut";
import { Users, Clock, CalendarCheck, AlertTriangle, FileText, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

export function Dashboard() {
    const user = useAuthStore(s => s.user);
    const isAdmin = !!user && user.roleLevel <= 2;

    const { data: today, isLoading } = useQuery<{
        total: number;
        checkedIn: number;
        present: number;
        late: number;
        absent: number;
        attendances: { id: number; user: { name: string }; checkInTime: string; status: string }[];
    }>({
        queryKey: ["attendance-today"],
        queryFn: () => api.get("/attendance/today").then(r => r.data.data),
        enabled: isAdmin,
    });

    const cards = [
        { label: "Total Karyawan", value: today?.total ?? 0, icon: Users, color: "bg-blue-500" },
        { label: "Hadir", value: today?.checkedIn ?? 0, icon: CalendarCheck, color: "bg-green-500" },
        { label: "Terlambat", value: today?.late ?? 0, icon: Clock, color: "bg-yellow-500" },
        { label: "Tidak Hadir", value: today?.absent ?? 0, icon: AlertTriangle, color: "bg-red-500" },
    ];

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            </div>

            <CheckInOut />

            {user && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white rounded-xl shadow-xs border border-gray-200 p-5 space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Jadwal Shift Anda</span>
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                        </div>
                        <div>
                            <p className="text-lg font-bold text-gray-900">{user?.name}</p>
                            <p className="text-sm text-gray-500">
                                Jam Kerja:{" "}
                                <strong className="text-gray-800">
                                    {/* {user?.startTime} - {user?.endTime} WIB */}
                                </strong>
                            </p>
                            {/* <p className="text-xs text-gray-400 mt-1">Toleransi Keterlambatan: {user?.lateToleranceMinutes} Menit</p> */}
                        </div>
                        <Link
                            to="/shifts"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 pt-2">
                            <span>Lihat Detail Semua Shift</span>
                            <ArrowRight size={12} />
                        </Link>
                    </div>

                    <div className="bg-white rounded-xl shadow-xs border border-gray-200 p-5 space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Sisa Kuota Cuti</span>
                            <FileText size={16} className="text-indigo-500" />
                        </div>
                        <div>
                            <p className="text-3xl font-extrabold text-indigo-600">
                                10 <span className="text-sm font-normal text-gray-500">Hari</span>
                            </p>
                            <p className="text-xs text-gray-500 mt-1">Dari total 12 hari kuota cuti tahunan aktif periode 2026.</p>
                        </div>
                        <Link
                            to="/leave/my"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 pt-2">
                            <span>Ajukan Cuti Baru</span>
                            <ArrowRight size={12} />
                        </Link>
                    </div>

                    <div className="bg-white rounded-xl shadow-xs border border-gray-200 p-5 space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Catatan Kehadiran</span>
                            <CalendarCheck size={16} className="text-emerald-500" />
                        </div>
                        <div>
                            <p className="text-3xl font-extrabold text-emerald-600">
                                {/* {myAttendances?.length} <span className="text-sm font-normal text-gray-500">Hari Tercatat</span> */}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                                Tingkat kedisiplinan dan ketepatan waktu kerja: <strong>100%</strong>
                            </p>
                        </div>
                        <Link
                            to="/attendance/my"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 pt-2">
                            <span>Buka Riwayat Lengkap</span>
                            <ArrowRight size={12} />
                        </Link>
                    </div>
                </div>
            )}

            {isAdmin && (
                <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {cards.map(c => (
                            <div key={c.label} className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
                                <div className="flex items-center gap-3">
                                    <div className={`${c.color} p-2.5 rounded-lg`}>
                                        <c.icon size={20} className="text-white" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">{c.label}</p>
                                        <p className="text-2xl font-bold text-gray-900">{isLoading ? "-" : c.value}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {today?.attendances && today.attendances.length > 0 && (
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                            <div className="p-5 border-b border-gray-200">
                                <h2 className="font-semibold text-gray-900">Absensi Hari Ini</h2>
                            </div>
                            <table className="w-full">
                                <thead className="bg-gray-50 text-left text-sm text-gray-500">
                                    <tr>
                                        <th className="px-5 py-3">Nama</th>
                                        <th className="px-5 py-3">Check In</th>
                                        <th className="px-5 py-3">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {today.attendances.map((a: { id: number; user: { name: string }; checkInTime: string; status: string }) => (
                                        <tr key={a.id} className="text-sm">
                                            <td className="px-5 py-3 font-medium text-gray-900">{a.user.name}</td>
                                            <td className="px-5 py-3 text-gray-600">
                                                {a.checkInTime ? new Date(a.checkInTime).toLocaleTimeString("id-ID") : "-"}
                                            </td>
                                            <td className="px-5 py-3">
                                                <span
                                                    className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                                                        a.status === "PRESENT"
                                                            ? "bg-green-100 text-green-700"
                                                            : a.status === "LATE"
                                                              ? "bg-yellow-100 text-yellow-700"
                                                              : "bg-red-100 text-red-700"
                                                    }`}>
                                                    {a.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
