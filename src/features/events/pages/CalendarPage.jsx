import Button from "@/components/common/Button.jsx";
import Loader from "@/components/common/Loader.jsx";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { getMyEvents } from "@/services/eventService";
import { getMyBookmarks } from "@/services/bookmarkService";
import Sidebar from "@/components/layout/Sidebar";
import DashboardHomeButton from "@/components/layout/DashboardHomeButton";
import Icon from "@/components/common/Icon.jsx";
import "@/features/dashboard/styles/Sidebar.css";
import "@/features/dashboard/styles/Dashboard.css";
import "@/features/events/styles/Calendar.css";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function getDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getEventDateKey(event) {
  const date = new Date(event.date);

  return Number.isNaN(date.getTime()) ? null : getDateKey(date);
}

function formatEventTime(dateValue) {
  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "Time unavailable";
  }

  return date.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function CalendarPage() {
  const { user, token } = useAuth();
  const [displayedMonth, setDisplayedMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  );

  const myEventsQuery = useQuery({
    queryKey: ["myEvents", user?._id, token],
    queryFn: () => getMyEvents(token),
    enabled: Boolean(user && token),
  });

  const bookmarksQuery = useQuery({
    queryKey: ["bookmarks", user?._id],
    queryFn: () => getMyBookmarks(token),
    enabled: Boolean(user && token),
  });

  const events = useMemo(() => {
    const registeredEvents = myEventsQuery.data?.data?.registered ?? [];
    const bookmarkedEvents = bookmarksQuery.data?.data ?? [];
    const eventsById = new Map();

    for (const event of registeredEvents) {
      eventsById.set(String(event._id), {
        ...event,
        isRegistered: true,
        isBookmarked: false,
      });
    }

    for (const event of bookmarkedEvents) {
      const id = String(event._id);
      const existingEvent = eventsById.get(id);

      eventsById.set(id, {
        ...(existingEvent ?? event),
        isRegistered: existingEvent?.isRegistered ?? false,
        isBookmarked: true,
      });
    }

    return [...eventsById.values()].sort(
      (first, second) => new Date(first.date) - new Date(second.date),
    );
  }, [myEventsQuery.data, bookmarksQuery.data]);

  const eventsByDate = useMemo(() => {
    const groupedEvents = new Map();

    for (const event of events) {
      const dateKey = getEventDateKey(event);

      if (!dateKey) {
        continue;
      }

      const eventsForDate = groupedEvents.get(dateKey) ?? [];
      eventsForDate.push(event);
      groupedEvents.set(dateKey, eventsForDate);
    }

    return groupedEvents;
  }, [events]);

  const calendarDays = useMemo(() => {
    const year = displayedMonth.getFullYear();
    const month = displayedMonth.getMonth();
    const firstDayOfMonth = new Date(year, month, 1);
    const firstVisibleDay = 1 - firstDayOfMonth.getDay();

    return Array.from({ length: 42 }, (_, index) => {
      return new Date(year, month, firstVisibleDay + index);
    });
  }, [displayedMonth]);

  const isLoading = myEventsQuery.isPending || bookmarksQuery.isPending;
  const hasNoEvents =
    myEventsQuery.isSuccess && bookmarksQuery.isSuccess && events.length === 0;

  function changeMonth(offset) {
    setDisplayedMonth(
      (currentMonth) =>
        new Date(
          currentMonth.getFullYear(),
          currentMonth.getMonth() + offset,
          1,
        ),
    );
  }

  function showCurrentMonth() {
    const today = new Date();
    setDisplayedMonth(new Date(today.getFullYear(), today.getMonth(), 1));
  }

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard calendar-page">
        <DashboardHomeButton />

        <header className="calendar-page__header">
          <h1>
            <Icon name="calendar" className="event-icon" />
            Calendar
          </h1>
          <p className="calendar-page__intro">
            Registered and bookmarked events, including private group events.
          </p>
        </header>

        <section className="calendar" aria-label="Event calendar">
          <div className="calendar__toolbar">
            <div className="calendar__month-navigation">
              <Button
                type="button"
                onClick={() => changeMonth(-1)}
                aria-label="Previous month"
              >
                <Icon name="chevronLeft" className="event-icon" />
                Previous
              </Button>

              <h2>
                {displayedMonth.toLocaleDateString(undefined, {
                  month: "long",
                  year: "numeric",
                })}
              </h2>

              <Button
                type="button"
                onClick={() => changeMonth(1)}
                aria-label="Next month"
              >
                <Icon name="chevronRight" className="event-icon" />
                Next
              </Button>
            </div>

            <Button type="button" onClick={showCurrentMonth}>
              <Icon name="calendar" className="event-icon" />
              Today
            </Button>
          </div>

          {isLoading && <Loader label="Loading your calendar..." />}

          {myEventsQuery.isError && (
            <div className="calendar__error" role="alert">
              <p>
                <Icon name="warning" className="event-icon" />
                Could not load your registered events:{" "}
                {myEventsQuery.error.message}
              </p>
              <Button
                className="query-retry-button"
                type="button"
                onClick={() => myEventsQuery.refetch()}
              >
                <Icon name="refresh" className="event-icon" />
                Retry
              </Button>
            </div>
          )}

          {bookmarksQuery.isError && (
            <div className="calendar__error" role="alert">
              <p>
                <Icon name="warning" className="event-icon" />
                Could not load your bookmarked events:{" "}
                {bookmarksQuery.error.message}
              </p>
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

          {hasNoEvents && (
            <p className="calendar__empty">
              <Icon name="calendar" className="event-icon" />
              You don’t have any registered or bookmarked events yet.
            </p>
          )}

          {!isLoading && (
            <div className="calendar__grid">
              {WEEKDAYS.map((weekday) => (
                <div className="calendar__weekday" key={weekday}>
                  {weekday}
                </div>
              ))}

              {calendarDays.map((day) => {
                const dateKey = getDateKey(day);
                const dayEvents = eventsByDate.get(dateKey) ?? [];
                const isOutsideMonth =
                  day.getMonth() !== displayedMonth.getMonth();

                return (
                  <section
                    className={[
                      "calendar__day",
                      isOutsideMonth && "calendar__day--outside",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    key={dateKey}
                    aria-label={day.toLocaleDateString()}
                  >
                    <time className="calendar__day-number" dateTime={dateKey}>
                      {day.getDate()}
                    </time>

                    <div className="calendar__day-events">
                      {dayEvents.map((event) => (
                        <Link
                          className="calendar__event"
                          key={event._id}
                          to={`/events/${event._id}`}
                          title={`${event.title} at ${formatEventTime(event.date)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <span className="calendar__event-time">
                            <Icon name="clock" className="event-icon" />
                            {formatEventTime(event.date)}
                          </span>
                          <span className="calendar__event-title">
                            <Icon name="ticket" className="event-icon" />
                            {event.title}
                          </span>

                          <span className="calendar__event-tags">
                            {event.isRegistered && (
                              <span className="calendar__tag">
                                <Icon name="check" className="event-icon" />
                                Registered
                              </span>
                            )}
                            {event.isBookmarked && (
                              <span className="calendar__tag">
                                <Icon name="bookmark" className="event-icon" />
                                Bookmarked
                              </span>
                            )}
                            {event.group?.isPrivate && (
                              <span className="calendar__tag">
                                <Icon name="lock" className="event-icon" />
                                Private group event
                              </span>
                            )}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
