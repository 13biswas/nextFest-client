import { useRef, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  getCloudinaryImageSrcSet,
  getCloudinaryImageUrl,
} from "@/shared/utils/cloudinaryImage.js";
import { getRecentEvents } from "@/features/events/utils/recentEvents";
import DashboardIcon from "@/features/dashboard/components/DashboardIcon.jsx";
import Button from "@/components/common/Button.jsx";
import "@/features/dashboard/styles/RecentEventsCarousel.css";
import "@/styles/shared/GoToLink.css";

export default function RecentEventsCarousel({ userId }) {
  const events = useMemo(() => getRecentEvents(userId), [userId]);
  const trackRef = useRef(null);

  const scroll = (direction) => {
    trackRef.current?.scrollBy({
      left: direction * 280,
      behavior: "smooth",
    });
  };

  return (
    <section className="recent-events" aria-labelledby="recent-events-title">
      <div className="recent-events__heading">
        <div>
          <p className="dashboard__eyebrow">
            <DashboardIcon name="clock" className="dashboard-icon" />
            Your activity
          </p>
          <h2 id="recent-events-title">
            <DashboardIcon name="history" className="dashboard-icon" />
            Recently viewed events
          </h2>
        </div>

        {events.length > 0 && (
          <div className="recent-events__controls">
            <Button
              type="button"
              onClick={() => scroll(-1)}
              aria-label="Scroll to previous events"
            >
              <DashboardIcon name="chevronLeft" className="dashboard-icon" />
              Previous
            </Button>
            <Button
              type="button"
              onClick={() => scroll(1)}
              aria-label="Scroll to more events"
            >
              Next
              <DashboardIcon name="chevronRight" className="dashboard-icon" />
            </Button>
          </div>
        )}
      </div>

      {events.length === 0 ? (
        <p className="dashboard__empty-state">
          <DashboardIcon name="history" className="dashboard-icon" />
          You haven’t viewed any events yet.
        </p>
      ) : (
        <div className="recent-events__track" ref={trackRef}>
          {events.map((event) => (
            <article className="recent-events__card" key={event.id}>
              {event.imageUrl ? (
                <img
                  src={getCloudinaryImageUrl(event.imageUrl, {
                    width: 640,
                    height: 360,
                    crop: "fill",
                  })}
                  srcSet={getCloudinaryImageSrcSet(
                    event.imageUrl,
                    [320, 640, 960],
                    { height: 360, crop: "fill" },
                  )}
                  sizes="(max-width: 768px) 100vw, 640px"
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
              ) : (
                <div className="recent-events__image-placeholder">
                  Event
                </div>
              )}

              <div className="recent-events__content">
                <h3>{event.title}</h3>
                <p>
                  <DashboardIcon name="calendar" className="dashboard-icon" />
                  {new Date(event.date).toLocaleString()}
                </p>
                <p>
                  <DashboardIcon name="mapPin" className="dashboard-icon" />
                  {event.location || "Location not specified"}
                </p>

                <Link
                  to={`/events/${event.id}`}
                  className="go-to-link"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View event
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
