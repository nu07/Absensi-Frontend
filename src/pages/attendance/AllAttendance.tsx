import { useQuery } from "@tanstack/react-query";
import { api } from "../../api/client";
import { Loader2, ClipboardCheck } from "lucide-react";
import type { Attendance } from "../../types";

export function AllAttendance() {
  const { data, isLoading } = useQuery({
    queryKey: ["attendance-all"],
    queryFn: () => api.get("/attendance").then((r) => r.data),
  });

  const attendances: Attendance[] = data?.data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">All Attendance</h1>
        <p className="text-sm text-gray-500">View all employee attendance records</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-16"><Loader2 className="animate-spin text-indigo-500" size={32} /></div>
        ) : attendances.length === 0 ? (
          <div className="text-center py-16">
            <ClipboardCheck size={40} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-500 font-medium">No attendance records</p>
            <p className="text-sm text-gray-400 mt-1">Records will appear when employees check in</p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 text-left text-sm text-gray-500">
              <tr>
                <th className="px-5 py-3">Employee</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Check In</th>
                <th className="px-5 py-3">Check Out</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {attendances.map((a) => (
                <tr key={a.id} className="text-sm hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3 font-medium text-gray-900">{a.user?.name}</td>
                  <td className="px-5 py-3 text-gray-600">{a.checkInTime ? new Date(a.checkInTime).toLocaleDateString("id-ID", { day: "numeric", month: "short" }) : "-"}</td>
                  <td className="px-5 py-3">{a.checkInTime ? new Date(a.checkInTime).toLocaleTimeString("id-ID") : <span className="text-gray-400">-</span>}</td>
                  <td className="px-5 py-3">{a.checkOutTime ? new Date(a.checkOutTime).toLocaleTimeString("id-ID") : <span className="text-gray-400">-</span>}</td>
                  <td className="px-5 py-3">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                      a.status === "PRESENT" ? "bg-green-100 text-green-700" :
                      a.status === "LATE" ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-700"
                    }`}>{a.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
