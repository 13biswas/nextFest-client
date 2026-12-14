import Button from "@/components/common/Button.jsx";
import { useState } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import {
  getCloudinaryImageSrcSet,
  getCloudinaryImageUrl,
} from "@/shared/utils/cloudinaryImage.js";
import Loader from "@/components/common/Loader.jsx";
import { requestEmailVerification } from "@/services/authService";
import Sidebar from "@/components/layout/Sidebar";
import Modal from "@/components/common/Modal";
import EventForm from "@/features/events/components/EventForm";
import GroupForm from "@/features/groups/components/GroupForm";
import RecentEventsCarousel from "@/features/dashboard/components/RecentEventsCarousel";
import UpcomingEvents from "@/features/dashboard/components/UpcomingEvents";
import RecommendedEvents from "@/features/dashboard/components/RecommendedEvents";
import JoinRequestPreviews from "@/features/dashboard/components/JoinRequestPreviews";
import DashboardCreateMenu from "@/features/dashboard/components/DashboardCreateMenu";
import DashboardProfileMenu from "@/features/dashboard/components/DashboardProfileMenu";
import DashboardIcon from "@/features/dashboard/components/DashboardIcon.jsx";
import "@/features/dashboard/styles/Dashboard.css";
import "@/features/dashboard/styles/Sidebar.css";
import "@/features/events/styles/EventForm.css";
import "@/styles/shared/Modal.css";
import "@/features/dashboard/styles/RecentEventsCarousel.css";
import "@/features/dashboard/styles/UpcomingEvents.css";
import "@/features/dashboard/styles/JoinRequestPreviews.css";

export default function DashboardPage() {
  const { user, loading, token } = useAuth();
  const [searchParams] = useSearchParams();
  const [isCreateEventOpen, setIsCreateEventOpen] = useState(false);
  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);
  const [sendingVerification, setSendingVerification] = useState(false);
  const [verificationMessage, setVerificationMessage] = useState("");
  const [verificationError, setVerificationError] = useState("");

  if (loading) {
    return <Loader className="loader--page" label="Loading profile..." />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const handleSendVerification = async () => {
    setSendingVerification(true);
    setVerificationMessage("");
    setVerificationError("");

    try {
      const result = await requestEmailVerification(token);
      setVerificationMessage(result.message);
    } catch (error) {
      setVerificationError(
        error.message || "Could not send the verification email",
      );
    } finally {
      setSendingVerification(false);
    }
  };

  const profileFields = [
    user.name,
    user.email,
    user.major,
    user.yearOfStudy,
    user.campus,
    user.interests,
    user.profileImage,
  ];

  const isFilled = (value) => {
    if (Array.isArray(value)) return value.length > 0;
    if (value === null || value === undefined) return false;
    return String(value).trim().length > 0;
  };

  const completedFields = profileFields.filter(isFilled);
  const profileCompletion = Math.round(
    (completedFields.length / profileFields.length) * 100,
  );

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard">
        <div className="dashboard__topbar">
          <DashboardCreateMenu
            onCreateEvent={() => setIsCreateEventOpen(true)}
            onCreateGroup={() => setIsCreateGroupOpen(true)}
          />

          <DashboardProfileMenu user={user} />
        </div>

        <section aria-live="polite">
          {searchParams.get("verification") === "success" && (
            <p role="status" className="dashboard__notice">
              <DashboardIcon name="check" className="dashboard-icon" />
              Your email has been verified.
            </p>
          )}
          {searchParams.get("verification") === "invalid" && (
            <p
              role="alert"
              className="dashboard__notice dashboard__notice--error"
            >
              <DashboardIcon name="mail" className="dashboard-icon" />
              This verification link is invalid or expired. Request a new one.
            </p>
          )}
        </section>

        <section className="dashboard__welcome">
          <div>
            <h1>Welcome,</h1>
            <h1>{user.name || "student"}</h1>
            <p className="dashboard__intro">
              Here is your activity at a glance.
            </p>
          </div>
        </section>

        <section className="dashboard__profile" aria-labelledby="profile-title">
          <div className="dashboard__avatar">
            {user.profileImage ? (
              <img
                src={getCloudinaryImageUrl(user.profileImage, {
                  width: 224,
                  height: 224,
                  crop: "fill",
                })}
                srcSet={getCloudinaryImageSrcSet(
                  user.profileImage,
                  [144, 224, 336],
                  { height: 224, crop: "fill" },
                )}
                sizes="(max-width: 720px) 72px, 112px"
                alt={user.name?.charAt(0).toUpperCase()}
                decoding="async"
              />
            ) : (
              user.name?.charAt(0).toUpperCase() || "X"
            )}
          </div>

          <div className="dashboard__profile-content">
            <div className="dashboard__profile-heading">
              <div>
                <p className="dashboard__eyebrow">Your profile</p>
                <h2 id="profile-title">{user.name || "Unnamed user"}</h2>
                {user.isEmailVerified ? (
                  <p className="dashboard__verified">
                    <DashboardIcon name="check" className="dashboard-icon" />
                    Verified
                  </p>
                ) : (
                  <>
                    <Button
                      type="button"
                      className="dashboard__action-button"
                      onClick={handleSendVerification}
                      disabled={sendingVerification}
                    >
                      {sendingVerification ? (
                        <Loader className="loader--inline" label="Sending..." />
                      ) : (
                        <>
                          <DashboardIcon
                            name="mail"
                            className="dashboard-icon"
                          />
                          Verify Account
                        </>
                      )}
                    </Button>
                    {verificationMessage && <p>{verificationMessage}</p>}
                    {verificationError && (
                      <p className="auth-form__error">{verificationError}</p>
                    )}
                  </>
                )}
              </div>
            </div>

            <dl className="dashboard__details">
              <div>
                <dt>
                  <DashboardIcon name="mail" className="dashboard-icon" />
                  Email
                </dt>
                <dd>{user.email || "Not provided"}</dd>
              </div>
              <div>
                <dt>
                  <DashboardIcon
                    name="graduationCap"
                    className="dashboard-icon"
                  />
                  Major
                </dt>
                <dd>{user.major || "Add your major"}</dd>
              </div>
              <div>
                <dt>
                  <DashboardIcon name="calendar" className="dashboard-icon" />
                  Year of study
                </dt>
                <dd>{user.yearOfStudy || "Add your year"}</dd>
              </div>
              <div>
                <dt>
                  <DashboardIcon name="mapPin" className="dashboard-icon" />
                  Institution
                </dt>
                <dd>{user.campus || "Add your institution"}</dd>
              </div>
              <div>
                <dt>
                  <DashboardIcon name="sparkles" className="dashboard-icon" />
                  Interests
                </dt>
                <dd>
                  {user.interests?.length
                    ? user.interests.join(", ")
                    : "Add your interests"}
                </dd>
              </div>
            </dl>

            <div
              className="dashboard__completion"
              aria-label={`Profile ${profileCompletion}% complete`}
            >
              <div className="dashboard__completion-label">
                <span>
                  <DashboardIcon name="user" className="dashboard-icon" />
                  Profile completion
                </span>
                <strong>{profileCompletion}%</strong>
              </div>
              <div className="dashboard__progress-track">
                <div
                  className="dashboard__progress-value"
                  style={{ width: `${profileCompletion}%` }}
                />
              </div>
            </div>
          </div>
        </section>

        <RecentEventsCarousel userId={user._id} />

        <RecommendedEvents />

        <UpcomingEvents />

        <JoinRequestPreviews />

        <Modal
          isOpen={isCreateEventOpen}
          onClose={() => setIsCreateEventOpen(false)}
          title="Create Event"
        >
          <EventForm
            onClose={() => setIsCreateEventOpen(false)}
            onSuccess={() => setIsCreateEventOpen(false)}
          />
        </Modal>

        <Modal
          isOpen={isCreateGroupOpen}
          onClose={() => setIsCreateGroupOpen(false)}
          title="Create Group"
        >
          <GroupForm
            onClose={() => setIsCreateGroupOpen(false)}
            onSuccess={() => setIsCreateGroupOpen(false)}
          />
        </Modal>
      </main>
    </div>
  );
}
