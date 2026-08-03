import { useState, type FormEvent, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { api } from "../../api/client";
import { Mail, Key, User, Phone, Shield, ArrowLeft, Save, Loader2, Clock } from "lucide-react";
import type { Shift, Role } from "../../types";

function Field({ icon: Icon, label, children, hint }: { icon: typeof Mail; label: string; children: React.ReactNode; hint?: string }) {
  return (
    <div>
      <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-1.5">
        <Icon size={15} className="text-gray-400" />
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
    </div>
  );
}

export function UserForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "", name: "", phone: "", roleId: "4", shiftId: "" });
  const [error, setError] = useState("");
  const [passMsg, setPassMsg] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const { data: user, isLoading } = useQuery({
    queryKey: ["user", id],
    queryFn: () => api.get(`/users/${id}`).then((r) => r.data.data),
    enabled: isEdit,
  });

  const { data: shifts } = useQuery({
    queryKey: ["shifts"],
    queryFn: () => api.get("/shifts").then((r) => r.data.data as Shift[]),
  });

  const { data: roles } = useQuery({
    queryKey: ["roles"],
    queryFn: () => api.get("/roles").then((r) => r.data.data as Role[]),
  });

  useEffect(() => {
    if (user) {
      setForm({ email: user.email, password: "", name: user.name, phone: user.phone ?? "", roleId: String(user.roleId), shiftId: user.shiftId ? String(user.shiftId) : "" });
    }
  }, [user]);

  const mutation = useMutation({
    mutationFn: () => {
      const payload: Record<string, string | number | null> = { name: form.name, phone: form.phone, roleId: Number(form.roleId), shiftId: form.shiftId ? Number(form.shiftId) : null };
      if (!isEdit) { payload.email = form.email; payload.password = form.password; }
      return isEdit ? api.put(`/users/${id}`, payload) : api.post("/users", payload);
    },
    onSuccess: () => navigate("/users"),
    onError: (err: unknown) => setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? "Failed"),
  });

  const resetPassMut = useMutation({
    mutationFn: () => api.patch(`/users/${id}/password`, { password: newPassword }),
    onSuccess: () => { setPassMsg("Password updated successfully"); setNewPassword(""); },
    onError: () => setPassMsg("Failed to update password"),
  });

  const handleSubmit = (e: FormEvent) => { e.preventDefault(); setError(""); mutation.mutate(); };

  if (isEdit && isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-indigo-500" size={32} />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/users" className="text-gray-400 hover:text-gray-600 transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{isEdit ? "Edit User" : "Add New User"}</h1>
          <p className="text-sm text-gray-500">
            {isEdit ? `Editing ${user?.name ?? "..."}` : "Create a new employee account"}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border divide-y">
        {error && (
          <div className="px-6 pt-5">
            <div className="bg-red-50 text-red-600 text-sm rounded-lg p-3 border border-red-200">{error}</div>
          </div>
        )}

        {!isEdit && (
          <div className="p-6 space-y-4">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Account Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <Field icon={Mail} label="Email Address" hint="Used for login">
                <input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="employee@company.com" className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-shadow" required />
              </Field>
              <Field icon={Key} label="Password" hint="Min 6 characters">
                <input type="password" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} placeholder="Minimum 6 characters" className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-shadow" required minLength={6} />
              </Field>
            </div>
          </div>
        )}

        <div className="p-6 space-y-4">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Personal Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Field icon={User} label="Full Name">
              <input type="text" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Employee full name" className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-shadow" required />
            </Field>
            <Field icon={Phone} label="Phone Number" hint="Optional">
              <input type="text" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} placeholder="+62 812 3456 7890" className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-shadow" />
            </Field>
          </div>
        </div>

        {isEdit && (
          <div className="p-6 space-y-4 bg-gray-50/50">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Reset Password</h2>
            {passMsg && (
              <div className={`text-sm rounded-lg p-3 ${passMsg.includes("Failed") ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"}`}>{passMsg}</div>
            )}
            <div className="flex gap-3 items-end">
              <div className="flex-1">
                <Field icon={Key} label="New Password" hint="Min 6 characters">
                  <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Enter new password" className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none" minLength={6} />
                </Field>
              </div>
              <button
                type="button"
                onClick={() => { setPassMsg(""); resetPassMut.mutate(); }}
                disabled={newPassword.length < 6 || resetPassMut.isPending}
                className="px-5 py-2.5 bg-amber-600 text-white rounded-lg text-sm font-medium hover:bg-amber-700 disabled:opacity-50 transition-colors shadow-sm whitespace-nowrap"
              >
                {resetPassMut.isPending ? "Updating..." : "Reset Password"}
              </button>
            </div>
          </div>
        )}

        <div className="p-6 space-y-4">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Role & Permissions</h2>
          <Field icon={Shield} label="Role" hint="Determines access level">
            <select value={form.roleId} onChange={(e) => setForm((f) => ({ ...f, roleId: e.target.value }))} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white">
              {(roles ?? []).map((r) => (
                <option key={r.id} value={r.id}>{r.name} — level {r.level}</option>
              ))}
            </select>
          </Field>
          <Field icon={Clock} label="Default Shift" hint="Shift yang biasanya dijalankan user ini (opsional)">
            <select value={form.shiftId} onChange={(e) => setForm((f) => ({ ...f, shiftId: e.target.value }))} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-shadow bg-white">
              <option value="">No default shift</option>
              {(shifts ?? []).map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({s.startTime}-{s.endTime})</option>
              ))}
            </select>
          </Field>
        </div>

        <div className="p-6 flex items-center justify-between bg-gray-50 rounded-b-xl">
          <button type="button" onClick={() => navigate("/users")} className="px-5 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-100 transition-colors">
            Cancel
          </button>
          <button type="submit" disabled={mutation.isPending} className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-sm">
            {mutation.isPending ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            {mutation.isPending ? "Saving..." : isEdit ? "Save Changes" : "Create User"}
          </button>
        </div>
      </form>
    </div>
  );
}
