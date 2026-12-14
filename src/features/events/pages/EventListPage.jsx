import Button from "@/components/common/Button.jsx";
import Loader from "@/components/common/Loader.jsx";
import { useNavigate } from "react-router-dom";
import EventCard from "@/features/events/components/EventCard";
import Pagination from "@/components/common/Pagination";
import EventFilters from "@/features/events/components/EventFilters";
import { useEventList } from "@/features/events/hooks/useEventList";
import NearbyEventsSlider from "@/features/events/components/NearbyEventsSlider";
import Icon from "@/components/common/Icon.jsx";
import DashboardHomeButton from "@/components/layout/DashboardHomeButton";
import NextFestLogo from "@/components/common/NextFestLogo";
import "@/features/events/styles/EventListPage.css";

export default function EventListPage() {
  const navigate = useNavigate();

  const {
    user,
    isAuthenticated,
    setPage,
    message,
    filters,
    nearby,
    setNearby,
    applyNearby,
    clearNearby,
    updateFilter,
    eventsQuery,
    events,
    pagination,
  } = useEventList();

  let eventListContent;

  if (eventsQuery.isPending) {
    eventListContent = <Loader label="Loading events..." />;
  } else if (eventsQuery.isError && !eventsQuery.data) {
    eventListContent = (
      <div>
        <p role="alert">
          <Icon name="warning" className="event-icon" />
          {eventsQuery.error.message}
        </p>
        <Button
          className="query-retry-button"
          type="button"
          onClick={() => eventsQuery.refetch()}
        >
          <Icon name="refresh" className="event-icon" />
          Retry
        </Button>
      </div>
    );
  } else if (events.length === 0) {
    eventListContent = (
      <p className="event-list-page__empty">
        <Icon name="calendar" className="event-icon" />
        No events available right now.
      </p>
    );
  } else {
    eventListContent = (
      <>
        {eventsQuery.isError && (
          <p role="alert">
            <Icon name="warning" className="event-icon" />
            Could not refresh events: {eventsQuery.error.message}
          </p>
        )}

        {eventsQuery.isFetching && (
          <p>
            <Icon name="refresh" className="event-icon" />
            Updating events...
          </p>
        )}

        <div className="event-list-page__grid">
          {events.map((event) => (
            <EventCard key={event._id} event={event} user={user} />
          ))}
        </div>
      </>
    );
  }

  return (
    <main className="event-list-page">
      {isAuthenticated && <DashboardHomeButton />}

      {message && <p className="event-list-page__message">{message}</p>}

      <header className="event-list-page__header">
        <div>
          <p className="event-list-page__eyebrow">
            <NextFestLogo />
          </p>
          <h1>
            <Icon name="ticket" className="event-icon" />
            All Events
          </h1>
          <p className="event-list-page__intro">
            Find what’s happening around you.
          </p>
        </div>

        {!isAuthenticated && (
          <Button
            className="event-list-page__login"
            type="button"
            onClick={() => navigate("/login")}
          >
            Login
          </Button>
        )}
      </header>

      <section className="event-list-page__filters" aria-label="Filter events">
        <EventFilters filters={filters} updateFilter={updateFilter} />
      </section>

      <section className="event-list-page__nearby" aria-label="Nearby events">
        <NearbyEventsSlider
          nearby={nearby}
          setNearby={setNearby}
          applyNearby={applyNearby}
          clearNearby={clearNearby}
        />
      </section>

      {pagination && (
        <div className="event-list-page__pagination">
          <Pagination setPage={setPage} pagination={pagination} label="Event" />
        </div>
      )}

      <section className="event-list-page__results" aria-label="Events">
        {eventListContent}
      </section>

      {pagination && (
        <div className="event-list-page__pagination">
          <Pagination setPage={setPage} pagination={pagination} label="Event" />
        </div>
      )}
    </main>
  );
}
