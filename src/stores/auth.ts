import { create } from "zustand";
import { persist } from "zustand/middleware";
import { api } from "../api/client";

interface AuthUser {
  id: number;
  email: string;
  name: string;
  role: string;
  roleId: number;
  roleLevel: number;
  phone?: string | null;
  photoUrl?: string | null;
}

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  fetchProfile: () => Promise<void>;
  updateProfile: (data: { name?: string; phone?: string }) => Promise<void>;
  hasRole: (maxLevel: number) => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      login: async (email, password) => {
        const res = await api.post("/auth/login", { email, password });
        set({
          token: res.data.token,
          user: res.data.user,
          isAuthenticated: true,
        });
      },

      logout: () => set({ user: null, token: null, isAuthenticated: false }),

      fetchProfile: async () => {
        const res = await api.get("/auth/me");
        const d = res.data.data;
        set({
          user: {
            id: d.id,
            email: d.email,
            name: d.name,
            role: d.role?.name ?? "EMPLOYEE",
            roleId: d.role?.id ?? 4,
            roleLevel: d.role?.level ?? 3,
            phone: d.phone,
            photoUrl: d.photoUrl,
          },
        });
      },

      updateProfile: async (data) => {
        await api.put("/auth/profile", data);
        await get().fetchProfile();
      },

      hasRole: (maxLevel) => {
        const user = get().user;
        if (!user) return false;
        return user.roleLevel <= maxLevel;
      },
    }),
    {
      name: "kelbuk-auth",
      partialize: (s) => ({ token: s.token, user: s.user, isAuthenticated: s.isAuthenticated }),
    },
  ),
);
