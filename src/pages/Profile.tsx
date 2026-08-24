import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { api } from "../api/client";
import { useAuthStore } from "../stores/auth";
import { User, Key, Save } from "lucide-react";

export function Profile() {
  const user = useAuthStore((s) => s.user);
  const fetchProfile = useAuthStore((s) => s.fetchProfile);
  const [form, setForm] = useState({ name: user?.name ?? "", phone: user?.phone ?? "" });
  const [passForm, setPassForm] = useState({ currentPassword: "", newPassword: "" });
  const [profileMsg, setProfileMsg] = useState("");
  const [passMsg, setPassMsg] = useState("");

  const profileMut = useMutation({
    mutationFn: () => api.put("/auth/profile", form),
    onSuccess: () => { setProfileMsg("Profile updated"); fetchProfile(); },
    onError: () => setProfileMsg("Failed to update profile"),
  });

  const passMut = useMutation({
    mutationFn: () => api.put("/auth/password", passForm),
    onSuccess: () => { setPassMsg("Password changed successfully"); setPassForm({ currentPassword: "", newPassword: "" }); },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? "Failed";
      setPassMsg(msg);
    },
  });

  const handleProfileSubmit = (e: FormEvent) => { e.preventDefault(); setProfileMsg(""); profileMut.mutate(); };
  const handlePassSubmit = (e: FormEvent) => { e.preventDefault(); setPassMsg(""); passMut.mutate(); };

  return (
      <div className="max-w-lg mx-auto space-y-6">
          <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>

          <div className="bg-white rounded-xl shadow-xs border border-gray-200 p-6 space-y-6">
              <div className="flex items-center gap-4 pb-4 border-b border-gray-100">
                  <div className="w-14 h-14 bg-indigo-100 rounded-full flex items-center justify-center shrink-0">
                      <User size={24} className="text-indigo-600" />
                  </div>
                  <div>
                      <h2 className="text-lg font-semibold text-gray-900">{user?.name}</h2>
                      <p className="text-sm text-gray-500">{user?.email}</p>
                      <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-medium uppercase mt-1 inline-block">
                          {user?.role}
                      </span>
                  </div>
              </div>

              <form onSubmit={handleProfileSubmit} className="space-y-4">
                  <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Personal Info</h3>
                  {profileMsg && (
                      <div
                          className={`text-sm rounded-lg p-3 ${
                              profileMsg.includes("Failed") ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"
                          }`}>
                          {profileMsg}
                      </div>
                  )}
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                      <input
                          type="text"
                          value={form.name}
                          onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                          required
                      />
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                      <input
                          type="text"
                          value={form.phone}
                          onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                      />
                  </div>
                  <button
                      type="submit"
                      // disabled={isPending}
                      className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 shadow-xs cursor-pointer">
                      <Save size={16} />
                      Save Changes
                  </button>
              </form>

              <form onSubmit={handlePassSubmit} className="space-y-4 border-t border-gray-100 pt-5">
                  <div className="flex items-center gap-2">
                      <Key size={15} className="text-gray-400" />
                      <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Change Password</h3>
                  </div>
                  {passMsg && (
                      <div
                          className={`text-sm rounded-lg p-3 ${
                              passMsg.includes("Failed") || passMsg.includes("incorrect") ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"
                          }`}>
                          {passMsg}
                      </div>
                  )}
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
                      <input
                          type="password"
                          value={passForm.currentPassword}
                          onChange={e => setPassForm(f => ({ ...f, currentPassword: e.target.value }))}
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                          required
                      />
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                      <input
                          type="password"
                          value={passForm.newPassword}
                          onChange={e => setPassForm(f => ({ ...f, newPassword: e.target.value }))}
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                          required
                          minLength={6}
                      />
                  </div>
                  <button
                      type="submit"
                      // disabled={isPending}
                      className="flex items-center gap-2 px-5 py-2.5 bg-amber-600 text-white rounded-lg text-sm font-medium hover:bg-amber-700 disabled:opacity-50 shadow-xs cursor-pointer">
                      <Key size={16} />
                      Change Password
                  </button>
              </form>
          </div>
      </div>
  );
}
