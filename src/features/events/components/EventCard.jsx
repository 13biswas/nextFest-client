import Button from "@/components/common/Button.jsx";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import { shareEventLink } from "@/shared/utils/shareEventLink";
import { useEventCountdown } from "@/shared/hooks/useEventCountdown";
import CompactEventCountdown from "@/features/events/components/CompactEventCountdown";
import Icon from "@/components/common/Icon.jsx";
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
  const attendeeCount = event.attendees?.length ?? 0;
  const isPrivateGroupEvent = Boolean(event.group?.isPrivate);

  const isEventCreator =
    user &&
    (event.createdBy?._id || event.createdBy)?.toString() ===
      user._id.toString();

  const handleShare = async () => {
    try {
      await shareEventLink(event);
      toast.success("Event link copied.");
    } catch (error) {
      if (error.name !== "AbortError") {
        toast.error(error.message || "Could not share this event.", {
          duration: 6000,
        });
      }
    }
  };

  return (
    <article className="event-card">
      <h3>
        <Icon name="ticket" className="event-icon" />
        {event.title}
      </h3>

      {event.group && (
        <p>
          <strong>
            <Icon name="users" className="event-icon" />
            Organized by:
          </strong>{" "}
          {event.group.name}{" "}
          {isPrivateGroupEvent
            ? "(Private group event)"
            : "(Public group event)"}
        </p>
      )}

      <p>
        <strong>
          <Icon name="calendar" className="event-icon" />
          Date:
        </strong>{" "}
        {new Date(event.date).toLocaleString()}
      </p>

      <p>
        <strong>
          <Icon
            name={event.mode === "online" ? "monitor" : "building"}
            className="event-icon"
          />
          Mode:
        </strong>{" "}
        {event.mode?.toUpperCase()}
      </p>

      <p>
        <strong>
          <Icon name="tag" className="event-icon" />
          Category:
        </strong>{" "}
        {event.category?.toUpperCase()}
      </p>

      <p>
        <strong>
          <Icon name="location" className="event-icon" />
          Location:
        </strong>{" "}
        {event.location || "Not specified"}
      </p>

      <p>
        <strong>
          <Icon name="users" className="event-icon" />
          Registered:
        </strong>{" "}
        {attendeeCount}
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
        className="go-to-link"
        to={`/events/${event._id}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        <Icon name="ticket" className="event-icon" />
        Go to event details page
      </Link>

      {!isEventCreator && event.group?.isPrivate && (
        <p>
          <Icon name="lock" className="event-icon" />
          Private group event: Only group members can register.
        </p>
      )}

      <Button type="button" onClick={handleShare}>
        <Icon name="share" className="event-icon" />
        Share
      </Button>

      {!eventStarted && isEventCreator && onEdit && (
        <Button type="button" onClick={() => onEdit(event)}>
          <Icon name="edit" className="event-icon" />
          Edit
        </Button>
      )}

      {!eventStarted && isEventCreator && onManageEventDocs && (
        <Button type="button" onClick={() => onManageEventDocs(event)}>
          <Icon name="file" className="event-icon" />
          Manage Event Docs
        </Button>
      )}

      {isEventCreator && onDelete && (
        <Button type="button" onClick={() => onDelete(event._id)}>
          <Icon name="trash" className="event-icon" />
          Delete
        </Button>
      )}
    </article>
  );
}
