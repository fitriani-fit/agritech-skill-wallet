import { Routes, Route, Navigate } from "react-router-dom";
import { Container } from "react-bootstrap";
import AppNavbar from "./components/AppNavbar";
import ProtectedRoute from "./components/ProtectedRoute";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";

import Home from "./pages/farmer/Home";
import Farms from "./pages/farmer/Farms";
import Crops from "./pages/farmer/Crops";
import CropInfo from "./pages/farmer/CropInfo";
import Weather from "./pages/farmer/Weather";
import Shop from "./pages/farmer/Shop";
import MyOrders from "./pages/farmer/MyOrders";
import Ledger from "./pages/farmer/Ledger";
import Debts from "./pages/farmer/Debts";
import Calculator from "./pages/farmer/Calculator";

import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminOrders from "./pages/admin/AdminOrders";

export default function App() {
  return (
    <>
      <AppNavbar />
      <Container className="py-4">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route element={<ProtectedRoute role="farmer" />}>
            <Route path="/home" element={<Home />} />
            <Route path="/farms" element={<Farms />} />
            <Route path="/crops" element={<Crops />} />
            <Route path="/crop-info" element={<CropInfo />} />
            <Route path="/weather" element={<Weather />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/orders" element={<MyOrders />} />
            <Route path="/ledger" element={<Ledger />} />
            <Route path="/debts" element={<Debts />} />
            <Route path="/calculator" element={<Calculator />} />
          </Route>

          <Route element={<ProtectedRoute role="admin" />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/products" element={<AdminProducts />} />
            <Route path="/admin/orders" element={<AdminOrders />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Container>
      <footer className="text-center text-muted small py-4">
        AgriTech &middot; Empowering farmers through digital technology
      </footer>
    </>
  );
}
