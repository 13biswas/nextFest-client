import Button from "@/components/common/Button.jsx";
import Icon from "@/components/common/Icon.jsx";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { getCurrentUser } from "@/services/authService";
import UserProfileEditForm from "@/features/users/components/UserProfileEditForm";
import ChangePasswordForm from "@/features/users/components/ChangePasswordForm";
import Modal from "@/components/common/Modal";
import Sidebar from "@/components/layout/Sidebar";
import DashboardHomeButton from "@/components/layout/DashboardHomeButton";
import Loader from "@/components/common/Loader.jsx";
import ThemeToggle from "@/components/common/ThemeToggle.jsx";
import "@/styles/shared/Modal.css";
import "@/features/dashboard/styles/Sidebar.css";
import "@/features/dashboard/styles/Dashboard.css";
import "@/features/users/styles/Settings.css";

export default function SettingsPage() {
  const { user, token } = useAuth();
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);

  const profileQuery = useQuery({
    queryKey: ["settings-profile", user?._id],
    queryFn: () => getCurrentUser(token),
    enabled: Boolean(user && token),
  });

  if (profileQuery.isPending) {
    return (
      <div className="dashboard-layout">
        <Sidebar />
        <main className="dashboard settings-page">
          <DashboardHomeButton />
          <Loader
            className="loader--page"
            label="Loading settings..."
          />
        </main>
      </div>
    );
  }

  if (profileQuery.isError) {
    return (
      <div className="dashboard-layout">
        <Sidebar />
        <main className="dashboard settings-page">
          <DashboardHomeButton />
          <div className="settings-page__status" role="alert">
            <p>
              <Icon name="warning" className="settings-icon" />
              Could not load settings: {profileQuery.error.message}
            </p>
            <Button
              className="query-retry-button"
              type="button"
              onClick={() => profileQuery.refetch()}
            >
              <Icon name="refresh" className="settings-icon" />
              Retry
            </Button>
          </div>
        </main>
      </div>
    );
  }

  const settingsUser = profileQuery.data;

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard settings-page">
        <DashboardHomeButton />

        <header className="settings-page__header">
          <h1>
            <Icon name="settings" className="settings-icon" />
            Settings
          </h1>
          <p className="settings-page__intro">
            Manage your profile and account security.
          </p>
        </header>

        <section className="settings-page__actions">
          <article>
            <h2>
              <Icon name="user" className="settings-icon" />
              Edit profile
            </h2>
            <p>Update your name, interests, institution, and profile picture.</p>
            <Button type="button" onClick={() => setIsEditProfileOpen(true)}>
              <Icon name="edit" className="settings-icon" />
              Edit profile
            </Button>
          </article>

          {settingsUser.hasPassword && (
            <article>
              <h2>
                <Icon name="lock" className="settings-icon" />
                Change password
              </h2>
              <p>Update the password used to sign in to your account.</p>
              <Button
                type="button"
                onClick={() => setIsChangePasswordOpen(true)}
              >
                <Icon name="settings" className="settings-icon" />
                Change password
              </Button>
            </article>
          )}

          <article className="settings-page__theme">
            <h2>
              <Icon name="settings" className="settings-icon" />
              Toggle Theme
            </h2>
            <ThemeToggle />
          </article>
        </section>

        <Modal
          isOpen={isEditProfileOpen}
          onClose={() => setIsEditProfileOpen(false)}
          title="Edit profile"
        >
          <UserProfileEditForm
            user={settingsUser}
            onClose={() => setIsEditProfileOpen(false)}
          />
        </Modal>

        <Modal
          isOpen={isChangePasswordOpen}
          onClose={() => setIsChangePasswordOpen(false)}
          title="Change password"
        >
          <ChangePasswordForm
            token={token}
            onClose={() => setIsChangePasswordOpen(false)}
          />
        </Modal>
      </main>
    </div>
  );
}
