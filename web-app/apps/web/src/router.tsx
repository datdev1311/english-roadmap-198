import { createBrowserRouter, Navigate } from "react-router-dom";
import { MainLayout } from "./components/layout/MainLayout";
import { HomePage } from "./pages/HomePage";
import { LevelDetailPage } from "./pages/LevelDetailPage";
import { LessonStudyPage } from "./pages/LessonStudyPage";
import { PlacementTestPage } from "./pages/PlacementTestPage";
import { AdminDashboardPage } from "./pages/AdminDashboardPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "level/:slug", element: <LevelDetailPage /> },
      { path: "lesson/:leadCode", element: <LessonStudyPage /> },
      { path: "test", element: <PlacementTestPage /> },
      { path: "admin", element: <AdminDashboardPage /> },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);

