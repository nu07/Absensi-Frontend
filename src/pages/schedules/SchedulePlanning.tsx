import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../api/client";
import { Plus, Calendar, Clock, Users, X, Save, Loader2 } from "lucide-react";
import type { Schedule, Shift, User } from "../../types";

export function SchedulePlanning() {
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year] = useState(new Date().getFullYear());
  const [showForm, setShowForm] = useState(false);
  const [bulkForm, setBulkForm] = useState({ userId: "", shiftId: "", startDate: "", endDate: "" });
  const qc = useQueryClient();

  const { data: schedules } = useQuery({
    queryKey: ["schedules", month, year],
    queryFn: () => api.get("/schedules", { params: { month, year } }).then((r) => r.data.data as Schedule[]),
  });

  const { data: shifts } = useQuery({
    queryKey: ["shifts"],
    queryFn: () => api.get("/shifts").then((r) => r.data.data as Shift[]),
  });

  const { data: users } = useQuery({
    queryKey: ["users-list"],
    queryFn: () => api.get("/users", { params: { limit: 200 } }).then((r) => r.data.data as User[]),
  });

  const bulkCreate = useMutation({
    mutationFn: () => {
      if (!bulkForm.startDate || !bulkForm.endDate || !bulkForm.userId || !bulkForm.shiftId) return Promise.reject();
      const start = new Date(bulkForm.startDate);
      const end = new Date(bulkForm.endDate);
      const schedules = [];
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        const dateStr = d.toISOString().slice(0, 10);
        if (d.getDay() !== 0 && d.getDay() !== 6) {
          schedules.push({ userId: Number(bulkForm.userId), shiftId: Number(bulkForm.shiftId), date: dateStr });
        }
      }
      return api.post("/schedules/bulk", { schedules });
    },
    onSuccess: () => {
      setShowForm(false);
      setBulkForm({ userId: "", shiftId: "", startDate: "", endDate: "" });
      qc.invalidateQueries({ queryKey: ["schedules"] });
    },
  });

  const daysInMonth = new Date(year, month, 0).getDate();
  const getSchedule = (userId: number, day: number) => {
    const date = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return (schedules ?? []).find((s) => s.userId === userId && s.date === date);
  };
  const users2 = [...new Map((schedules ?? []).map((s) => [s.userId, s.user])).values()];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Schedule Planning</h1>
          <p className="text-sm text-gray-500">Assign shifts to users by date range</p>
        </div>
        <div className="flex gap-3">
          <select value={month} onChange={(e) => setMonth(Number(e.target.value))} className="px-4 py-2 border border-gray-300 rounded-lg text-sm bg-white">
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i + 1} value={i + 1}>{new Date(year, i).toLocaleString("id-ID", { month: "long" })}</option>
            ))}
          </select>
          <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm">
            <Plus size={18} /> Bulk Assign
          </button>
        </div>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <div className="px-6 py-4 border-b bg-indigo-50/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                <Calendar size={16} className="text-indigo-600" />
              </div>
              <h2 className="font-semibold text-gray-900">Bulk Schedule Assignment</h2>
            </div>
            <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-1.5">
                  <Users size={14} className="text-gray-400" /> Employee
                </label>
                <select value={bulkForm.userId} onChange={(e) => setBulkForm((f) => ({ ...f, userId: e.target.value }))} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white">
                  <option value="">Select employee...</option>
                  {(users ?? []).map((u: User) => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </div>
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-1.5">
                  <Clock size={14} className="text-gray-400" /> Shift
                </label>
                <select value={bulkForm.shiftId} onChange={(e) => setBulkForm((f) => ({ ...f, shiftId: e.target.value }))} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white">
                  <option value="">Select shift...</option>
                  {(shifts ?? []).map((s: Shift) => <option key={s.id} value={s.id}>{s.name} ({s.startTime}-{s.endTime})</option>)}
                </select>
              </div>
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-1.5">
                  <Calendar size={14} className="text-gray-400" /> Start Date
                </label>
                <input type="date" value={bulkForm.startDate} onChange={(e) => setBulkForm((f) => ({ ...f, startDate: e.target.value }))} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none" />
              </div>
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-1.5">
                  <Calendar size={14} className="text-gray-400" /> End Date
                </label>
                <input type="date" value={bulkForm.endDate} onChange={(e) => setBulkForm((f) => ({ ...f, endDate: e.target.value }))} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none" />
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-4 flex items-center gap-1">
              Weekends (Saturday & Sunday) are skipped automatically.
            </p>
          </div>
          <div className="px-6 py-4 bg-gray-50 border-t flex justify-end gap-3 rounded-b-xl">
            <button onClick={() => setShowForm(false)} className="px-5 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-100 transition-colors">Cancel</button>
            <button
              onClick={() => bulkCreate.mutate()}
              disabled={!bulkForm.userId || !bulkForm.shiftId || !bulkForm.startDate || !bulkForm.endDate || bulkCreate.isPending}
              className="flex items-center gap-2 px-5 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-sm"
            >
              {bulkCreate.isPending ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              Assign Schedules
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border overflow-auto">
        <div className="min-w-[800px]">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-3 py-2 text-left w-40 sticky left-0 bg-gray-50 z-10">User</th>
                {Array.from({ length: daysInMonth }, (_, i) => (
                  <th key={i} className="px-1 py-2 text-center w-10">{i + 1}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users2.map((user) => (
                <tr key={user.id}>
                  <td className="px-3 py-2 sticky left-0 bg-white z-10">
                    <div className="font-medium">{user.name}</div>
                    <div className="text-xs text-gray-500">{user.role?.name ?? user.role}</div>
                  </td>
                  {Array.from({ length: daysInMonth }, (_, i) => {
                    const s = getSchedule(user.id, i + 1);
                    return (
                      <td key={i} className="px-1 py-2 text-center">
                        {s ? (
                          <span className="text-xs bg-indigo-100 text-indigo-700 px-1 py-0.5 rounded whitespace-nowrap">{s.shift.name}</span>
                        ) : (
                          <span className="text-xs text-gray-300">-</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {(!schedules || schedules.length === 0) && (
          <div className="text-center py-8 text-gray-500 text-sm">No schedules found. Use "Bulk Assign" to create.</div>
        )}
      </div>
    </div>
  );
}
