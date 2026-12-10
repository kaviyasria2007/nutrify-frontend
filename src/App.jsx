import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./components/AppLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import FoodList from "./pages/FoodList";
import FoodDetails from "./pages/FoodDetails";
import MyTrack from "./pages/MyTrack";
import Profile from "./pages/Profile";
import AdminDashboard from "./pages/AdminDashboard";
import AddFood from "./pages/AddFood";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="/foods" element={<FoodList />} />
        <Route path="/foods/:id" element={<FoodDetails />} />
        <Route path="/my-track" element={<MyTrack />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/admin" element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/add-food" element={<ProtectedRoute adminOnly><AddFood /></ProtectedRoute>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
