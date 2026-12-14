import Button from "@/components/common/Button.jsx";
import Loader from "@/components/common/Loader.jsx";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { getDashboardJoinRequestPreviews } from "@/services/membershipService";
import DashboardIcon from "@/features/dashboard/components/DashboardIcon.jsx";
import "@/features/dashboard/styles/JoinRequestPreviews.css";
import "@/styles/shared/GoToLink.css";

function RequestCards({ requests, kind }) {
  if (requests.length === 0) {
    return (
      <p>
        {kind === "sent"
          ? "You haven’t sent any join requests yet."
          : "There are no pending requests for your groups."}
      </p>
    );
  }

  return (
    <div className="join-request-previews__list">
      {requests.map((request) => (
        <article className="join-request-preview" key={request._id}>
          <div>
            <h3>
              <DashboardIcon name="users" className="dashboard-icon" />
              {request.group?.name || "Group"}
            </h3>

            {kind === "sent" ? (
              <p>
                <DashboardIcon name="send" className="dashboard-icon" />
                Status: <strong>{request.status}</strong>
              </p>
            ) : (
              <p>
                <DashboardIcon name="user" className="dashboard-icon" />
                Request from{" "}
                <strong>{request.user?.name || "Unknown user"}</strong>
                {request.user?.email ? ` (${request.user.email})` : ""}
              </p>
            )}

            <time dateTime={request.createdAt}>
              <DashboardIcon name="clock" className="dashboard-icon" />
              {new Date(request.createdAt).toLocaleString()}
            </time>
          </div>

          {request.group?._id ? (
            <Link
              to={`/groups/${request.group._id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="go-to-link"
            >
              {kind === "sent"
                ? request.status === "pending"
                  ? "View request"
                  : "Go to group"
                : "Review requests"}
            </Link>
          ) : (
            <span className="join-request-preview__unavailable">
              <DashboardIcon name="alert" className="dashboard-icon" />
              Group unavailable
            </span>
          )}
        </article>
      ))}
    </div>
  );
}

export default function JoinRequestPreviews() {
  const { user, token } = useAuth();
  const [activeTab, setActiveTab] = useState("sent");

  const previewsQuery = useQuery({
    queryKey: ["dashboard", "join-request-previews", user?._id],
    queryFn: () => getDashboardJoinRequestPreviews(token),
    enabled: Boolean(user && token),
  });

  const sent = previewsQuery.data?.data?.sent ?? [];
  const received = previewsQuery.data?.data?.received ?? [];

  const tabs = [
    {
      id: "sent",
      label: `Requests you sent (${sent.length})`,
    },
    {
      id: "received",
      label: `Requests for your groups (${received.length})`,
    },
  ];

  return (
    <section
      className="join-request-previews"
      aria-labelledby="join-request-previews-title"
    >
      <p className="dashboard__eyebrow">
        <DashboardIcon name="users" className="dashboard-icon" />
        Group activity
      </p>
      <h2 id="join-request-previews-title">
        <DashboardIcon name="inbox" className="dashboard-icon" />
        Join requests
      </h2>

      {previewsQuery.isPending && <Loader label="Loading join requests..." />}

      {previewsQuery.isError && (
        <div role="alert">
          <p>
            <DashboardIcon name="alert" className="dashboard-icon" />
            Could not load join requests: {previewsQuery.error.message}
          </p>
          <Button
            className="query-retry-button"
            type="button"
            onClick={() => previewsQuery.refetch()}
          >
            <DashboardIcon name="refresh" className="dashboard-icon" />
            Retry
          </Button>
        </div>
      )}

      {previewsQuery.isSuccess && (
        <>
          <div
            className="join-request-previews__tabs"
            role="tablist"
            aria-label="Join requests"
          >
            {tabs.map((tab) => (
              <Button
                key={tab.id}
                id={`${tab.id}-requests-tab`}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                aria-controls="join-requests-panel"
                className="join-request-previews__tab"
                onClick={() => setActiveTab(tab.id)}
              >
                <DashboardIcon
                  name={tab.id === "sent" ? "send" : "inbox"}
                  className="dashboard-icon"
                />
                {tab.label}
              </Button>
            ))}
          </div>

          <section
            id="join-requests-panel"
            role="tabpanel"
            aria-labelledby={
              activeTab === "sent"
                ? "sent-requests-tab"
                : "received-requests-tab"
            }
            className="join-request-previews__panel"
          >
            {activeTab === "sent" ? (
              <RequestCards requests={sent} kind="sent" />
            ) : (
              <RequestCards requests={received} kind="received" />
            )}
          </section>
        </>
      )}
    </section>
  );
}
