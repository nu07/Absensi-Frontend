import { NavLink } from "react-router-dom";
import { useAuthStore } from "../../stores/auth";
import {
  LayoutDashboard, Users, Clock, MapPin, Calendar, ClipboardCheck, FileText, BarChart3, LogOut, UserCog, Shield,
} from "lucide-react";

const menuItems: { to: string; label: string; icon: typeof LayoutDashboard; maxLevel?: number }[] = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/users", label: "Users", icon: Users, maxLevel: 2 },
  { to: "/shifts", label: "Shifts", icon: Clock },
  { to: "/locations", label: "Locations", icon: MapPin, maxLevel: 2 },
  { to: "/roles", label: "Roles", icon: Shield, maxLevel: 0 },
  { to: "/schedules", label: "Schedules", icon: Calendar, maxLevel: 2 },
  { to: "/attendance/my", label: "My Attendance", icon: ClipboardCheck },
  { to: "/attendance", label: "All Attendance", icon: ClipboardCheck, maxLevel: 2 },
  { to: "/leave/my", label: "My Leave", icon: FileText },
  { to: "/leave", label: "Leave Approvals", icon: FileText, maxLevel: 2 },
  { to: "/reports/daily", label: "Daily Report", icon: BarChart3, maxLevel: 2 },
  { to: "/reports/monthly", label: "Monthly Report", icon: BarChart3, maxLevel: 2 },
  { to: "/profile", label: "My Profile", icon: UserCog },
];

export function Sidebar() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const filtered = menuItems.filter(
    (item) => item.maxLevel === undefined || (user && user.roleLevel <= item.maxLevel),
  );

  return (
    <aside className="w-64 bg-indigo-900 text-white min-h-screen flex flex-col">
      <div className="p-5 border-b border-indigo-800">
        <h1 className="text-xl font-bold tracking-tight">KelBuk Attendance</h1>
        <p className="text-indigo-300 text-xs mt-1">{user?.name}</p>
        <span className="inline-block mt-1 text-[10px] bg-indigo-700 px-2 py-0.5 rounded-full uppercase">
          {user?.role}
        </span>
      </div>
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {filtered.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                isActive ? "bg-indigo-700 text-white" : "text-indigo-200 hover:bg-indigo-800 hover:text-white"
              }`
            }
          >
            <item.icon size={18} />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="p-3 border-t border-indigo-800">
        <button
          onClick={logout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-indigo-200 hover:bg-indigo-800 hover:text-white w-full transition-colors"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
}
