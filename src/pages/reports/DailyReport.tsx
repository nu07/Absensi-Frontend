import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../../api/client";
import type { Attendance } from "../../types";

export function DailyReport() {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  const { data, isLoading } = useQuery({
    queryKey: ["report-daily", date],
    queryFn: () => api.get("/reports/daily", { params: { date } }).then((r) => r.data.data),
  });

  const summary = data?.summary;
  const details: Attendance[] = data?.details ?? [];

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Daily Report</h1>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="px-4 py-2 border rounded-lg text-sm" />
      </div>

      {summary && (
        <div className="grid grid-cols-4 gap-4">
          {[["Total", summary.totalUsers], ["Hadir", summary.present], ["Terlambat", summary.late], ["Absen", summary.absent]].map(([label, val]) => (
            <div key={label} className="bg-white rounded-xl shadow-sm border p-4 text-center">
              <div className="text-sm text-gray-500">{label}</div>
              <div className="text-2xl font-bold text-gray-900">{val as number}</div>
            </div>
          ))}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 text-left text-sm text-gray-500">
            <tr>
              <th className="px-5 py-3">User</th>
              <th className="px-5 py-3">Check In</th>
              <th className="px-5 py-3">Check Out</th>
              <th className="px-5 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {isLoading ? (
              <tr><td colSpan={4} className="px-5 py-8 text-center text-gray-500">Loading...</td></tr>
            ) : details.map((a) => (
              <tr key={a.id} className="text-sm">
                <td className="px-5 py-3 font-medium">{a.user?.name}</td>
                <td className="px-5 py-3 text-gray-600">{a.checkInTime ? new Date(a.checkInTime).toLocaleTimeString("id-ID") : "-"}</td>
                <td className="px-5 py-3 text-gray-600">{a.checkOutTime ? new Date(a.checkOutTime).toLocaleTimeString("id-ID") : "-"}</td>
                <td className="px-5 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    a.status === "PRESENT" ? "bg-green-100 text-green-700" :
                    a.status === "LATE" ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-700"
                  }`}>{a.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
