import { Routes, Route, Navigate } from "react-router-dom";
import AuthPage from "./pages/AuthPage";
import { ForgotPasswordPage } from "./pages/AccountPages";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./components/layout/DashboardLayout";
import ProfilePage from "./pages/dashboard/ProfilePage";
import GithubPage from "./pages/dashboard/GithubPage";
import LeetCodePage from "./pages/dashboard/LeetCodePage";
import ProjectsPage from "./pages/dashboard/ProjectsPage";
import SkillsPage from "./pages/dashboard/SkillsPage";
import HistoryPage from "./pages/dashboard/HistoryPage";
import SkillGapPage from "./pages/dashboard/SkillGapPage";
import RoadmapPage from "./pages/dashboard/RoadmapPage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/register" element={<AuthPage />} />
      <Route path="/login" element={<AuthPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="profile" replace />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="github" element={<GithubPage />} />
        <Route path="leetcode" element={<LeetCodePage />} />
        <Route path="projects" element={<ProjectsPage />} />
        <Route path="skills" element={<SkillsPage />} />
        <Route path="history" element={<HistoryPage />} />
        <Route path="skill-gap" element={<SkillGapPage />} />
        <Route path="roadmap" element={<RoadmapPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;
