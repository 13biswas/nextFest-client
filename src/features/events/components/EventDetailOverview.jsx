import { Link } from "react-router-dom";
import BookmarkButton from "@/features/events/components/BookmarkButton.jsx";
import Button from "@/components/common/Button.jsx";
import Icon from "@/components/common/Icon.jsx";
import {
  getCloudinaryImageSrcSet,
  getCloudinaryImageUrl,
} from "@/shared/utils/cloudinaryImage.js";

export default function EventDetailOverview({
  event,
  isAuthenticated,
  myReaction,
  reactionMutation,
  onShare,
}) {
  return (
    <section id="overview">
      {event.imageUrl && (
        <img
          className="event-detail__image"
          src={getCloudinaryImageUrl(event.imageUrl, {
            width: 1280,
            height: 720,
            crop: "limit",
          })}
          srcSet={getCloudinaryImageSrcSet(event.imageUrl, [640, 960, 1280], {
            height: 720,
            crop: "limit",
          })}
          sizes="(max-width: 768px) 100vw, 1200px"
          alt={`${event.title} event`}
          loading="lazy"
          decoding="async"
        />
      )}

      <h1>
        <Icon name="ticket" className="event-icon" />
        {event.title}
      </h1>
      <p className="event-detail__description">
        <Icon name="file" className="event-icon" />
        {event.description}
      </p>

      <dl>
        <div>
          <dt>
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <rect x="3" y="5" width="18" height="16" />
              <path d="M16 3v4M8 3v4M3 10h18" />
            </svg>
            Date
          </dt>
          <dd>{new Date(event.date).toLocaleString()}</dd>
        </div>
        <div>
          <dt>
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <rect x="3" y="4" width="18" height="13" />
              <path d="M8 21h8M12 17v4" />
            </svg>
            Mode
          </dt>
          <dd>{event.mode?.toUpperCase()}</dd>
        </div>
        <div>
          <dt>
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M3 4h8l10 10-7 7L4 11V4Z" />
              <circle cx="8" cy="8" r="1" />
            </svg>
            Category
          </dt>
          <dd>{event.category?.toUpperCase()}</dd>
        </div>
        <div>
          <dt>
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
            Location
          </dt>
          <dd>{event.location || "Not specified"}</dd>
        </div>
        <div>
          <dt>
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="9" />
              <path d="M15.5 8.5c-.7-.6-1.7-1-3-1-1.6 0-2.7.8-2.7 2s1 1.8 2.7 2.2 2.7 1 2.7 2.2-1.1 2-2.7 2c-1.3 0-2.3-.4-3-1M12.5 5.5v13" />
            </svg>
            Price
          </dt>
          <dd>
            {event.price > 0
              ? new Intl.NumberFormat(undefined, {
                  style: "currency",
                  currency: "USD",
                }).format(event.price)
              : "Free"}
          </dd>
        </div>
      </dl>

      <Button
        className="event-detail__icon-button"
        type="button"
        onClick={onShare}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="square"
          strokeLinejoin="miter"
        >
          <circle cx="18" cy="5" r="2.5" />
          <circle cx="6" cy="12" r="2.5" />
          <circle cx="18" cy="19" r="2.5" />
          <path d="m8.2 10.8 7.6-4.6M8.2 13.2l7.6 4.6" />
        </svg>
        <span>Share event</span>
      </Button>

      <BookmarkButton
        eventId={event._id}
        buttonClassName="event-detail__icon-button"
      />

      <section className="event-detail__reactions" aria-label="Event reactions">
        <p className="event-detail__section-label">
          <Icon name="heart" className="event-icon" />
          Reactions
        </p>
        <Button
          className="event-detail__reaction-button"
          type="button"
          disabled={!isAuthenticated || reactionMutation.isPending}
          aria-pressed={myReaction === "like"}
          onClick={() =>
            reactionMutation.mutate(myReaction === "like" ? "none" : "like")
          }
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="square"
            strokeLinejoin="miter"
          >
            <path d="M7 10v12" />
            <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 3a3 3 0 0 1 3 2.88Z" />
          </svg>
          Like ({event.likeCount ?? 0})
        </Button>

        <Button
          className="event-detail__reaction-button"
          type="button"
          disabled={!isAuthenticated || reactionMutation.isPending}
          aria-pressed={myReaction === "dislike"}
          onClick={() =>
            reactionMutation.mutate(
              myReaction === "dislike" ? "none" : "dislike",
            )
          }
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="square"
            strokeLinejoin="miter"
          >
            <g transform="rotate(180 12 12)">
              <path d="M7 10v12" />
              <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 3a3 3 0 0 1 3 2.88Z" />
            </g>
          </svg>
          Dislike ({event.dislikeCount ?? 0})
        </Button>

        {!isAuthenticated && (
          <Link to="/login" className="go-to-link">
            Log in to react to this event
          </Link>
        )}
      </section>
    </section>
  );
}
