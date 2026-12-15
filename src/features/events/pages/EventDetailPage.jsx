import toast from "react-hot-toast";
import { useState } from "react";
import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { useEventDetail } from "@/features/events/hooks/useEventDetail";
import { useEventCountdown } from "@/shared/hooks/useEventCountdown";
import { rememberRecentEvent } from "@/features/events/utils/recentEvents";
import {
  getCloudinaryImageSrcSet,
  getCloudinaryImageUrl,
} from "@/shared/utils/cloudinaryImage.js";
import { shareEventLink } from "@/shared/utils/shareEventLink";
import EventCard from "@/features/events/components/EventCard";
import EventDetailOverview from "@/features/events/components/EventDetailOverview.jsx";
import EventRegistrationForm from "@/features/events/components/EventRegistrationForm";
import Modal from "@/components/common/Modal";
import Icon from "@/components/common/Icon.jsx";
import Button from "@/components/common/Button.jsx";
import Loader from "@/components/common/Loader.jsx";
import Footer from "@/components/layout/Footer.jsx";
import "@/features/events/styles/EventDetailPage.css";
import "@/styles/shared/GoToLink.css";

export default function EventDetailPage() {
  const { eventId } = useParams();

  const {
    user,
    isAuthenticated,
    isPrivateGroupEvent,
    event,
    eventQuery,
    relatedQuery,
    reactionQuery,
    privateGroupMembershipQuery,
    registerMutation,
    reactionMutation,
  } = useEventDetail(eventId);

  const recentEventsUserId = user?._id ?? "guest";

  useEffect(() => {
    if (event?._id) {
      rememberRecentEvent(recentEventsUserId, event);
    }
  }, [event, recentEventsUserId]);

  const [showRegistrationForm, setShowRegistrationForm] = useState(false);

  const { eventStarted, days, hours, minutes, seconds } = useEventCountdown(
    event?.date,
  );

  const group = event?.group ?? null;

  async function handleRegistrationSubmit(registrationData) {
    const response = await registerMutation.mutateAsync(registrationData);

    if (response.data?.checkoutUrl) {
      window.location.assign(response.data.checkoutUrl);
      return;
    }

    if (response.data?.emailSent === false) {
      toast.error(
        `${response.message} Close the registration form and refresh this event page to see your registration status.`,
        { duration: 8000 },
      );
      return;
    }

    toast.success(
      response.message ||
        "Registration completed successfully. A confirmation email has been sent",
    );
  }

  if (eventQuery.isPending) {
    return <Loader className="loader--page" label="Loading event..." />;
  }

  if (eventQuery.isError) {
    return (
      <main className="event-detail event-detail--state">
        <p role="alert">{eventQuery.error.message}</p>
        <Button
          className="query-retry-button"
          type="button"
          onClick={() => eventQuery.refetch()}
        >
          <Icon name="refresh" className="event-icon" />
          Retry
        </Button>
      </main>
    );
  }

  if (!event) {
    return (
      <main className="event-detail event-detail--state">
        <p>Event not found.</p>
      </main>
    );
  }

  const creator = event.createdBy;
  const myReaction = reactionQuery.data?.data?.reaction || "none";
  const attendeeCount = event.attendees?.length ?? 0;

  const limitReached =
    event.registrationLimit != null && attendeeCount >= event.registrationLimit;

  const isRegistered =
    user &&
    event.attendees?.some(
      (attendee) =>
        (attendee._id || attendee).toString() === user._id.toString(),
    );

  const handleShare = async () => {
    try {
      await shareEventLink(event);
      toast.success("Event link copied.");
    } catch (error) {
      if (error.name !== "AbortError") {
        toast.error(error.message || "Could not share this event.");
      }
    }
  };

  let registrationAction = null;

  if (isRegistered) {
    registrationAction = (
      <span>
        <Icon name="check" className="event-icon" />
        You are registered
      </span>
    );
  } else if (limitReached) {
    registrationAction = (
      <span>
        <Icon name="users" className="event-icon" />
        Registration full
      </span>
    );
  } else if (!eventStarted && !isAuthenticated) {
    registrationAction = (
      <Link to="/login" className="go-to-link">
        Login to register for this event
      </Link>
    );
  } else if (!eventStarted && isPrivateGroupEvent) {
    if (!isAuthenticated) {
      registrationAction = (
        <p>
          <Icon name="lock" className="event-icon" />
          Join this group to register.
        </p>
      );
    } else if (privateGroupMembershipQuery.isPending) {
      registrationAction = <Loader label="Checking group membership..." />;
    } else if (privateGroupMembershipQuery.isError) {
      registrationAction = (
        <div>
          <p role="alert">
            <Icon name="warning" className="event-icon" />
            Could not verify group membership:{" "}
            {privateGroupMembershipQuery.error.message}
          </p>
          <Button
            className="query-retry-button"
            type="button"
            onClick={() => privateGroupMembershipQuery.refetch()}
          >
            <Icon name="refresh" className="event-icon" />
            Retry
          </Button>
        </div>
      );
    } else if (privateGroupMembershipQuery.data?.data?.isMember) {
      registrationAction = (
        <Button type="button" onClick={() => setShowRegistrationForm(true)}>
          <Icon name="calendarPlus" className="event-icon" />
          Register Now
        </Button>
      );
    } else {
      registrationAction = (
        <p>
          <Icon name="lock" className="event-icon" />
          Join this group to register.
        </p>
      );
    }
  } else if (!eventStarted && isAuthenticated) {
    registrationAction = (
      <Button type="button" onClick={() => setShowRegistrationForm(true)}>
        <Icon name="calendarPlus" className="event-icon" />
        Register Now
      </Button>
    );
  }

  return (
    <main className="event-detail">
      <nav className="event-detail__nav" aria-label="Event sections">
        <Link to="/dashboard">
          <Icon name="monitor" className="event-icon" />
          Dashboard
        </Link>
        <a href="#overview">
          <Icon name="ticket" className="event-icon" />
          Overview
        </a>
        <a href="#group">
          <Icon name="clapperboard" className="event-icon" />
          Group
        </a>
        <a href="#creator">
          <Icon name="user" className="event-icon" />
          Creator
        </a>
        <a href="#documents">
          <Icon name="file" className="event-icon" />
          Documents
        </a>
        <a href="#related">
          <Icon name="compass" className="event-icon" />
          Related events
        </a>
        <a href="#registration">
          <Icon name="calendarPlus" className="event-icon" />
          Registration
        </a>
      </nav>

      <EventDetailOverview
        event={event}
        isAuthenticated={isAuthenticated}
        myReaction={myReaction}
        reactionMutation={reactionMutation}
        onShare={handleShare}
      />

      <section id="group">
        <h2>
          <Icon name="clapperboard" className="event-icon" />
          Organizing group
        </h2>
        {group ? (
          <>
            <div className="event-detail__group-identity">
              {group.backgroundImageUrl && (
                <img
                  className="event-detail__group-cover"
                  src={getCloudinaryImageUrl(group.backgroundImageUrl, {
                    width: 1280,
                    height: 480,
                    crop: "fill",
                  })}
                  srcSet={getCloudinaryImageSrcSet(
                    group.backgroundImageUrl,
                    [480, 800, 1280],
                    { height: 480, crop: "fill" },
                  )}
                  sizes="100vw"
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
              )}
              {group.logoUrl && (
                <img
                  className="event-detail__group-logo"
                  src={getCloudinaryImageUrl(group.logoUrl, {
                    width: 192,
                    height: 192,
                    crop: "fill",
                  })}
                  srcSet={getCloudinaryImageSrcSet(
                    group.logoUrl,
                    [96, 192, 384],
                    { height: 192, crop: "fill" },
                  )}
                  sizes="192px"
                  alt={`${group.name} logo`}
                  loading="lazy"
                  decoding="async"
                />
              )}
            </div>
            <h3>
              <Icon name="clapperboard" className="event-icon" />
              {group.name}
            </h3>
            <p>{group.description}</p>
            {group.isPrivate && (
              <p className="event-detail__notice">
                <Icon name="lock" className="event-icon" />
                This is a private group.
              </p>
            )}
            <Link
              className="event-detail__button go-to-link"
              to={`/groups/${group._id}`}
            >
              <Icon name="clapperboard" className="event-icon" />
              View group
            </Link>
          </>
        ) : (
          <p className="event-detail__empty">
            <Icon name="clapperboard" className="event-icon" />
            This event is not associated with a group.
          </p>
        )}
      </section>

      <section id="creator">
        <h2>
          <Icon name="user" className="event-icon" />
          Event creator
        </h2>
        <div className="event-detail__creator">
          {creator?.profileImage && (
            <img
              src={getCloudinaryImageUrl(creator.profileImage, {
                width: 160,
                height: 160,
                crop: "fill",
              })}
              srcSet={getCloudinaryImageSrcSet(
                creator.profileImage,
                [80, 160, 320],
                { height: 160, crop: "fill" },
              )}
              sizes="80px"
              alt=""
              className="event-detail__creator-image"
              loading="lazy"
              decoding="async"
            />
          )}
          <p className="event-detail__creator-name">
            <Icon name="user" className="event-icon" />
            {creator?.name || "Unknown creator"}
          </p>
        </div>
      </section>

      <section id="documents">
        <h2>
          <Icon name="file" className="event-icon" />
          Event documents
        </h2>
        {event.documents?.length ? (
          <ul className="event-detail__documents-list">
            {event.documents.map((document) => (
              <li className="event-detail__document-item" key={document._id}>
                <a
                  className="event-detail__document-link"
                  href={`${import.meta.env.VITE_BACKEND_API_URL || "http://localhost:3113/api"}/events/${event._id}/documents/${document._id}/download`}
                >
                  <span className="event-detail__document-name">
                    <Icon name="file" className="event-icon" />
                    {document.name}
                  </span>
                  <span className="event-detail__document-download">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="square"
                      strokeLinejoin="miter"
                    >
                      <path d="M12 3v12m0 0 5-5m-5 5-5-5" />
                      <path d="M5 17v4h14v-4" />
                    </svg>
                    Download
                  </span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="event-detail__documents-empty">
            <Icon name="file" className="event-icon" />
            No event documents have been added.
          </p>
        )}
      </section>

      <section id="related">
        <h2>
          <Icon name="compass" className="event-icon" />
          Related events in the next 7 days
        </h2>
        {relatedQuery.isPending && <Loader label="Loading related events..." />}
        {relatedQuery.isError && (
          <p role="alert">
            <Icon name="warning" className="event-icon" />
            {relatedQuery.error.message}
          </p>
        )}
        {relatedQuery.data?.data?.length ? (
          <div className="event-detail__related-grid">
            {relatedQuery.data.data.map((relatedEvent) => (
              <EventCard key={relatedEvent._id} event={relatedEvent} />
            ))}
          </div>
        ) : (
          !relatedQuery.isPending && (
            <p className="event-detail__empty">
              <Icon name="calendar" className="event-icon" />
              No related events coming up soon.
            </p>
          )
        )}
      </section>

      <section
        id="registration"
        className="event-detail__registration"
        aria-label="Registration"
      >
        <h2>
          <Icon name="calendarPlus" className="event-icon" />
          Registration
        </h2>
        {eventStarted ? (
          <p className="event-detail__countdown event-detail__countdown--started">
            <Icon name="check" className="event-icon" />
            Event has already started. No further registrations allowed.
          </p>
        ) : (
          <div
            className="event-detail__countdown"
            role="timer"
            aria-live="off"
            aria-label={`Starts in ${days} days, ${hours} hours, ${minutes} minutes, and ${seconds} seconds`}
          >
            <span className="event-detail__countdown-label">
              <Icon name="clock" className="event-icon" />
              Starts in
            </span>
            <div className="event-detail__countdown-units" aria-hidden="true">
              <div className="event-detail__countdown-unit">
                <span className="event-detail__countdown-value">{days}</span>
                <span className="event-detail__countdown-unit-label">Days</span>
              </div>
              <div className="event-detail__countdown-unit">
                <span className="event-detail__countdown-value">
                  {String(hours).padStart(2, "0")}
                </span>
                <span className="event-detail__countdown-unit-label">
                  Hours
                </span>
              </div>
              <div className="event-detail__countdown-unit">
                <span className="event-detail__countdown-value">
                  {String(minutes).padStart(2, "0")}
                </span>
                <span className="event-detail__countdown-unit-label">
                  Minutes
                </span>
              </div>
              <div className="event-detail__countdown-unit">
                <span className="event-detail__countdown-value">
                  {String(seconds).padStart(2, "0")}
                </span>
                <span className="event-detail__countdown-unit-label">
                  Seconds
                </span>
              </div>
            </div>
          </div>
        )}
        <div className="event-detail__registration-action">
          {registrationAction}
        </div>
      </section>

      <Modal
        isOpen={showRegistrationForm}
        onClose={() => setShowRegistrationForm(false)}
        title="Event Registration Form"
      >
        <EventRegistrationForm
          user={user}
          onCancel={() => setShowRegistrationForm(false)}
          onSubmit={handleRegistrationSubmit}
          onSuccess={() => setShowRegistrationForm(false)}
        />
      </Modal>

      <Footer />
    </main>
  );
}
