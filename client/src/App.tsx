import { Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import { useThemeStore } from './store/theme';
import TenantLayout from './components/TenantLayout';
import PlatformLayout from './components/PlatformLayout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import TenantRegister from './pages/TenantRegister';
import Dashboard from './pages/Dashboard';
import Members from './pages/Members';
import Billing from './pages/Billing';
import ThemeConfig from './pages/ThemeConfig';
import AuditLogs from './pages/AuditLogs';
import PlatformTenants from './pages/PlatformTenants';

function App() {
  const { themeConfig } = useThemeStore();

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: themeConfig.primaryColor,
        },
      }}
    >
      <Routes>
        <Route path="/platform" element={<PlatformLayout />}>
          <Route path="login" element={<Login isPlatform />} />
          <Route
            path="tenants"
            element={
              <ProtectedRoute>
                <PlatformTenants />
              </ProtectedRoute>
            }
          />
        </Route>

        <Route path="/:subdomain" element={<TenantLayout />}>
          <Route path="login" element={<Login />} />
          <Route
            path="dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="members"
            element={
              <ProtectedRoute>
                <Members />
              </ProtectedRoute>
            }
          />
          <Route
            path="billing"
            element={
              <ProtectedRoute>
                <Billing />
              </ProtectedRoute>
            }
          />
          <Route
            path="theme"
            element={
              <ProtectedRoute>
                <ThemeConfig />
              </ProtectedRoute>
            }
          />
          <Route
            path="audit-logs"
            element={
              <ProtectedRoute>
                <AuditLogs />
              </ProtectedRoute>
            }
          />
        </Route>

        <Route path="/" element={<TenantRegister />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ConfigProvider>
  );
}

export default App;
