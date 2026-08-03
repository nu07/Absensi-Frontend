import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../api/client";
import { Check, X, FileText, Loader2 } from "lucide-react";
import type { LeaveRequest } from "../../types";

export function LeaveApprovals() {
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["leave-all"],
    queryFn: () => api.get("/leave").then((r) => r.data.data as LeaveRequest[]),
  });

  const approveMut = useMutation({
    mutationFn: (id: number) => api.put(`/leave/${id}/approve`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["leave-all"] }),
  });
  const rejectMut = useMutation({
    mutationFn: (id: number) => api.put(`/leave/${id}/reject`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["leave-all"] }),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Leave Approvals</h1>
        <p className="text-sm text-gray-500">Review and approve/reject leave requests</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-16"><Loader2 className="animate-spin text-indigo-500" size={32} /></div>
        ) : !data || data.length === 0 ? (
          <div className="text-center py-16">
            <FileText size={40} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-500 font-medium">No leave requests</p>
            <p className="text-sm text-gray-400 mt-1">Requests will appear here when submitted</p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 text-left text-sm text-gray-500">
              <tr>
                <th className="px-5 py-3">Employee</th>
                <th className="px-5 py-3">Type</th>
                <th className="px-5 py-3">Period</th>
                <th className="px-5 py-3">Reason</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 w-28">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.map((l) => (
                <tr key={l.id} className="text-sm hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3 font-medium text-gray-900">{l.user?.name}</td>
                  <td className="px-5 py-3">
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium">{l.leaveType}</span>
                  </td>
                  <td className="px-5 py-3 text-gray-600 whitespace-nowrap">{l.startDate} → {l.endDate}</td>
                  <td className="px-5 py-3 text-gray-600 max-w-xs truncate">{l.reason}</td>
                  <td className="px-5 py-3">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                      l.status === "APPROVED" ? "bg-green-100 text-green-700" :
                      l.status === "REJECTED" ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-700"
                    }`}>
                      {l.status === "APPROVED" && <Check size={12} />}
                      {l.status === "REJECTED" && <X size={12} />}
                      {l.status}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    {l.status === "PENDING" && (
                      <div className="flex gap-1">
                        <button
                          onClick={() => approveMut.mutate(l.id)}
                          disabled={approveMut.isPending}
                          className="p-1.5 rounded-lg hover:bg-green-50 text-green-600 hover:text-green-700 transition-colors"
                          title="Approve"
                        >
                          <Check size={18} />
                        </button>
                        <button
                          onClick={() => rejectMut.mutate(l.id)}
                          disabled={rejectMut.isPending}
                          className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 hover:text-red-600 transition-colors"
                          title="Reject"
                        >
                          <X size={18} />
                        </button>
                      </div>
                    )}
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
