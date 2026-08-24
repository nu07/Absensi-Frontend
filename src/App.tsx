import { Routes, Route, Navigate } from "react-router-dom";
import { AppLayout } from "./components/layout/AppLayout";
import { ProtectedRoute } from "./components/layout/ProtectedRoute";
import { Login } from "./pages/Login";
import { Dashboard } from "./pages/Dashboard";
import { Profile } from "./pages/Profile";
import { UserList } from "./pages/users/UserList";
import { UserForm } from "./pages/users/UserForm";
import { ShiftList } from "./pages/shifts/ShiftList";
import { LocationList } from "./pages/locations/LocationList";
import { SchedulePlanning } from "./pages/schedules/SchedulePlanning";
import { MyAttendance } from "./pages/attendance/MyAttendance";
import { AllAttendance } from "./pages/attendance/AllAttendance";
import { MyLeaves } from "./pages/leave/MyLeaves";
import { LeaveApprovals } from "./pages/leave/LeaveApprovals";
import { DailyReport } from "./pages/reports/DailyReport";
import { MonthlyReport } from "./pages/reports/MonthlyReport";
import { RoleList } from "./pages/roles/RoleList";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      {/* <Route element={<ProtectedRoute />}> */}
        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/users" element={<UserList />} />
          <Route path="/users/new" element={<UserForm />} />
          <Route path="/users/:id/edit" element={<UserForm />} />
          <Route path="/shifts" element={<ShiftList />} />
          <Route path="/locations" element={<LocationList />} />
          <Route path="/roles" element={<RoleList />} />
          <Route path="/schedules" element={<SchedulePlanning />} />
          <Route path="/attendance" element={<AllAttendance />} />
          <Route path="/attendance/my" element={<MyAttendance />} />
          <Route path="/leave" element={<LeaveApprovals />} />
          <Route path="/leave/my" element={<MyLeaves />} />
          <Route path="/reports/daily" element={<DailyReport />} />
          <Route path="/reports/monthly" element={<MonthlyReport />} />
        </Route>
      {/* </Route> */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
