import Button from "@/components/common/Button.jsx";
import { useState } from "react";
import { Link } from "react-router-dom";
import Icon from "@/components/common/Icon.jsx";
import { shareEventLink } from "@/shared/utils/shareEventLink";
import { useEventCountdown } from "@/shared/hooks/useEventCountdown";
import CompactEventCountdown from "@/features/events/components/CompactEventCountdown";
import "@/styles/shared/EventCard.css";
import "@/styles/shared/GoToLink.css";

export default function EventCard({
  event,
  user,
  onEdit,
  onDelete,
  onManageEventDocs,
}) {
  const { eventStarted, days, hours, minutes, seconds } = useEventCountdown(
    event.date,
  );
  const [shareMessage, setShareMessage] = useState("");
  const attendeeCount = event.attendees?.length ?? 0;
  const isPrivateGroupEvent = Boolean(event.group?.isPrivate);

  const isEventCreator =
    user &&
    (event.createdBy?._id || event.createdBy)?.toString() ===
      user._id.toString();

  const handleShare = async () => {
    setShareMessage("");

    try {
      await shareEventLink(event);
      setShareMessage("Event link copied.");
    } catch (error) {
      if (error.name !== "AbortError") {
        setShareMessage(error.message || "Could not share this event.");
      }
    }
  };

  return (
    <article className="event-card">
      <h3>{event.title}</h3>

      {event.group && (
        <p>
          <Icon name="building" className="group-icon" />
          <strong>Organized by:</strong> {event.group.name}{" "}
          <Icon
            name={isPrivateGroupEvent ? "lock" : "users"}
            className="group-icon"
          />
          {isPrivateGroupEvent
            ? "(Private group event)"
            : "(Public group event)"}
        </p>
      )}

      <p>
        <Icon name="calendar" className="group-icon" />
        <strong>Date:</strong> {new Date(event.date).toLocaleString()}
      </p>

      <p>
        <Icon
          name={event.mode === "online" ? "monitor" : "building"}
          className="group-icon"
        />
        <strong>Mode:</strong>{" "}
        {event.mode?.toUpperCase()}
      </p>

      <p>
        <Icon name="tag" className="group-icon" />
        <strong>Category:</strong>{" "}
        {event.category?.toUpperCase()}
      </p>

      <p>
        <Icon name="location" className="group-icon" />
        <strong>Location:</strong> {event.location || "Not specified"}
      </p>

      <p>
        <Icon name="users" className="group-icon" />
        <strong>Registered:</strong> {attendeeCount}
        {event.registrationLimit != null && ` / ${event.registrationLimit}`}
      </p>

      <CompactEventCountdown
        eventStarted={eventStarted}
        days={days}
        hours={hours}
        minutes={minutes}
        seconds={seconds}
      />

      <Link
        className="event-card__details go-to-link"
        to={`/events/${event._id}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        <Icon name="calendar" className="group-icon" />
        Go to event details page
      </Link>

      {!isEventCreator && event.group?.isPrivate && (
        <p>
          <Icon name="lock" className="group-icon" />
          Private group event: Only group members can register.
        </p>
      )}

      <Button type="button" onClick={handleShare}>
        <Icon name="share" className="group-icon" />
        Share
      </Button>

      {shareMessage && (
        <span role="status">
          <Icon name="alert" className="group-icon" />
          {shareMessage}
        </span>
      )}

      {!eventStarted && isEventCreator && onEdit && (
        <Button type="button" onClick={() => onEdit(event)}>
          <Icon name="edit" className="group-icon" />
          Edit
        </Button>
      )}

      {!eventStarted && isEventCreator && onManageEventDocs && (
        <Button type="button" onClick={() => onManageEventDocs(event)}>
          <Icon name="file" className="group-icon" />
          Manage Event Docs
        </Button>
      )}

      {isEventCreator && onDelete && (
        <Button type="button" onClick={() => onDelete(event._id)}>
          <Icon name="trash" className="group-icon" />
          Delete
        </Button>
      )}
    </article>
  );
}
