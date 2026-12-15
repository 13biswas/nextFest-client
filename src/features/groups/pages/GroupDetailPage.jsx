import Button from "@/components/common/Button.jsx";
import Loader from "@/components/common/Loader.jsx";
import Icon from "@/components/common/Icon.jsx";
import { useState } from "react";
import { useParams } from "react-router-dom";
import {
  getCloudinaryImageSrcSet,
  getCloudinaryImageUrl,
} from "@/shared/utils/cloudinaryImage.js";
import { useGroupDetail } from "@/features/groups/hooks/useGroupDetail";
import GroupAdminView from "@/features/groups/components/GroupAdminView";
import GroupMemberView from "@/features/groups/components/GroupMemberView";
import Modal from "@/components/common/Modal";
import EventForm from "@/features/events/components/EventForm";
import GroupForm from "@/features/groups/components/GroupForm";
import GroupEventCard from "@/features/groups/components/GroupEventCard";
import ManageGroupDocsCard from "@/features/groups/components/ManageGroupDocsCard";
import DashboardHomeButton from "@/components/layout/DashboardHomeButton.jsx";
import "@/styles/shared/Tabs.css";
import "@/features/groups/styles/GroupIcons.css";
import "@/features/groups/styles/GroupDetailPage.css";

export default function GroupDetailPage() {
  const { groupId } = useParams();
  const [activeTab, setActiveTab] = useState("details");

  const {
    user,
    isAuthenticated,
    message,
    groupQuery,
    group,
    groupEvents,
    myJoinRequestQuery,
    myJoinRequest,
    isMember,
    isAdmin,
    joinRequestsQuery,
    handleRegister,
    invalidateGroup,
  } = useGroupDetail(groupId);

  const [isCreateEventOpen, setIsCreateEventOpen] = useState(false);
  const [isEditGroupOpen, setIsEditGroupOpen] = useState(false);
  const [managingGroupDocs, setManagingGroupDocs] = useState(null);

  if (groupQuery.isPending) {
    return (
      <main className="group-detail group-detail--state">
        <Loader className="loader--page" label="Loading group..." />
      </main>
    );
  }

  if (groupQuery.isError && !group) {
    return (
      <main className="group-detail group-detail--state">
        <p role="alert">
          <Icon name="warning" className="group-icon" />
          {groupQuery.error.message}
        </p>
        <Button
          className="query-retry-button"
          type="button"
          onClick={() => groupQuery.refetch()}
        >
          <Icon name="refresh" className="group-icon" />
          Retry
        </Button>
      </main>
    );
  }

  const handleManageGroupDocsClose = () => {
    setManagingGroupDocs(null);

    invalidateGroup();
  };

  if (!group) {
    return (
      <main className="group-detail group-detail--state">
        <p>
          <Icon name="clapperboard" className="group-icon" />
          Group not found.
        </p>
      </main>
    );
  }

  const tabs = [
    { id: "details", label: "Group details and members" },
    { id: "events", label: `Group events (${groupEvents.length})` },
  ];

  let groupMemberContent;

  if (isAdmin) {
    if (joinRequestsQuery.isPending) {
      groupMemberContent = <Loader label="Loading join requests..." />;
    } else if (joinRequestsQuery.isError || !joinRequestsQuery.data) {
      groupMemberContent = (
        <div>
          <p role="alert">
            <Icon name="warning" className="group-icon" />
            {joinRequestsQuery.error.message}
          </p>
          <Button
            className="query-retry-button"
            type="button"
            onClick={() => joinRequestsQuery.refetch()}
          >
            <Icon name="refresh" className="group-icon" />
            Retry
          </Button>
        </div>
      );
    } else {
      groupMemberContent = (
        <GroupAdminView
          group={group}
          joinRequests={joinRequestsQuery.data?.data ?? []}
        />
      );
    }
  } else {
    if (myJoinRequestQuery.isPending) {
      groupMemberContent = <Loader label="Loading your join requests..." />;
    } else if (myJoinRequestQuery.isError) {
      groupMemberContent = (
        <div>
          <p role="alert">
            <Icon name="warning" className="group-icon" />
            {myJoinRequestQuery.error.message}
          </p>
          <Button
            className="query-retry-button"
            type="button"
            onClick={() => myJoinRequestQuery.refetch()}
          >
            <Icon name="refresh" className="group-icon" />
            Retry
          </Button>
        </div>
      );
    } else {
      groupMemberContent = (
        <GroupMemberView
          group={group}
          isMember={isMember}
          myJoinRequest={isAuthenticated ? myJoinRequest : null}
        />
      );
    }
  }

  return (
    <main className="group-detail">
      {message && (
        <p className="group-detail__notice" role="status">
          <Icon name="alert" className="group-icon" />
          {message}
        </p>
      )}

      {groupQuery.isError && (
        <p className="group-detail__notice" role="alert">
          <Icon name="warning" className="group-icon" />
          Could not refresh group details: {groupQuery.error.message}
        </p>
      )}
      {groupQuery.isFetching && (
        <p className="group-detail__notice">
          <Icon name="refresh" className="group-icon" />
          Updating group...
        </p>
      )}

      <header className="group-detail__header">
        {group.backgroundImageUrl && (
          <img
            className="group-detail__cover"
            src={getCloudinaryImageUrl(group.backgroundImageUrl, {
              width: 1280,
              height: 480,
              crop: "fill",
            })}
            srcSet={getCloudinaryImageSrcSet(
              group.backgroundImageUrl,
              [640, 960, 1280],
              { height: 480, crop: "fill" },
            )}
            sizes="100vw"
            alt=""
            decoding="async"
          />
        )}
        <div className="group-detail__identity">
          {group.logoUrl ? (
            <img
              className="group-detail__logo"
              src={getCloudinaryImageUrl(group.logoUrl, {
                width: 192,
                height: 192,
                crop: "fill",
              })}
              srcSet={getCloudinaryImageSrcSet(group.logoUrl, [96, 192, 288], {
                height: 192,
                crop: "fill",
              })}
              sizes="(max-width: 640px) 64px, 96px"
              alt={`${group.name} logo`}
              decoding="async"
            />
          ) : (
            <div
              className="group-detail__logo group-detail__logo--fallback"
              aria-hidden="true"
            >
              <Icon name="clapperboard" className="group-icon" />
            </div>
          )}
          <div className="group-detail__identity-content">
            <p className="group-detail__eyebrow">
              <Icon name="clapperboard" className="group-icon" />
              Community group
            </p>
            <h1>{group.name}</h1>
            <span className="group-detail__visibility">
              <Icon
                name={group.isPrivate ? "lock" : "users"}
                className="group-icon"
              />
              {group.isPrivate ? "Private group" : "Public group"}
            </span>
            <DashboardHomeButton />
          </div>
        </div>
      </header>

      <div
        className="tabs group-detail__tabs"
        role="tablist"
        aria-label={`${group.name} sections`}
      >
        {tabs.map((tab) => (
          <Button
            key={tab.id}
            id={`${tab.id}-tab`}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls="group-panel"
            className="tab"
            onClick={() => setActiveTab(tab.id)}
          >
            <Icon
              name={tab.id === "details" ? "clapperboard" : "calendar"}
              className="group-icon"
            />
            {tab.label}
          </Button>
        ))}
      </div>

      <section
        id="group-panel"
        className="group-detail__panel"
        role="tabpanel"
        aria-labelledby={`${activeTab}-tab`}
      >
        {activeTab === "details" ? (
          <>
            <div className="group-detail__description">
              <h2>
                <Icon name="file" className="group-icon" />
                About this Group
              </h2>
              <p>{group.description || "No description provided."}</p>
            </div>

            {isMember && group.documents?.length > 0 && (
              <section className="group-detail__documents">
                <h2>
                  <Icon name="file" className="group-icon" />
                  Group documents
                </h2>
                <ul className="group-detail__documents-list">
                  {group.documents.map((document) => (
                    <li key={document._id}>
                      <a
                        href={`${import.meta.env.VITE_BACKEND_API_URL || "http://localhost:3113/api"}/groups/${group._id}/documents/${document._id}/download`}
                      >
                        <Icon name="download" className="group-icon" />
                        Download {document.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {isAdmin && (
              <div className="group-detail__admin-actions">
                <Button
                  type="button"
                  onClick={() => setIsCreateEventOpen(true)}
                >
                  <Icon name="calendarPlus" className="group-icon" />
                  Create Group Event
                </Button>
                <Button
                  type="button"
                  onClick={() => setManagingGroupDocs(group)}
                >
                  <Icon name="file" className="group-icon" />
                  Manage Group Docs
                </Button>
                <Button type="button" onClick={() => setIsEditGroupOpen(true)}>
                  <Icon name="edit" className="group-icon" />
                  Edit Group
                </Button>
              </div>
            )}

            {groupMemberContent}
          </>
        ) : (
          <>
            <div className="group-detail__events-heading">
              <h2>
                <Icon name="calendar" className="group-icon" />
                Group events
              </h2>
              <p>Events organized by {group.name}.</p>
            </div>
            {groupEvents.length === 0 ? (
              <p className="group-detail__empty">
                <Icon name="calendar" className="group-icon" />
                No group events are available right now.
              </p>
            ) : (
              <div className="group-detail__events">
                {groupEvents.map((event) => (
                  <GroupEventCard
                    key={event._id}
                    event={event}
                    user={user}
                    isGroupMember={isMember}
                    isAuthenticated={isAuthenticated}
                    onRegister={handleRegister}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </section>

      <Modal
        isOpen={Boolean(managingGroupDocs)}
        onClose={handleManageGroupDocsClose}
        title="Manage Group Docs"
      >
        {managingGroupDocs && <ManageGroupDocsCard group={managingGroupDocs} />}
      </Modal>

      <Modal
        isOpen={isCreateEventOpen}
        onClose={() => setIsCreateEventOpen(false)}
        title={`Create Event for ${group.name}`}
      >
        <EventForm
          groupId={group._id}
          onClose={() => setIsCreateEventOpen(false)}
          onSuccess={() => setIsCreateEventOpen(false)}
        />
      </Modal>

      <Modal
        isOpen={isEditGroupOpen}
        onClose={() => setIsEditGroupOpen(false)}
        title={`Edit group: ${group.name}`}
      >
        <GroupForm
          group={group}
          isEditing={true}
          onClose={() => setIsEditGroupOpen(false)}
        />
      </Modal>
    </main>
  );
}
