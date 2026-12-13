import { Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from '../components/ProtectedRoute.jsx';
import { SiteLayout } from '../layouts/SiteLayout.jsx';
import { AdminPage } from '../pages/AdminPage.jsx';
import { AdminLoginPage } from '../pages/AdminLoginPage.jsx';
import { DashboardPage } from '../pages/DashboardPage.jsx';
import { EventDetailPage } from '../pages/EventDetailPage.jsx';
import { EventsPage } from '../pages/EventsPage.jsx';
import { HomePage } from '../pages/HomePage.jsx';
import { LoginPage } from '../pages/LoginPage.jsx';
import { MyBookingsPage } from '../pages/MyBookingsPage.jsx';
import { RegisterPage } from '../pages/RegisterPage.jsx';

export function AppRoutes() {
  return <Routes><Route element={<SiteLayout />}><Route index element={<HomePage />} /><Route path="events" element={<ProtectedRoute><EventsPage /></ProtectedRoute>} /><Route path="events/:id" element={<ProtectedRoute><EventDetailPage /></ProtectedRoute>} /><Route path="login" element={<LoginPage />} /><Route path="register" element={<RegisterPage />} /><Route path="admin/login" element={<AdminLoginPage />} /><Route path="dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} /><Route path="my-bookings" element={<ProtectedRoute><MyBookingsPage /></ProtectedRoute>} /><Route path="admin" element={<ProtectedRoute adminOnly><Navigate to="/admin/dashboard" replace /></ProtectedRoute>} /><Route path="admin/dashboard" element={<ProtectedRoute adminOnly><AdminPage /></ProtectedRoute>} /><Route path="*" element={<Navigate to="/" replace />} /></Route></Routes>;
}
