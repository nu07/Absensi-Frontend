import { NavLink } from "react-router-dom";
import { useAuthStore } from "../../stores/auth";
import {
    LayoutGrid,
    Clock,
    ClipboardCheck,
    FileText,
    LogOut,
    Users,
    MapPin,
    Shield,
    CalendarDays,
    BarChart3,
    X,
    UserCog,
} from "lucide-react";

type MenuItem = {
    to: string;
    label: string;
    icon: typeof LayoutGrid;
    // maxLevel = role level maksimal yang boleh melihat menu ini
    // 0: Super Admin, 1: HR, 2: Manager, 3: Staff
    maxLevel?: number;
};

interface SidebarProps {
    onCloseMobile?: () => void;
}

const menuItems: { to: string; label: string; icon: typeof LayoutGrid; maxLevel?: number }[] = [
    { to: "/", label: "Dashboard", icon: LayoutGrid },
    { to: "/users", label: "Users", icon: Users, maxLevel: 2 },
    { to: "/shifts", label: "Shifts", icon: Clock },
    { to: "/locations", label: "Locations", icon: MapPin, maxLevel: 2 },
    { to: "/roles", label: "Roles", icon: Shield, maxLevel: 0 },
    { to: "/schedules", label: "Schedules", icon: CalendarDays, maxLevel: 2 },
    { to: "/attendance/my", label: "My Attendance", icon: ClipboardCheck },
    { to: "/attendance", label: "All Attendance", icon: ClipboardCheck, maxLevel: 2 },
    { to: "/leave/my", label: "My Leave", icon: FileText },
    { to: "/leave", label: "Leave Approvals", icon: FileText, maxLevel: 2 },
    { to: "/reports/daily", label: "Daily Report", icon: BarChart3, maxLevel: 2 },
    { to: "/reports/monthly", label: "Monthly Report", icon: BarChart3, maxLevel: 2 },
    { to: "/profile", label: "My Profile", icon: UserCog },
];

const getCategory = (label: string) => {
    if (["Dashboard"].includes(label)) return "Menu Utama";
    if (["My Attendance", "My Leave"].includes(label)) return "Aktivitas & Pengajuan";
    if (["All Attendance", "Leave Approvals", "Schedules", "Shifts"].includes(label)) return "Operasional";
    if (["Daily Report", "Monthly Report"].includes(label)) return "Laporan";
    if (["Users", "Locations", "Roles"].includes(label)) return "Master & Akses";
    if (["My Profile"].includes(label)) return "Akun Pribadi";
    return "Lainnya";
};

export function Sidebar({ onCloseMobile }: SidebarProps) {
    const user = useAuthStore(s => s.user);
    const logout = useAuthStore(s => s.logout);

    // const switchUserById = useAuthStore(s => s.switchUserById);
    // const allUsers = useAuthStore(s => s.allUsers);

    // Role categorization
    const isSuperAdmin = user?.roleLevel === 0;
    const isHR = user?.roleLevel === 1;
    const isManager = user?.roleLevel === 2;
    // const isStaff = user?.roleLevel === 3 || (!isSuperAdmin && !isHR && !isManager);

    // Quick switch presets
    // const superAdminUser = allUsers.find(u => u.roleLevel === 0) || allUsers[0];
    // const hrUser = allUsers.find(u => u.roleLevel === 1) || allUsers[1];
    // const employeeUser = allUsers.find(u => u.roleLevel === 3) || allUsers[3];

    // Role level user, default ke staff (3) jika belum ada
    const userLevel = user?.roleLevel ?? 3;

    // Filter menu sesuai role
    const visibleMenuItems = menuItems.filter(item => {
        // Jika maxLevel tidak di-set, semua role boleh lihat
        if (item.maxLevel === undefined) return true;
        // Jika role user level-nya lebih rendah atau sama dengan maxLevel, tampilkan
        return userLevel <= item.maxLevel;
    });

    const groupedMenu = visibleMenuItems.reduce<Record<string, MenuItem[]>>((acc, item) => {
        const category = getCategory(item.label);
        if (!acc[category]) acc[category] = [];
        acc[category].push(item);
        return acc;
    }, {});

    return (
        <aside className="w-64 bg-[#2e2570] text-white min-h-screen flex flex-col justify-between py-5 px-3.5 select-none shrink-0">
            <div className="space-y-5">
                <div className="px-2.5 flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                            <span>KelBuk Attendance</span>
                        </h1>
                        <div className="w-8 h-1 bg-indigo-400 rounded-full mt-1.5" />
                    </div>
                    {onCloseMobile && (
                        <button
                            onClick={onCloseMobile}
                            className="lg:hidden p-1.5 rounded-lg text-indigo-200 hover:text-white hover:bg-white/10 cursor-pointer">
                            <X size={18} />
                        </button>
                    )}
                </div>

                <div className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2.5">
                    <div className="overflow-hidden min-w-0">
                        <p className="text-xs font-bold text-white truncate">{user?.name}</p>
                        <span
                            className={`inline-block text-[10px] px-1.5 py-0.2 rounded font-semibold truncate ${
                                isSuperAdmin
                                    ? "bg-rose-500/20 text-rose-300"
                                    : isHR
                                      ? "bg-purple-500/20 text-purple-300"
                                      : "bg-emerald-500/20 text-emerald-300"
                            }`}>
                            {user?.role}
                        </span>
                    </div>
                </div>

                <nav className="space-y-4 overflow-y-auto max-h-[calc(100vh-340px)] pr-1 custom-scrollbar">
                    {Object.entries(groupedMenu).map(([category, items]) => (
                        <div key={category}>
                            <p
                                className={`px-3 text-[10px] font-bold uppercase tracking-wider mb-1.5 ${
                                    userLevel === 0 ? "text-rose-300/80" : userLevel === 1 ? "text-purple-300/80" : "text-indigo-300/70"
                                }`}>
                                {category}
                            </p>
                            <div className="space-y-1">
                                {items.map(item => {
                                    const Icon = item.icon;
                                    return (
                                        <NavLink
                                            key={item.to}
                                            to={item.to}
                                            end={item.to === "/"}
                                            onClick={onCloseMobile}
                                            className={({ isActive }) =>
                                                `flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                                                    isActive
                                                        ? "bg-[#4f3cd9] text-white shadow-xs font-semibold"
                                                        : "text-indigo-100/80 hover:text-white hover:bg-white/10"
                                                }`
                                            }>
                                            <Icon size={16} />
                                            <span>{item.label}</span>
                                        </NavLink>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </nav>
            </div>

            <div className="pt-3 border-t border-white/10">
                <button
                    onClick={logout}
                    className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-indigo-200/80 hover:text-white hover:bg-white/10 w-full transition-all cursor-pointer">
                    <LogOut size={16} />
                    <span>Logout</span>
                </button>
            </div>
        </aside>
    );
}
