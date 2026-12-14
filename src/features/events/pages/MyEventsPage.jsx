import Button from "@/components/common/Button.jsx";
import Loader from "@/components/common/Loader.jsx";
import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useQueryClient } from "@tanstack/react-query";
import { useMyEvents } from "@/features/events/hooks/useMyEvents";
import Sidebar from "@/components/layout/Sidebar";
import DashboardHomeButton from "@/components/layout/DashboardHomeButton";
import EventForm from "@/features/events/components/EventForm";
import Modal from "@/components/common/Modal";
import EventCard from "@/features/events/components/EventCard";
import ManageEventDocsCard from "@/features/events/components/ManageEventDocsCard";
import EventAdmissionCard from "@/features/events/components/EventAdmissionCard";
import Icon from "@/components/common/Icon.jsx";
import "@/styles/shared/Modal.css";
import "@/features/dashboard/styles/Sidebar.css";
import "@/features/events/styles/MyEventsPage.css";
import "@/styles/shared/Tabs.css";

export default function MyEventsPage() {
  const { user, loading: authLoading } = useAuth();
  const queryClient = useQueryClient();
  const [editingEvent, setEditingEvent] = useState(null);
  const [managingEventDocs, setManagingEventDocs] = useState(null);
  const [activeTab, setActiveTab] = useState("created");

  const {
    events,
    myEventsQuery,
    manageableEvents,
    manageableEventsQuery,
    deleteEvent,
    isDeletingEvent,
    invalidateEvents,
  } = useMyEvents();

  const showingCreated = activeTab === "created";

  const handleManageEventDocsClose = () => {
    setManagingEventDocs(null);
    invalidateEvents();
  };

  const [deletingEvent, setDeletingEvent] = useState(null);

  const requestDelete = (eventId) => {
    const event = events.created.find((item) => item._id === eventId);
    if (event) setDeletingEvent(event);
  };

  const confirmDelete = () => {
    if (!deletingEvent) return;

    deleteEvent(deletingEvent._id, {
      onSuccess: () => setDeletingEvent(null),
    });
  };

  const tabs = [
    { id: "created", label: `Created (${events.created.length})`, icon: "plus" },
    {
      id: "registered",
      label: `Registered (${events.registered.length})`,
      icon: "check",
    },
    {
      id: "manage-your",
      label: `Manage Your events (${manageableEvents.ownEvents.length})`,
      icon: "edit",
    },
    {
      id: "manage-group",
      label: `Manage Group Events (${manageableEvents.groupEvents.length})`,
      icon: "users",
    },
  ];

  const renderEventCards = (eventList, emptyText) => {
    if (myEventsQuery.isError && !myEventsQuery.data) return null;

    if (eventList.length === 0) {
      return <p className="my-events-page__empty">{emptyText}</p>;
    }

    return (
      <div className="my-events-page__grid">
        {eventList.map((event) => (
          <EventCard
            key={event._id}
            event={event}
            user={user}
            onEdit={showingCreated ? setEditingEvent : undefined}
            onDelete={showingCreated ? requestDelete : undefined}
            onManageEventDocs={
              showingCreated ? setManagingEventDocs : undefined
            }
          />
        ))}
      </div>
    );
  };

  const renderManageableList = (eventList, emptyText) => {
    if (manageableEventsQuery.isPending) {
      return <Loader label="Loading manageable events..." />;
    }

    if (manageableEventsQuery.error) {
      return (
        <p role="alert" className="my-events-page__status">
          Could not load events: {manageableEventsQuery.error.message}
        </p>
      );
    }

    if (eventList.length === 0)
      return <p className="my-events-page__empty">{emptyText}</p>;

    return (
      <div className="my-events-page__grid">
        {eventList.map((event) => (
          <EventAdmissionCard key={event._id} event={event} />
        ))}
      </div>
    );
  };

  const renderActivePanel = () => {
    switch (activeTab) {
      case "created":
        return renderEventCards(
          events.created,
          "You have not created any events yet.",
        );
      case "registered":
        return renderEventCards(
          events.registered,
          "You are not registered for any events yet.",
        );
      case "manage-your":
        return renderManageableList(
          manageableEvents.ownEvents,
          "You have no personal events to manage.",
        );
      case "manage-group":
        return renderManageableList(
          manageableEvents.groupEvents,
          "You have no group events to manage.",
        );
      default:
        return null;
    }
  };

  if (authLoading) {
    return <Loader className="loader--page" label="Loading..." />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (myEventsQuery.isPending) {
    return <Loader className="loader--page" label="Loading your events..." />;
  }

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard my-events-page">
        <DashboardHomeButton />

        <header className="my-events-page__header">
          <h1>
            <Icon name="ticket" className="event-icon" />
            Your Events
          </h1>
          <p className="my-events-page__intro">
            View the events you created, manage, or belong to.
          </p>
        </header>

        {myEventsQuery.isError && (
          <div className="my-events-page__status">
            <p role="alert">
              Could not load your events: {myEventsQuery.error.message}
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

        <div role="tablist" aria-label="Your events" className="tabs">
          {tabs.map((tab) => (
            <Button
              key={tab.id}
              id={`${tab.id}-tab`}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls="events-panel"
              className="tab"
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon name={tab.icon} className="event-icon" />
              {tab.label}
            </Button>
          ))}
        </div>

        <section
          id="events-panel"
          className="my-events-page__panel"
          role="tabpanel"
          aria-labelledby={`${activeTab}-tab`}
        >
          {renderActivePanel()}
        </section>

        <Modal
          isOpen={Boolean(editingEvent)}
          onClose={() => setEditingEvent(null)}
          title="Edit Event"
        >
          {editingEvent && (
            <EventForm
              event={editingEvent}
              isEditing={true}
              onClose={() => setEditingEvent(null)}
              onSuccess={async () => {
                await Promise.all([
                  queryClient.invalidateQueries({
                    queryKey: ["myEvents", user?._id],
                  }),
                  queryClient.invalidateQueries({ queryKey: ["events"] }),
                ]);
              }}
            />
          )}
        </Modal>

        <Modal
          isOpen={Boolean(managingEventDocs)}
          onClose={handleManageEventDocsClose}
          title="Manage Event Docs"
        >
          {managingEventDocs && (
            <ManageEventDocsCard event={managingEventDocs} />
          )}
        </Modal>

        <Modal
          isOpen={Boolean(deletingEvent)}
          onClose={() => {
            if (!isDeletingEvent) setDeletingEvent(null);
          }}
          title="Delete Event"
        >
          {deletingEvent && (
            <div className="delete-event-confirmation">
              <p className="delete-event-confirmation__message">
                Delete &quot;{deletingEvent.title}&quot;? This cannot be undone.
              </p>

              <div className="delete-event-confirmation__actions">
                <Button
                  type="button"
                  className="delete-event-confirmation__cancel"
                  onClick={() => setDeletingEvent(null)}
                  disabled={isDeletingEvent}
                >
                  <Icon name="close" className="event-icon" />
                  Cancel
                </Button>

                <Button
                  type="button"
                  className="delete-event-confirmation__confirm"
                  onClick={confirmDelete}
                  disabled={isDeletingEvent}
                >
                  {isDeletingEvent ? (
                    <Loader className="loader--inline" label="Deleting..." />
                  ) : (
                    <>
                      <Icon name="trash" className="event-icon" />
                      Delete event
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </Modal>
      </main>
    </div>
  );
}
