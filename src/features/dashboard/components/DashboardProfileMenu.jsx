import Button from "@/components/common/Button.jsx";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import {
  getCloudinaryImageSrcSet,
  getCloudinaryImageUrl,
} from "@/shared/utils/cloudinaryImage.js";
import toast from "react-hot-toast";
import DashboardIcon from "@/features/dashboard/components/DashboardIcon.jsx";

export default function DashboardProfileMenu({ user }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();
  const { handleLogout } = useAuth();

  useEffect(() => {
    if (!isOpen) return undefined;

    function handlePointerDown(event) {
      if (!menuRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  function openSettings() {
    setIsOpen(false);
    navigate("/settings");
  }

  async function logout() {
    setIsOpen(false);
    try {
      await handleLogout();
    } catch {
      toast.error("Logged out locally, but the server could not revoke the session.");
    } finally {
      navigate("/login");
    }
  }

  return (
    <div className="dashboard-profile-menu" ref={menuRef}>
      <Button
        className="dashboard-profile-menu__trigger"
        type="button"
        aria-label="Open profile menu"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        {user.profileImage ? (
          <img
            src={getCloudinaryImageUrl(user.profileImage, {
              width: 96,
              height: 96,
              crop: "fill",
            })}
            srcSet={getCloudinaryImageSrcSet(
              user.profileImage,
              [48, 96, 144],
              { height: 96, crop: "fill" },
            )}
            sizes="48px"
            alt=""
            decoding="async"
          />
        ) : (
          <span aria-hidden="true">
            {user.name?.charAt(0).toUpperCase() || "?"}
          </span>
        )}
      </Button>

      {isOpen && (
        <div className="dashboard-profile-menu__dropdown" role="menu">
          <Button type="button" role="menuitem" onClick={openSettings}>
            <DashboardIcon name="settings" className="dashboard-icon" />
            Settings
          </Button>
          <Button type="button" role="menuitem" onClick={logout}>
            <DashboardIcon name="logOut" className="dashboard-icon" />
            Logout
          </Button>
        </div>
      )}
    </div>
  );
}
