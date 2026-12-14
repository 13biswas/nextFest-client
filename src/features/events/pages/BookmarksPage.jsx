import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import { useBookmarks } from "@/features/events/hooks/useBookmarks";
import {
  getCloudinaryImageSrcSet,
  getCloudinaryImageUrl,
} from "@/shared/utils/cloudinaryImage.js";
import Sidebar from "@/components/layout/Sidebar";
import DashboardHomeButton from "@/components/layout/DashboardHomeButton";
import Icon from "@/components/common/Icon.jsx";
import Button from "@/components/common/Button.jsx";
import Loader from "@/components/common/Loader.jsx";
import "@/features/dashboard/styles/Sidebar.css";
import "@/features/dashboard/styles/Dashboard.css";
import "@/features/events/styles/Bookmarks.css";
import "@/styles/shared/GoToLink.css";

export default function BookmarksPage() {
  const { bookmarksQuery, bookmarkMutation } = useBookmarks();
  const events = bookmarksQuery.data?.data ?? [];

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard bookmarks-page">
        <DashboardHomeButton />

        <header className="bookmarks-page__header">
          <h1>
            <Icon name="bookmark" className="event-icon" />
            Your Bookmarks
          </h1>
          <p className="bookmarks-page__intro">
            Events you’ve saved to come back to.
          </p>
        </header>

        {bookmarksQuery.isPending && (
          <Loader
            className="bookmarks-page__status"
            label="Loading your bookmarks..."
          />
        )}

        {bookmarksQuery.isError && (
          <div className="bookmarks-page__status" role="alert">
            <p>{bookmarksQuery.error.message}</p>
            <Button
              className="query-retry-button"
              type="button"
              onClick={() => bookmarksQuery.refetch()}
            >
              <Icon name="refresh" className="event-icon" />
              Retry
            </Button>
          </div>
        )}

        {bookmarkMutation.isError && (
          <p className="bookmarks-page__status" role="alert">
            {bookmarkMutation.error.message}
          </p>
        )}

        {bookmarksQuery.isSuccess && events.length === 0 && (
          <p className="bookmarks-page__empty">
            <Icon name="bookmark" className="event-icon" />
            You haven’t bookmarked any events yet.
          </p>
        )}

        {events.length > 0 && (
          <div className="bookmarks-grid">
            {events.map((event) => (
              <article className="bookmark-card" key={event._id}>
                {event.imageUrl ? (
                  <img
                    className="bookmark-card__image"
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
                  <div className="bookmark-card__image bookmark-card__image--empty">
                    <>
                      <Icon name="ticket" className="event-icon" />
                      Event
                    </>
                  </div>
                )}

                <div className="bookmark-card__content">
                  <h2>
                    <Icon name="ticket" className="event-icon" />
                    {event.title}
                  </h2>
                  <dl className="bookmark-card__details">
                    <div>
                      <dt>
                        <Icon name="calendar" className="event-icon" />
                        Date
                      </dt>
                      <dd>{new Date(event.date).toLocaleString()}</dd>
                    </div>
                    <div>
                      <dt>
                        <Icon name="tag" className="event-icon" />
                        Category
                      </dt>
                      <dd>{event.category?.toUpperCase() || "OTHER"}</dd>
                    </div>
                    <div>
                      <dt>
                        <Icon
                          name={
                            event.mode === "online" ? "monitor" : "building"
                          }
                          className="event-icon"
                        />
                        Mode
                      </dt>
                      <dd>{event.mode?.toUpperCase()}</dd>
                    </div>
                    <div>
                      <dt>
                        <Icon name="location" className="event-icon" />
                        Location
                      </dt>
                      <dd>{event.location || "Not specified"}</dd>
                    </div>
                    <div>
                      <dt>
                        <Icon name="creditCard" className="event-icon" />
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
                    {event.group?.name && (
                      <div>
                        <dt>
                          <Icon name="users" className="event-icon" />
                          Organized by
                        </dt>
                        <dd>{event.group.name}</dd>
                      </div>
                    )}
                  </dl>

                  <div className="bookmark-card__actions">
                    <Link
                      to={`/events/${event._id}`}
                      className="go-to-link"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Icon name="ticket" className="event-icon" />
                      View event
                    </Link>
                    <Button
                      type="button"
                      disabled={bookmarkMutation.isPending}
                      onClick={() =>
                        bookmarkMutation.mutate(
                          {
                            eventId: event._id,
                            isBookmarked: true,
                          },
                          {
                            onSuccess: () => toast.success("Bookmark removed."),
                            onError: (error) =>
                              toast.error(
                                error.message || "Could not remove bookmark.",
                              ),
                          },
                        )
                      }
                    >
                      <Icon name="bookmark" className="event-icon" />
                      {bookmarkMutation.isPending
                        ? "Removing..."
                        : "Remove bookmark"}
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
