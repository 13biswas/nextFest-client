import Button from "@/components/common/Button.jsx";
import Loader from "@/components/common/Loader.jsx";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useBookmarks } from "@/features/events/hooks/useBookmarks";
import toast from "react-hot-toast";
import "@/styles/shared/GoToLink.css";

export default function BookmarkButton({ eventId, buttonClassName }) {
  const { isAuthenticated } = useAuth();
  const { bookmarksQuery, bookmarkMutation } = useBookmarks();

  if (!isAuthenticated) {
    return (
      <Link to="/login" className="go-to-link">
        Log in to bookmark this event
      </Link>
    );
  }

  if (bookmarksQuery.isPending) {
    return (
      <Button className={buttonClassName} type="button" disabled>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="square"
          strokeLinejoin="miter"
        >
          <path d="M6 3.75h12v17l-6-4-6 4v-17Z" />
        </svg>
        <Loader className="loader--inline" label="Checking bookmark..." />
      </Button>
    );
  }

  if (bookmarksQuery.isError) {
    return (
      <div>
        <p role="alert">
          Could not load bookmark status: {bookmarksQuery.error.message}
        </p>
        <Button
          className="query-retry-button"
          type="button"
          onClick={() => bookmarksQuery.refetch()}
        >
          Retry
        </Button>
      </div>
    );
  }

  const isBookmarked = (bookmarksQuery.data?.data ?? []).some(
    (event) => event._id === eventId,
  );

  return (
    <div>
      <Button
        className={buttonClassName}
        type="button"
        aria-pressed={isBookmarked}
        disabled={bookmarkMutation.isPending}
        onClick={() =>
          bookmarkMutation.mutate(
            { eventId, isBookmarked },
            {
              onSuccess: () => {
                toast.success(
                  isBookmarked ? "Bookmark removed." : "Event bookmarked.",
                );
              },
              onError: (error) => {
                toast.error(error.message || "Could not update bookmark.");
              },
            },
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
          <path d="M6 3.75h12v17l-6-4-6 4v-17Z" />
        </svg>
        {bookmarkMutation.isPending ? (
          <Loader className="loader--inline" label="Saving..." />
        ) : isBookmarked ? (
          "Remove bookmark"
        ) : (
          "Bookmark event"
        )}
      </Button>
    </div>
  );
}
