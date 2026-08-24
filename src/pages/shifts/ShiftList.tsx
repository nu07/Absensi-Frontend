import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../../api/client";
import { Plus, Pencil, Trash2, Clock, Gauge, Save, X } from "lucide-react";
import { useAuthStore } from "../../stores/auth";
import type { Shift } from "../../types";

export function ShiftList() {
    const [showForm, setShowForm] = useState(false);
    const [editShift, setEditShift] = useState<Shift | null>(null);
    const [form, setForm] = useState({ name: "", startTime: "08:00", endTime: "17:00", toleranceMinutes: 15, defaultRoleId: "" });
    const user = useAuthStore(s => s.user);
    const isAdmin = user && user.roleLevel <= 1;
    // const qc = useQueryClient();

    const { data } = useQuery({
        queryKey: ["shifts"],
        queryFn: () => api.get("/shifts").then(r => r.data.data as Shift[]),
    });

    // const { data: roles } = useQuery({
    //     queryKey: ["roles"],
    //     queryFn: () => api.get("/roles").then(r => r.data.data as Role[]),
    // });

    // const createMut = useMutation({
    //     mutationFn: (body: typeof form) => api.post("/shifts", { ...body, defaultRoleId: body.defaultRoleId ? Number(body.defaultRoleId) : null }),
    //     onSuccess: () => {
    //         setShowForm(false);
    //         resetForm();
    //         qc.invalidateQueries({ queryKey: ["shifts"] });
    //     },
    // });
    // const updateMut = useMutation({
    //     mutationFn: (body: typeof form) =>
    //         api.put(`/shifts/${editShift?.id}`, { ...body, defaultRoleId: body.defaultRoleId ? Number(body.defaultRoleId) : null }),
    //     onSuccess: () => {
    //         setShowForm(false);
    //         setEditShift(null);
    //         resetForm();
    //         qc.invalidateQueries({ queryKey: ["shifts"] });
    //     },
    // });

    // const deleteMut = useMutation({
    //     mutationFn: (id: number) => api.delete(`/shifts/${id}`),
    //     onSuccess: () => qc.invalidateQueries({ queryKey: ["shifts"] }),
    // });

    const resetForm = () => setForm({ name: "", startTime: "08:00", endTime: "17:00", toleranceMinutes: 15, defaultRoleId: "" });

    const openEdit = (s: Shift) => {
        setEditShift(s);
        setForm({
            name: s.name,
            startTime: s.startTime,
            endTime: s.endTime,
            toleranceMinutes: s.toleranceMinutes,
            defaultRoleId: s.defaultRoleId ? String(s.defaultRoleId) : "",
        });
        setShowForm(true);
    };

    // const busy = createMut.isPending || updateMut.isPending;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Shifts</h1>
                    <p className="text-sm text-gray-500">Manage work shift schedules and late tolerance</p>
                </div>
                {isAdmin && (
                    <button
                        onClick={() => {
                            setEditShift(null);
                            resetForm();
                            setShowForm(true);
                        }}
                        className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-xs cursor-pointer">
                        <Plus size={18} /> Add Shift
                    </button>
                )}
            </div>

            {showForm && (
                <div className="bg-white rounded-xl shadow-xs border border-gray-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 bg-indigo-50/30 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                                <Clock size={16} className="text-indigo-600" />
                            </div>
                            <h2 className="font-semibold text-gray-900">{editShift ? "Edit Shift" : "Create New Shift"}</h2>
                        </div>
                        <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                            <X size={20} />
                        </button>
                    </div>
                    <div className="p-6 space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Shift Name</label>
                                <input
                                    value={form.name}
                                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                                    placeholder="Morning Shift"
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Start Time</label>
                                <input
                                    type="time"
                                    value={form.startTime}
                                    onChange={e => setForm(f => ({ ...f, startTime: e.target.value }))}
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">End Time</label>
                                <input
                                    type="time"
                                    value={form.endTime}
                                    onChange={e => setForm(f => ({ ...f, endTime: e.target.value }))}
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                                />
                            </div>
                        </div>
                        <div className="max-w-xs">
                            <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-1.5">
                                <Gauge size={15} className="text-gray-400" />
                                Late Tolerance (minutes)
                            </label>
                            <input
                                type="number"
                                value={form.toleranceMinutes}
                                onChange={e => setForm(f => ({ ...f, toleranceMinutes: Number(e.target.value) }))}
                                min={0}
                                max={120}
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                            />
                            <p className="text-xs text-gray-400 mt-1">Employees are marked LATE if they arrive after start time + this tolerance</p>
                        </div>
                    </div>
                    <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3 rounded-b-xl">
                        <button
                            onClick={() => setShowForm(false)}
                            className="px-5 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer">
                            Cancel
                        </button>
                        <button
                            // onClick={handleSave}
                            disabled={!form.name}
                            className="flex items-center gap-2 px-5 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-xs cursor-pointer">
                            <Save size={16} />
                            {editShift ? "Save Changes" : "Create Shift"}
                        </button>
                    </div>
                </div>
            )}

            <div className="bg-white rounded-xl shadow-xs border border-gray-200 overflow-hidden">
                {data?.length === 0 ? (
                    <div className="text-center py-16">
                        <Clock size={40} className="mx-auto text-gray-300 mb-3" />
                        <p className="text-gray-500 font-medium">No shifts defined</p>
                        <p className="text-sm text-gray-400 mt-1">Create your first shift to start scheduling</p>
                    </div>
                ) : (
                    <table className="w-full">
                        <thead className="bg-gray-50 text-left text-sm text-gray-500">
                            <tr>
                                <th className="px-5 py-3 font-semibold">Name</th>
                                <th className="px-5 py-3 font-semibold">Start</th>
                                <th className="px-5 py-3 font-semibold">End</th>
                                <th className="px-5 py-3 font-semibold">Tolerance</th>
                                {isAdmin && <th className="px-5 py-3 w-24 font-semibold">Actions</th>}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {data?.map(s => (
                                <tr key={s.id} className="text-sm hover:bg-gray-50/60 transition-colors">
                                    <td className="px-5 py-3 font-medium text-gray-900">{s.name}</td>
                                    <td className="px-5 py-3">
                                        <span className="inline-flex items-center gap-1.5 px-2 py-1 bg-green-50 text-green-700 rounded-full text-xs font-medium">
                                            <Clock size={12} />
                                            {s.startTime}
                                        </span>
                                    </td>
                                    <td className="px-5 py-3">
                                        <span className="inline-flex items-center gap-1.5 px-2 py-1 bg-red-50 text-red-700 rounded-full text-xs font-medium">
                                            <Clock size={12} />
                                            {s.endTime}
                                        </span>
                                    </td>
                                    {/* <td className="px-5 py-3 text-gray-600">{s?.lateToleranceMinutes} min</td> */}
                                    {isAdmin && (
                                        <td className="px-5 py-3">
                                            <div className="flex gap-1">
                                                <button
                                                    onClick={() => openEdit(s)}
                                                    className="p-1.5 rounded-lg hover:bg-indigo-50 text-indigo-600 transition-colors cursor-pointer"
                                                    title="Edit">
                                                    <Pencil size={16} />
                                                </button>
                                                <button
                                                    // onClick={() => {
                                                    //     if (confirm("Delete this shift?")) deleteMut(s.id);
                                                    // }}
                                                    className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition-colors cursor-pointer"
                                                    title="Delete">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
