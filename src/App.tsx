import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AdminGate } from './pages/AdminGate';
import { AdminDashboard } from './pages/AdminDashboard';
import { AdminReportDetail } from './pages/AdminReportDetail';
import { Dashboard } from './pages/Dashboard';
import { Landing } from './pages/Landing';
import { NotFound } from './pages/NotFound';
import { PublicMap } from './pages/PublicMap';
import { ReportForm } from './pages/ReportForm';
import { ReportPage } from './pages/ReportPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Landing />} />
        <Route path="report" element={<ReportForm />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="reports/:id" element={<ReportPage />} />
        <Route path="map" element={<PublicMap />} />
        <Route path="admin" element={<AdminGate />}>
          <Route index element={<AdminDashboard />} />
          <Route path="reports/:id" element={<AdminReportDetail />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
