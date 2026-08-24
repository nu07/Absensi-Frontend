import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../../api/client";
import { Plus, FileText, Calendar, MessageSquare, X, Save, Tag } from "lucide-react";
import type { LeaveRequest } from "../../types";

export function MyLeaves() {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ leaveType: "PERSONAL", startDate: "", endDate: "", reason: "" });
  // const qc = useQueryClient();

  const { data } = useQuery({
    queryKey: ["leave-my"],
    queryFn: () => api.get("/leave/my").then((r) => r.data.data as LeaveRequest[]),
  });

  // const createMut = useMutation({
  //   mutationFn: () => api.post("/leave", form),
  //   onSuccess: () => { setShowForm(false); setForm({ leaveType: "PERSONAL", startDate: "", endDate: "", reason: "" }); qc.invalidateQueries({ queryKey: ["leave-my"] }); },
  // });

  return (
      <div className="space-y-6">
          <div className="flex justify-between items-center">
              <div>
                  <h1 className="text-2xl font-bold text-gray-900">My Leave Requests</h1>
                  <p className="text-sm text-gray-500">Submit and track your leave requests</p>
              </div>
              <button
                  onClick={() => setShowForm(true)}
                  className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-xs cursor-pointer">
                  <Plus size={18} /> Request Leave
              </button>
          </div>

          {showForm && (
              <div className="bg-white rounded-xl shadow-xs border border-gray-200 overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-100 bg-indigo-50/30 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                              <FileText size={16} className="text-indigo-600" />
                          </div>
                          <h2 className="font-semibold text-gray-900">New Leave Request</h2>
                      </div>
                      <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                          <X size={20} />
                      </button>
                  </div>
                  <form className="p-6 space-y-5">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                          <div>
                              <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-1.5">
                                  <Tag size={14} className="text-gray-400" /> Leave Type
                              </label>
                              <select
                                  value={form.leaveType}
                                  onChange={e => setForm(f => ({ ...f, leaveType: e.target.value as any }))}
                                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none bg-white">
                                  <option value="SICK">Sick Leave</option>
                                  <option value="PERSONAL">Personal Leave</option>
                                  <option value="ANNUAL">Annual Leave</option>
                                  <option value="SPECIAL">Special / Other</option>
                              </select>
                          </div>
                          <div>
                              <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-1.5">
                                  <Calendar size={14} className="text-gray-400" /> Start Date
                              </label>
                              <input
                                  type="date"
                                  required
                                  value={form.startDate}
                                  onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))}
                                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                              />
                          </div>
                          <div>
                              <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-1.5">
                                  <Calendar size={14} className="text-gray-400" /> End Date
                              </label>
                              <input
                                  type="date"
                                  required
                                  value={form.endDate}
                                  onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))}
                                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                              />
                          </div>
                      </div>
                      <div>
                          <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-1.5">
                              <MessageSquare size={14} className="text-gray-400" /> Reason
                          </label>
                          <textarea
                              value={form.reason}
                              required
                              onChange={e => setForm(f => ({ ...f, reason: e.target.value }))}
                              rows={3}
                              placeholder="Explain your leave reason..."
                              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                          />
                      </div>
                      <div className="pt-2 flex justify-end gap-3">
                          <button
                              type="button"
                              onClick={() => setShowForm(false)}
                              className="px-5 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer">
                              Cancel
                          </button>
                          <button
                              type="submit"
                              disabled={!form.startDate || !form.endDate || !form.reason}
                              className="flex items-center gap-2 px-5 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-xs cursor-pointer">
                              <Save size={16} />
                              Submit Request
                          </button>
                      </div>
                  </form>
              </div>
          )}

          <div className="bg-white rounded-xl shadow-xs border border-gray-200 overflow-hidden">
              {data?.length === 0 ? (
                  <div className="text-center py-16">
                      <FileText size={40} className="mx-auto text-gray-300 mb-3" />
                      <p className="text-gray-500 font-medium">No leave requests</p>
                  </div>
              ) : (
                  <div className="overflow-x-auto">
                      <table className="w-full">
                          <thead className="bg-gray-50 text-left text-sm text-gray-500">
                              <tr>
                                  <th className="px-5 py-3 font-semibold">Type</th>
                                  <th className="px-5 py-3 font-semibold">Period</th>
                                  <th className="px-5 py-3 font-semibold">Reason</th>
                                  <th className="px-5 py-3 font-semibold">Status</th>
                              </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                              {data?.map(l => (
                                  <tr key={l.id} className="text-sm hover:bg-gray-50/60 transition-colors">
                                      <td className="px-5 py-3">
                                          <span className="inline-flex items-center gap-1.5 px-2 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium">
                                              {l?.leaveType}
                                          </span>
                                      </td>
                                      <td className="px-5 py-3 text-gray-600">
                                          {l.startDate} → {l.endDate}
                                      </td>
                                      <td className="px-5 py-3 text-gray-600 max-w-xs truncate">{l.reason}</td>
                                      <td className="px-5 py-3">
                                          <span
                                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                  l.status === "APPROVED"
                                                      ? "bg-green-100 text-green-700"
                                                      : l.status === "REJECTED"
                                                        ? "bg-red-100 text-red-700"
                                                        : "bg-yellow-100 text-yellow-700"
                                              }`}>
                                              {l.status}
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
