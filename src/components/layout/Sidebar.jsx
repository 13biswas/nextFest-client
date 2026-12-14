import Button from "@/components/common/Button.jsx";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import DashboardIcon from "@/features/dashboard/components/DashboardIcon.jsx";
import NextFestLogo from "@/components/common/NextFestLogo";
import toast from "react-hot-toast";
import { useState } from "react";

export default function Sidebar() {
  const navigate = useNavigate();
  const { handleLogout } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(
    () => localStorage.getItem("campus-connect-sidebar-collapsed") === "true",
  );

  function toggleSidebar() {
    setIsCollapsed((collapsed) => {
      const nextCollapsed = !collapsed;
      localStorage.setItem(
        "campus-connect-sidebar-collapsed",
        String(nextCollapsed),
      );
      return nextCollapsed;
    });
  }

  async function logout() {
    try {
      await handleLogout();
    } catch {
      toast.error(
        "Logged out locally, but the server could not revoke the session.",
      );
    } finally {
      navigate("/login");
    }
  }

  const actions = [
    {
      label: "See Your Events",
      icon: "ticket",
      onClick: () => navigate("/my-events"),
    },
    {
      label: "See Your Groups",
      icon: "users",
      onClick: () => navigate("/my-groups"),
    },
    {
      label: "Your Bookmarks",
      icon: "bookmark",
      onClick: () => navigate("/bookmarks"),
    },
    {
      label: "Calendar",
      icon: "calendar",
      onClick: () => navigate("/calendar"),
    },
    {
      label: "See All Events",
      icon: "compass",
      onClick: () => navigate("/events"),
    },
    {
      label: "See All Groups",
      icon: "userPlus",
      onClick: () => navigate("/groups"),
    },
  ];

  if (isCollapsed) {
    return (
      <Button
        type="button"
        className="sidebar__restore"
        aria-label="Open sidebar"
        aria-expanded="false"
        onClick={toggleSidebar}
      >
        <DashboardIcon name="chevronRight" className="dashboard-icon" />
      </Button>
    );
  }

  return (
    <aside className="sidebar">
      <Button
        type="button"
        className="sidebar__toggle"
        aria-label="Collapse sidebar"
        aria-expanded="true"
        onClick={toggleSidebar}
      >
        <DashboardIcon name="chevronLeft" className="dashboard-icon" />
      </Button>
      <div className="sidebar__brand">
        <NextFestLogo />
      </div>

      <nav className="sidebar__nav" aria-label="Sidebar navigation">
        {actions.map((action) => (
          <Button
            key={action.label}
            type="button"
            className="sidebar__button"
            onClick={action.onClick}
          >
            <DashboardIcon name={action.icon} className="dashboard-icon" />
            {action.label}
          </Button>
        ))}
      </nav>

      <Button
        type="button"
        className="sidebar__button sidebar__button--logout"
        onClick={logout}
      >
        <DashboardIcon name="logOut" className="dashboard-icon" />
        Logout
      </Button>
    </aside>
  );
}
