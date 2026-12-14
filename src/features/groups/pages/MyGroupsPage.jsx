import toast from "react-hot-toast";
import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getMyGroups } from "@/services/groupService";
import { deleteGroup } from "@/services/groupService";
import Sidebar from "@/components/layout/Sidebar";
import DashboardHomeButton from "@/components/layout/DashboardHomeButton";
import Modal from "@/components/common/Modal";
import Button from "@/components/common/Button.jsx";
import Loader from "@/components/common/Loader.jsx";
import Icon from "@/components/common/Icon.jsx";
import GroupCard from "@/features/groups/components/GroupCard";
import "@/styles/shared/Modal.css";
import "@/styles/shared/Tabs.css";
import "@/features/groups/styles/GroupIcons.css";
import "@/features/groups/styles/MyGroupsPage.css";
import "@/features/dashboard/styles/Sidebar.css";

export default function MyGroupsPage() {
  const queryClient = useQueryClient();
  const { user, token, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState("created");
  const [deletingGroup, setDeletingGroup] = useState(null);

  const myGroupsQuery = useQuery({
    queryKey: ["myGroups", user?._id, token],
    queryFn: () => getMyGroups(token),
    enabled: Boolean(user && token && !authLoading),
  });

  const groups = myGroupsQuery.data?.data ?? {};
  const createdGroups = groups.created ?? [];
  const adminGroups = groups.isAdminOf ?? [];
  const memberGroups = groups.memberOf ?? [];

  const deleteGroupMutation = useMutation({
    mutationFn: (groupId) => deleteGroup(token, groupId),
    onSuccess: async (response) => {
      toast.success(response.message || "Group deleted successfully.");
      setDeletingGroup(null);

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["myGroups", user?._id],
        }),
        queryClient.invalidateQueries({
          queryKey: ["groups"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["events"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["myEvents"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["manageableEvents"],
        }),
      ]);
    },
    onError: (error) => {
      toast.error(error.message || "Could not delete the group.");
    },
  });

  const confirmDeleteGroup = () => {
    if (!deletingGroup) return;

    deleteGroupMutation.mutate(deletingGroup._id);
  };

  const tabs = [
    {
      id: "created",
      label: `Created (${createdGroups.length})`,
      icon: "building",
    },
    {
      id: "admin",
      label: `Admin of (${adminGroups.length})`,
      icon: "settings",
    },
    {
      id: "member",
      label: `Member of (${memberGroups.length})`,
      icon: "users",
    },
  ];

  const renderGroupCards = (groupList, emptyText) => {
    if (myGroupsQuery.isError && !myGroupsQuery.data) {
      return (
        <div className="my-groups-page__status">
          <p role="alert">
            <Icon name="warning" className="group-icon" />
            Could not load your groups: {myGroupsQuery.error.message}
          </p>
          <Button
            className="query-retry-button"
            type="button"
            onClick={() => myGroupsQuery.refetch()}
          >
            <Icon name="refresh" className="group-icon" />
            Retry
          </Button>
        </div>
      );
    }

    if (groupList.length === 0) {
      return (
        <p className="my-groups-page__empty">
          <Icon name="clapperboard" className="group-icon" />
          {emptyText}
        </p>
      );
    }

    return (
      <div className="my-groups-page__grid">
        {groupList.map((group) => (
          <GroupCard
            key={group._id}
            group={group}
            currentUserId={user._id}
            onDelete={setDeletingGroup}
          />
        ))}
      </div>
    );
  };

  const renderActivePanel = () => {
    switch (activeTab) {
      case "created":
        return renderGroupCards(
          createdGroups,
          "You haven’t created any groups yet.",
        );
      case "admin":
        return renderGroupCards(
          adminGroups,
          "You aren’t an admin of any other groups yet.",
        );
      case "member":
        return renderGroupCards(
          memberGroups,
          "You aren’t a member of any other groups yet.",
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

  if (myGroupsQuery.isPending) {
    return <Loader className="loader--page" label="Loading your groups..." />;
  }

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard my-groups-page">
        <DashboardHomeButton />

        <header className="my-groups-page__header">
          <h1>
            <Icon name="clapperboard" className="group-icon" />
            Your groups
          </h1>
          <p className="my-groups-page__intro">
            View the groups you created, manage, or belong to.
          </p>
        </header>

        {(myGroupsQuery.isError || myGroupsQuery.isFetching) && (
          <section className="my-groups-page__status" aria-live="polite">
            {myGroupsQuery.isError && myGroupsQuery.data && (
              <p role="alert">
                <Icon name="warning" className="group-icon" />
                Could not refresh your groups: {myGroupsQuery.error.message}
              </p>
            )}
            {myGroupsQuery.isFetching && myGroupsQuery.data && (
              <p>
                <Icon name="refresh" className="group-icon" />
                Updating your groups...
              </p>
            )}
          </section>
        )}

        <div role="tablist" aria-label="Your groups" className="tabs">
          {tabs.map((tab) => (
            <Button
              key={tab.id}
              id={`${tab.id}-tab`}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls="groups-panel"
              className="tab"
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon name={tab.icon} className="group-icon" />
              {tab.label}
            </Button>
          ))}
        </div>

        <section
          id="groups-panel"
          className="my-groups-page__panel"
          role="tabpanel"
          aria-labelledby={`${activeTab}-tab`}
        >
          {renderActivePanel()}
        </section>

        <Modal
          isOpen={Boolean(deletingGroup)}
          onClose={() => {
            if (!deleteGroupMutation.isPending) {
              setDeletingGroup(null);
            }
          }}
          title="Delete group"
        >
          {deletingGroup && (
            <div className="delete-group-confirmation">
              <p className="delete-group-confirmation__message">
                Delete &quot;{deletingGroup.name}&quot; and all its group
                events, registrations, images, and documents? This cannot be
                undone.
              </p>

              <div className="delete-group-confirmation__actions">
                <Button
                  type="button"
                  className="delete-group-confirmation__cancel"
                  onClick={() => setDeletingGroup(null)}
                  disabled={deleteGroupMutation.isPending}
                >
                  <Icon name="close" className="group-icon" />
                  Cancel
                </Button>

                <Button
                  type="button"
                  className="delete-group-confirmation__confirm"
                  onClick={confirmDeleteGroup}
                  disabled={deleteGroupMutation.isPending}
                >
                  {deleteGroupMutation.isPending ? (
                    <Loader className="loader--inline" label="Deleting..." />
                  ) : (
                    <>
                      <Icon name="trash" className="group-icon" />
                      Delete group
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
