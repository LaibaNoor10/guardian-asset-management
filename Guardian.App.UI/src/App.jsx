import { Navigate, Routes, Route } from "react-router";
import { AuthPage } from "./pages/AuthPage";
import { AddAssetsUploadPage } from "./pages/AddAssetsUploadPage";
import { AssetsPage } from "./pages/AssetsPage";
import { AssetTimelinePage } from "./pages/AssetTimelinePage";
import { BillingPage } from "./pages/BillingPage";
import { DashboardPage } from "./pages/DashboardPage";
import { ReportsPage } from "./pages/ReportsPage";
import { getCurrentUser } from "./utils/auth";

function ProtectedRoute({ children }) {
  return getCurrentUser() ? children : <Navigate replace to="/" />;
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<AuthPage />} />
      <Route
        path="/assets"
        element={
          <ProtectedRoute>
            <AssetsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/assets/:assetId/:assetNumber"
        element={
          <ProtectedRoute>
            <AssetTimelinePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/billing"
        element={
          <ProtectedRoute>
            <BillingPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reports"
        element={
          <ProtectedRoute>
            <ReportsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/add-assets"
        element={
          <ProtectedRoute>
            <AddAssetsUploadPage />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;
