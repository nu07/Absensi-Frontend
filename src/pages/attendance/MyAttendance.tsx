import { useQuery } from "@tanstack/react-query";
import { api } from "../../api/client";
import { Loader2, ClipboardCheck } from "lucide-react";
import type { Attendance } from "../../types";

export function MyAttendance() {
  const { data, isLoading } = useQuery({
    queryKey: ["attendance-my"],
    queryFn: () => api.get("/attendance/my").then((r) => r.data.data as Attendance[]),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Attendance</h1>
        <p className="text-sm text-gray-500">Your attendance history</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-16"><Loader2 className="animate-spin text-indigo-500" size={32} /></div>
        ) : !data || data.length === 0 ? (
          <div className="text-center py-16">
            <ClipboardCheck size={40} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-500 font-medium">No attendance records</p>
            <p className="text-sm text-gray-400 mt-1">Check in to start recording attendance</p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 text-left text-sm text-gray-500">
              <tr>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Check In</th>
                <th className="px-5 py-3">Check Out</th>
                <th className="px-5 py-3">Shift</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.map((a) => (
                <tr key={a.id} className="text-sm hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3 text-gray-900 font-medium">
                    {a.checkInTime ? new Date(a.checkInTime).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" }) : "-"}
                  </td>
                  <td className="px-5 py-3">{a.checkInTime ? new Date(a.checkInTime).toLocaleTimeString("id-ID") : <span className="text-gray-400">-</span>}</td>
                  <td className="px-5 py-3">{a.checkOutTime ? new Date(a.checkOutTime).toLocaleTimeString("id-ID") : <span className="text-gray-400">-</span>}</td>
                  <td className="px-5 py-3 text-gray-600">{a.schedule?.shift?.name ?? "-"}</td>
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
