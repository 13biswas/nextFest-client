import Button from "@/components/common/Button.jsx";
import Loader from "@/components/common/Loader.jsx";
import { useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { getMyEvents } from "@/services/eventService";
import DashboardIcon from "@/features/dashboard/components/DashboardIcon.jsx";
import "@/styles/shared/GoToLink.css";

const MAX_UPCOMING_EVENTS = 5;

export default function UpcomingEvents() {
  const { user, token } = useAuth();
  const trackRef = useRef(null);

  const scroll = (direction) => {
    trackRef.current?.scrollBy({
      left: direction * 280,
      behavior: "smooth",
    });
  };

  const myEventsQuery = useQuery({
    queryKey: ["myEvents", user?._id, token],
    queryFn: () => getMyEvents(token),
    enabled: Boolean(user && token),
    select: (response) => {
      const now = Date.now();
      const registered = response?.data?.registered ?? [];

      return registered
        .filter((event) => new Date(event.date).getTime() > now)
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .slice(0, MAX_UPCOMING_EVENTS);
    },
  });

  if (myEventsQuery.isPending) {
    return (
      <section
        className="upcoming-events"
        aria-labelledby="upcoming-events-title"
      >
        <h2 id="upcoming-events-title">
          <DashboardIcon name="calendar" className="dashboard-icon" />
          Upcoming events
        </h2>
        <Loader label="Loading your upcoming events..." />
      </section>
    );
  }

  if (myEventsQuery.isError) {
    return (
      <section
        className="upcoming-events"
        aria-labelledby="upcoming-events-title"
      >
        <h2 id="upcoming-events-title">
          <DashboardIcon name="calendar" className="dashboard-icon" />
          Upcoming events
        </h2>
        <p role="alert">
          <DashboardIcon name="alert" className="dashboard-icon" />
          Could not load your events: {myEventsQuery.error.message}
        </p>
        <Button
          className="query-retry-button"
          type="button"
          onClick={() => myEventsQuery.refetch()}
        >
          <DashboardIcon name="refresh" className="dashboard-icon" />
          Retry
        </Button>
      </section>
    );
  }

  const upcomingEvents = myEventsQuery.data;

  return (
    <section
      className="upcoming-events"
      aria-labelledby="upcoming-events-title"
    >
      <div className="upcoming-events__heading">
        <div>
          <p className="dashboard__eyebrow">
            <DashboardIcon name="clock" className="dashboard-icon" />
            Your schedule
          </p>
          <h2 id="upcoming-events-title">
            <DashboardIcon name="calendar" className="dashboard-icon" />
            Upcoming events
          </h2>
        </div>

        <div className="upcoming-events__controls">
          <Link to="/my-events" className="go-to-link">
            See all your events
          </Link>

          {upcomingEvents.length > 0 && (
            <>
              <Button
                type="button"
                onClick={() => scroll(-1)}
                aria-label="Scroll to previous upcoming events"
              >
                <DashboardIcon name="chevronLeft" className="dashboard-icon" />
                Previous
              </Button>
              <Button
                type="button"
                onClick={() => scroll(1)}
                aria-label="Scroll to more upcoming events"
              >
                Next
                <DashboardIcon name="chevronRight" className="dashboard-icon" />
              </Button>
            </>
          )}
        </div>
      </div>

      {upcomingEvents.length === 0 ? (
        <p className="dashboard__empty-state">
          <DashboardIcon name="calendar" className="dashboard-icon" />
          You’re not registered for any upcoming events.
        </p>
      ) : (
        <div
          className="upcoming-events__track"
          ref={trackRef}
          aria-label="Upcoming events"
        >
          {upcomingEvents.map((event) => (
            <article className="upcoming-event-card" key={event._id}>
              <div className="upcoming-event-card__date">
                <time dateTime={new Date(event.date).toISOString()}>
                  <DashboardIcon name="calendar" className="dashboard-icon" />
                  {new Date(event.date).toLocaleString()}
                </time>
              </div>

              <div className="upcoming-event-card__info">
                <h3>
                  <DashboardIcon name="ticket" className="dashboard-icon" />
                  {event.title}
                </h3>
                <p>
                  <DashboardIcon name="mapPin" className="dashboard-icon" />
                  {event.location || "Location not specified"}
                </p>
              </div>

              <Link
                className="upcoming-event-card__link go-to-link"
                to={`/events/${event._id}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`View details for ${event.title}`}
              >
                Event details
              </Link>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
