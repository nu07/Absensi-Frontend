import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../../api/client";

export function MonthlyReport() {
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year] = useState(new Date().getFullYear());

  const { data, isLoading } = useQuery({
    queryKey: ["report-monthly", month, year],
    queryFn: () => api.get("/reports/monthly", { params: { month, year } }).then((r) => r.data.data),
  });

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Monthly Report</h1>
        <select value={month} onChange={(e) => setMonth(Number(e.target.value))} className="px-4 py-2 border rounded-lg text-sm">
          {Array.from({ length: 12 }, (_, i) => (
            <option key={i + 1} value={i + 1}>
              {new Date(year, i).toLocaleString("id-ID", { month: "long" })}
            </option>
          ))}
        </select>
      </div>

      {data?.summary && (
        <div className="grid grid-cols-4 gap-4">
          {[["Total", data.summary.totalAttendances], ["Hadir", data.summary.present], ["Terlambat", data.summary.late], ["Absen", data.summary.absent]].map(([label, val]) => (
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
              <th className="px-5 py-3">Total Days</th>
              <th className="px-5 py-3">Present</th>
              <th className="px-5 py-3">Late</th>
              <th className="px-5 py-3">Absent</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {isLoading ? (
              <tr><td colSpan={5} className="px-5 py-8 text-center text-gray-500">Loading...</td></tr>
            ) : (data?.byUser ?? []).map((r: { user: { id: number; name: string }; totalDays: number; present: number; late: number; absent: number }) => (
              <tr key={r.user.id} className="text-sm">
                <td className="px-5 py-3 font-medium">{r.user.name}</td>
                <td className="px-5 py-3 text-gray-600">{r.totalDays}</td>
                <td className="px-5 py-3 text-green-600">{r.present}</td>
                <td className="px-5 py-3 text-yellow-600">{r.late}</td>
                <td className="px-5 py-3 text-red-600">{r.absent}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
