import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./component/ProtectedRoute";

import Navbar from "./component/Navbar";
import Home from "./component/Home";
import Appointment from "./component/Appointment";
import Services from "./component/Services";
import About from "./component/About";
import Contact from "./component/Contact";
import Products from "./pages/Products";

// Auth
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

// Dashboards
import AdminLayout from "./pages/dashboards/admin/AdminLayout";
import AdminDashboard from "./pages/dashboards/admin/AdminDashboard";
import AdminUserManagement from "./pages/dashboards/admin/AdminUserManagement";
import AdminServicesManagement from "./pages/dashboards/admin/AdminServicesManagement";
import AdminProductsManagement from "./pages/dashboards/admin/AdminProductsManagement";
import AdminAppointmentsManagement from "./pages/dashboards/admin/AdminAppointmentsManagement";
import AdminOrdersManagement from "./pages/dashboards/admin/AdminOrdersManagement";
import AdminInventoryManagement from "./pages/dashboards/admin/AdminInventoryManagement";

// Barber Dashboards
import BarberLayout from "./pages/dashboards/barber/BarberLayout";
import BarberDashboard from "./pages/dashboards/barber/BarberDashboard";
import BarberAppointments from "./pages/dashboards/barber/BarberAppointments";
import BarberEarnings from "./pages/dashboards/barber/BarberEarnings";
import BarberSchedule from "./pages/dashboards/barber/BarberSchedule";

// Receptionist Dashboards
import ReceptionistLayout from "./pages/dashboards/receptionist/ReceptionistLayout";
import ReceptionistDashboard from "./pages/dashboards/receptionist/ReceptionistDashboard";
import ReceptionistAppointments from "./pages/dashboards/receptionist/ReceptionistAppointments";
import ReceptionistBarbers from "./pages/dashboards/receptionist/ReceptionistBarbers";
import ReceptionistCustomers from "./pages/dashboards/receptionist/ReceptionistCustomers";

import CustomerDashboard from "./pages/dashboards/customer/CustomerDashboard";

import "./App.css";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/products" element={<Products />} />

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/services" element={<Services />} />
          <Route path="/appointment" element={
            <ProtectedRoute>
              <Appointment />
            </ProtectedRoute>
          } />

          <Route path="/admin" element={
            <ProtectedRoute allowedRoles={["Admin"]}>
              <AdminLayout />
            </ProtectedRoute>
          }>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="users" element={<AdminUserManagement />} />
            <Route path="services" element={<AdminServicesManagement />} />
            <Route path="products" element={<AdminProductsManagement />} />
            <Route path="appointments" element={<AdminAppointmentsManagement />} />
            <Route path="orders" element={<AdminOrdersManagement />} />
            <Route path="inventory" element={<AdminInventoryManagement />} />
          </Route>

          <Route path="/barber" element={
            <ProtectedRoute allowedRoles={["Barber"]}>
              <BarberLayout />
            </ProtectedRoute>
          }>
            <Route index element={<BarberDashboard />} />
            <Route path="dashboard" element={<BarberDashboard />} />
            <Route path="appointments" element={<BarberAppointments />} />
            <Route path="earnings" element={<BarberEarnings />} />
            <Route path="schedule" element={<BarberSchedule />} />
          </Route>

          <Route path="/receptionist" element={
            <ProtectedRoute allowedRoles={["Receptionist"]}>
              <ReceptionistLayout />
            </ProtectedRoute>
          }>
            <Route index element={<ReceptionistDashboard />} />
            <Route path="dashboard" element={<ReceptionistDashboard />} />
            <Route path="appointments" element={<ReceptionistAppointments />} />
            <Route path="barbers" element={<ReceptionistBarbers />} />
            <Route path="customers" element={<ReceptionistCustomers />} />
          </Route>

          <Route path="/customer/dashboard" element={
            <ProtectedRoute allowedRoles={["Customer"]}>
              <CustomerDashboard />
            </ProtectedRoute>
          } />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}