
import { BrowserRouter, Routes, Route } from "react-router-dom";

import AppLayout from "./components/layout/AppLayout";
import AppFooter from "./components/AppFooter";
import ProtectedRoute from "./components/auth/ProtectedRoute";

import Overview from "./components/dashboard/Overview";
import HealthAssessment from "./pages/HealthAssessment";
import HealthRecords from "./pages/HealthRecords";
import HeartPrediction from "./pages/HeartPrediction";
import DiabetesPrediction from "./pages/DiabetesPrediction";
import RetinopathyPrediction from "./pages/RetinopathyPrediction";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import AIInsights from "./pages/AIInsights";
import Settings from "./pages/Settings";

import "./App.css";

function Dashboard() {
  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<Overview />} />

        <Route
          path="/health-assessment"
          element={<HealthAssessment />}
        />

        <Route
          path="/records"
          element={<HealthRecords />}
        />

        <Route
          path="/heart-prediction"
          element={<HeartPrediction />}
        />

        <Route
          path="/diabetes-prediction"
          element={<DiabetesPrediction />}
        />

        <Route
          path="/retinopathy"
          element={<RetinopathyPrediction />}
        />

        <Route path="/insights" element={<AIInsights />} />

        <Route path="/settings" element={<Settings />} />

        <Route
          path="*"
          element={
            <div className="overview-page">
              <h2>Page coming soon</h2>
            </div>
          }
        />
      </Routes>

      <AppFooter />
    </AppLayout>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
