import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../api/client";
import { Plus, Pencil, Trash2, Shield, Save, X, Loader2 } from "lucide-react";
import type { Role } from "../../types";

export function RoleList() {
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState({ name: "", level: 3, description: "" });
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["roles"],
    queryFn: () => api.get("/roles").then((r) => r.data.data as Role[]),
  });

  const createMut = useMutation({
    mutationFn: (body: typeof form) => api.post("/roles", body),
    onSuccess: () => { setShowForm(false); resetForm(); qc.invalidateQueries({ queryKey: ["roles"] }); },
  });
  const updateMut = useMutation({
    mutationFn: (body: typeof form) => api.put(`/roles/${editId}`, body),
    onSuccess: () => { setShowForm(false); setEditId(null); resetForm(); qc.invalidateQueries({ queryKey: ["roles"] }); },
  });
  const deleteMut = useMutation({
    mutationFn: (id: number) => api.delete(`/roles/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["roles"] }),
  });

  const resetForm = () => setForm({ name: "", level: 3, description: "" });

  const openEdit = (r: Role) => {
    setEditId(r.id);
    setForm({ name: r.name, level: r.level, description: r.description ?? "" });
    setShowForm(true);
  };

  const busy = createMut.isPending || updateMut.isPending;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Roles</h1>
          <p className="text-sm text-gray-500">Manage access roles — lower level = more permissions</p>
        </div>
        <button onClick={() => { setEditId(null); resetForm(); setShowForm(true); }} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm">
          <Plus size={18} /> Add Role
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <div className="px-6 py-4 border-b bg-indigo-50/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center"><Shield size={16} className="text-indigo-600" /></div>
              <h2 className="font-semibold">{editId ? "Edit Role" : "Create Role"}</h2>
            </div>
            <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
          </div>
          <div className="p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Role Name</label>
                <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Satpam" className="w-full px-4 py-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Level (0=highest)</label>
                <input type="number" value={form.level} onChange={(e) => setForm((f) => ({ ...f, level: Number(e.target.value) }))} min={0} max={99} className="w-full px-4 py-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
                <input value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Optional" className="w-full px-4 py-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
            </div>
            <p className="text-xs text-gray-400">
              Level 0 = Super Admin (full access). Level 3 = Employee (basic). You can create mid-level roles like "Supervisor" at level 2.5.
            </p>
          </div>
          <div className="px-6 py-4 bg-gray-50 border-t flex justify-end gap-3 rounded-b-xl">
            <button onClick={() => setShowForm(false)} className="px-5 py-2 border rounded-lg text-sm">Cancel</button>
            <button onClick={() => editId ? updateMut.mutate(form) : createMut.mutate(form)} disabled={busy || !form.name} className="flex items-center gap-2 px-5 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 shadow-sm">
              {busy ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              {editId ? "Save" : "Create"}
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        {isLoading ? (
          <div className="py-16 flex justify-center"><Loader2 className="animate-spin text-indigo-500" size={32} /></div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-gray-500">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Level</th>
                <th className="px-5 py-3">Access</th>
                <th className="px-5 py-3">Description</th>
                <th className="px-5 py-3 w-20">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {(data ?? []).map((r) => (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3 font-medium text-gray-900">{r.name}</td>
                  <td className="px-5 py-3">{r.level}</td>
                  <td className="px-5 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      r.level === 0 ? "bg-red-100 text-red-700" : r.level <= 2 ? "bg-indigo-100 text-indigo-700" : "bg-gray-100 text-gray-700"
                    }`}>
                      {r.level === 0 ? "Full" : r.level <= 2 ? "Manager" : "Basic"}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-gray-500">{r.description ?? "-"}</td>
                  <td className="px-5 py-3 flex gap-1">
                    <button onClick={() => openEdit(r)} className="p-1.5 hover:bg-indigo-50 rounded-lg text-indigo-600"><Pencil size={15} /></button>
                    <button onClick={() => { if (confirm("Delete?")) deleteMut.mutate(r.id); }} className="p-1.5 hover:bg-red-50 rounded-lg text-red-500"><Trash2 size={15} /></button>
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
