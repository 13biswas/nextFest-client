import { useEffect } from "react";
import { Toaster } from "react-hot-toast";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import PublicRoute from "@/routes/PublicRoute.jsx";
import PublicPageLayout from "@/components/layout/PublicPageLayout.jsx";
import ProtectedPageLayout from "@/components/layout/ProtectedPageLayout.jsx";
import AuthPage from "@/features/auth/pages/AuthPage";
import DashboardPage from "@/features/dashboard/pages/Dashboard.jsx";
import EventListPage from "@/features/events/pages/EventListPage";
import EventDetailPage from "@/features/events/pages/EventDetailPage";
import MyEventsPage from "@/features/events/pages/MyEventsPage.jsx";
import BookmarksPage from "@/features/events/pages/BookmarksPage.jsx";
import CalendarPage from "@/features/events/pages/CalendarPage.jsx";
import EventForm from "@/features/events/components/EventForm.jsx";
import PaymentSuccess from "@/features/events/pages/PaymentSuccess.jsx";
import PaymentFailed from "@/features/events/pages/PaymentFailed.jsx";
import GroupListPage from "@/features/groups/pages/GroupListPage.jsx";
import GroupDetailPage from "@/features/groups/pages/GroupDetailPage.jsx";
import MyGroupsPage from "@/features/groups/pages/MyGroupsPage.jsx";
import GroupForm from "@/features/groups/components/GroupForm.jsx";
import ForgotPasswordPage from "@/features/auth/pages/ForgotPasswordPage.jsx";
import ResetPasswordPage from "@/features/auth/pages/ResetPasswordPage.jsx";
import SettingsPage from "@/features/users/pages/SettingsPage.jsx";
import NotFoundPage from "@/features/errors/pages/NotFoundPage.jsx";

const routeTitles = {
  "/login": "Login",
  "/signup": "Sign Up",
  "/forgot-password": "Forgot Password",
  "/reset-password": "Reset Password",
  "/events": " All Events",
  "/my-events": "My Events",
  "/bookmarks": "My Bookmarks",
  "/settings": "My Settings",
  "/calendar": "My Calendar",
  "/events/create": "Create Event",
  "/payment/success": "Payment Success",
  "/payment/failed": "Payment Failed",
  "/groups": "All Groups",
  "/my-groups": "My Groups",
  "/groups/create": "Create Group",
  "/dashboard": "Dashboard",
};

function PageTitle() {
  const { pathname } = useLocation();

  useEffect(() => {
    let pageTitle = routeTitles[pathname];

    if (!pageTitle && /^\/events\/[^/]+$/.test(pathname)) {
      pageTitle = "Event Details";
    } else if (!pageTitle && /^\/groups\/[^/]+$/.test(pathname)) {
      pageTitle = "Group Details";
    }

    if (!pageTitle) {
      pageTitle = "Page Not Found";
    }

    document.title = pageTitle ? `nextFest | ${pageTitle}` : "nextFest";
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <PageTitle />
        <Toaster
          position="bottom-right"
          toastOptions={{
            duration: 5000,
            style: {
              background: "var(--theme-surface-raised)",
              color: "var(--theme-text)",
              border: "1px solid var(--theme-accent-bright)",
              borderRadius: "0px",
            },
            success: {
              iconTheme: {
                primary: "var(--theme-accent)",
                secondary: "var(--theme-bg)",
              },
            },
            error: {
              iconTheme: {
                primary: "#f87171",
                secondary: "var(--theme-bg)",
              },
            },
          }}
        />
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route
            path="/login"
            element={
              <PublicRoute>
                <PublicPageLayout>
                  <AuthPage />
                </PublicPageLayout>
              </PublicRoute>
            }
          />

          <Route
            path="/signup"
            element={
              <PublicRoute>
                <PublicPageLayout>
                  <AuthPage />
                </PublicPageLayout>
              </PublicRoute>
            }
          />
          <Route
            path="/forgot-password"
            element={
              <PublicPageLayout>
                <ForgotPasswordPage />
              </PublicPageLayout>
            }
          />
          <Route
            path="/reset-password"
            element={
              <PublicPageLayout>
                <ResetPasswordPage />
              </PublicPageLayout>
            }
          />

          <Route
            path="/events"
            element={
              <PublicPageLayout>
                <EventListPage />
              </PublicPageLayout>
            }
          />

          <Route path="/events/:eventId" element={<EventDetailPage />} />

          <Route
            path="/my-events"
            element={
              <ProtectedPageLayout>
                <MyEventsPage />
              </ProtectedPageLayout>
            }
          />

          <Route
            path="/bookmarks"
            element={
              <ProtectedPageLayout>
                <BookmarksPage />
              </ProtectedPageLayout>
            }
          />

          <Route
            path="/settings"
            element={
              <ProtectedPageLayout>
                <SettingsPage />
              </ProtectedPageLayout>
            }
          />

          <Route
            path="/calendar"
            element={
              <ProtectedPageLayout>
                <CalendarPage />
              </ProtectedPageLayout>
            }
          />

          <Route
            path="/events/create"
            element={
              <ProtectedPageLayout>
                <EventForm />
              </ProtectedPageLayout>
            }
          />

          <Route
            path="/payment/success"
            element={
              <ProtectedPageLayout>
                <PaymentSuccess />
              </ProtectedPageLayout>
            }
          />
          <Route
            path="/payment/failed"
            element={
              <ProtectedPageLayout>
                <PaymentFailed />
              </ProtectedPageLayout>
            }
          />

          <Route
            path="/groups"
            element={
              <PublicPageLayout>
                <GroupListPage />
              </PublicPageLayout>
            }
          />

          <Route
            path="/groups/:groupId"
            element={
              <ProtectedPageLayout>
                <GroupDetailPage />
              </ProtectedPageLayout>
            }
          />

          <Route
            path="/my-groups"
            element={
              <ProtectedPageLayout>
                <MyGroupsPage />
              </ProtectedPageLayout>
            }
          />

          <Route
            path="/groups/create"
            element={
              <ProtectedPageLayout>
                <GroupForm />
              </ProtectedPageLayout>
            }
          />

          <Route
            path="/dashboard"
            element={
              <ProtectedPageLayout>
                <DashboardPage />
              </ProtectedPageLayout>
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
