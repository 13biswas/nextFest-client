import { useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import {
  getCloudinaryImageSrcSet,
  getCloudinaryImageUrl,
} from "@/shared/utils/cloudinaryImage.js";
import { getRecommendedEvents } from "@/services/eventService";
import DashboardIcon from "@/features/dashboard/components/DashboardIcon.jsx";
import Button from "@/components/common/Button.jsx";
import Loader from "@/components/common/Loader.jsx";
import "@/features/dashboard/styles/RecommendedEvents.css";
import "@/styles/shared/GoToLink.css";

export default function RecommendedEvents() {
  const { user, token } = useAuth();
  const trackRef = useRef(null);

  const scroll = (direction) => {
    trackRef.current?.scrollBy({
      left: direction * 280,
      behavior: "smooth",
    });
  };

  const recommendationsQuery = useQuery({
    queryKey: ["recommendedEvents", user?._id, token],
    queryFn: () => getRecommendedEvents(token),
    enabled: Boolean(user && token),
  });

  const events = recommendationsQuery.data?.data ?? [];

  return (
    <section
      className="recommended-events"
      aria-labelledby="recommended-events-title"
    >
      <div className="recommended-events__heading">
        <div>
          <p className="dashboard__eyebrow">
            <DashboardIcon name="sparkles" className="dashboard-icon" />
            Picked for you
          </p>
          <h2 id="recommended-events-title">
            <DashboardIcon name="lightbulb" className="dashboard-icon" />
            Recommended events
          </h2>
        </div>

        {events.length > 0 && (
          <div className="recommended-events__controls">
            <Button
              type="button"
              onClick={() => scroll(-1)}
              aria-label="Scroll to previous recommended events"
            >
              <DashboardIcon name="chevronLeft" className="dashboard-icon" />
              Previous
            </Button>
            <Button
              type="button"
              onClick={() => scroll(1)}
              aria-label="Scroll to more recommended events"
            >
              Next
              <DashboardIcon name="chevronRight" className="dashboard-icon" />
            </Button>
          </div>
        )}
      </div>

      {recommendationsQuery.isPending && (
        <Loader label="Finding events for you..." />
      )}

      {recommendationsQuery.isError && (
        <div role="alert">
          <p>
            <DashboardIcon name="alert" className="dashboard-icon" />
            Could not load recommendations: {recommendationsQuery.error.message}
          </p>
          <Button
            className="query-retry-button"
            type="button"
            onClick={() => recommendationsQuery.refetch()}
          >
            <DashboardIcon name="refresh" className="dashboard-icon" />
            Retry
          </Button>
        </div>
      )}

      {recommendationsQuery.isSuccess && events.length === 0 && (
        <p className="dashboard__empty-state">
          <DashboardIcon name="lightbulb" className="dashboard-icon" />
          No recommendations yet.
        </p>
      )}

      {events.length > 0 && (
        <div
          className="recommended-events__track"
          ref={trackRef}
          aria-label="Recommended events"
        >
          {events.map((event) => (
            <article className="recommended-event-card" key={event._id}>
              {event.imageUrl && (
                <img
                  className="recommended-event-card__image"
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
              )}

              <div className="recommended-event-card__content">
                <p className="recommended-event-card__reason">
                  <DashboardIcon name="sparkles" className="dashboard-icon" />
                  {event.recommendationReason}
                </p>

                <h3>
                  <DashboardIcon name="ticket" className="dashboard-icon" />
                  {event.title}
                </h3>

                <p>
                  <strong>
                    <DashboardIcon name="calendar" className="dashboard-icon" />
                    Date:
                  </strong>{" "}
                  {new Date(event.date).toLocaleString()}
                </p>
                <p>
                  <strong>
                    <DashboardIcon name="mapPin" className="dashboard-icon" />
                    Location:
                  </strong>{" "}
                  {event.location || "Not specified"}
                </p>
                <p>
                  <strong>
                    <DashboardIcon name="bookmark" className="dashboard-icon" />
                    Category:
                  </strong>{" "}
                  {event.category?.toUpperCase()}
                </p>
                <p>
                  <strong>
                    <DashboardIcon name="heart" className="dashboard-icon" />
                    Likes:
                  </strong>{" "}
                  {event.likesCount ?? 0}
                </p>

                <Link
                  to={`/events/${event._id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="go-to-link"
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
