import { useQuery } from "@tanstack/react-query";
import { api } from "../../api/client";
import { ClipboardCheck } from "lucide-react";
import type { Attendance } from "../../types";

export function MyAttendance() {
    const { data } = useQuery({
        queryKey: ["attendance-my"],
        queryFn: () => api.get("/attendance/my").then(r => r.data.data as Attendance[]),
    });

    // const user = useAuthStore(s => s.user);
    // const attendances = useAttendanceStore(s => s.attendances);
    // const shifts = useAttendanceStore(s => s.shifts);

    // const data = attendances.filter(a => a.userId === user?.id);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">My Attendance</h1>
                <p className="text-sm text-gray-500">Your attendance history</p>
            </div>

            <div className="bg-white rounded-xl shadow-xs border border-gray-200 overflow-hidden">
                {data?.length === 0 ? (
                    <div className="text-center py-16">
                        <ClipboardCheck size={40} className="mx-auto text-gray-300 mb-3" />
                        <p className="text-gray-500 font-medium">No attendance records</p>
                        <p className="text-sm text-gray-400 mt-1">Check in to start recording attendance</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 text-left text-sm text-gray-500">
                                <tr>
                                    <th className="px-5 py-3 font-semibold">Date</th>
                                    <th className="px-5 py-3 font-semibold">Check In</th>
                                    <th className="px-5 py-3 font-semibold">Check Out</th>
                                    <th className="px-5 py-3 font-semibold">Shift / Location</th>
                                    <th className="px-5 py-3 font-semibold">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {data?.map(a => (
                                    <tr key={a.id} className="text-sm hover:bg-gray-50/60 transition-colors">
                                        <td className="px-5 py-3 text-gray-900 font-medium">
                                            {a?.checkInLat
                                                ? new Date(a?.checkInLat).toLocaleDateString("id-ID", {
                                                      weekday: "long",
                                                      day: "numeric",
                                                      month: "long",
                                                  })
                                                : "-"}
                                        </td>
                                        <td className="px-5 py-3">
                                            {a.checkInTime ? (
                                                new Date(a.checkInTime).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
                                            ) : (
                                                <span className="text-gray-400">-</span>
                                            )}
                                        </td>
                                        <td className="px-5 py-3">
                                            {a.checkOutTime ? (
                                                new Date(a.checkOutTime).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
                                            ) : (
                                                <span className="text-gray-400">-</span>
                                            )}
                                        </td>
                                        {/* a?.locationName || */}
                                        <td className="px-5 py-3 text-gray-600">{"KelBuk HQ"}</td>
                                        <td className="px-5 py-3">
                                            <span
                                                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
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
            </div>
        </div>
    );
}
