import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Button from "@/components/common/Button.jsx";
import Icon from "@/components/common/Icon.jsx";
import { useAuth } from "@/hooks/useAuth";
import {
  demoteGroupMember,
  promoteGroupMember,
} from "@/services/membershipService";
import JoinRequestList from "@/features/groups/components/JoinRequestList";

export default function GroupAdminView({ group, joinRequests }) {
  const [activeTab, setActiveTab] = useState("members");
  const [message, setMessage] = useState("");
  const { token, user } = useAuth();
  const queryClient = useQueryClient();

  const roleMutation = useMutation({
    mutationFn: ({ memberId, nextRole }) =>
      nextRole === "admin"
        ? promoteGroupMember(token, group._id, memberId)
        : demoteGroupMember(token, group._id, memberId),
    onSuccess: async (response) => {
      setMessage(response.message || "Member role updated");

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["groups", "detail", group._id],
        }),
        queryClient.invalidateQueries({
          queryKey: ["groups"],
        }),
      ]);
    },
    onError: (error) => {
      setMessage(error.message);
    },
  });

  const tabs = [
    {
      id: "members",
      label: `Members (${group.members?.length ?? 0})`,
      icon: "users",
    },
    {
      id: "requests",
      label: `Join requests (${joinRequests?.length ?? 0})`,
      icon: "inbox",
    },
  ];

  function handleRoleChange(member) {
    setMessage("");

    const memberId = (member.user?._id ?? member.user).toString();

    if (member.role === "admin") {
      roleMutation.mutate({
        memberId,
        nextRole: "member",
      });
    } else {
      roleMutation.mutate({
        memberId,
        nextRole: "admin",
      });
    }
  }

  let renderMemberShipChangeSection = (member) => {
    const memberUserId = (member.user?._id ?? member.user)?.toString();
    const currentUserId = user?._id?.toString();
    const ownerUserId = (group.owner?._id ?? group.owner)?.toString();

    if (memberUserId === currentUserId) {
      return <p>You cannot change your own role</p>;
    } else if (memberUserId === ownerUserId) {
      return <p>The group owner's role cannot be changed</p>;
    } else {
      return (
        <Button type="button" onClick={() => handleRoleChange(member)}>
          {roleMutation.isPending && "Updating..."}
          {!roleMutation.isPending &&
            member.role === "admin" &&
            "Demote to member"}
          {!roleMutation.isPending &&
            member.role !== "admin" &&
            "Promote to admin"}
        </Button>
      );
    }
  };

  return (
    <section className="group-detail__member-panel">
      <h2>
        <Icon name="settings" className="group-icon" />
        Admin View
      </h2>

      <p>
        <Icon name="check" className="group-icon" />
        You manage this group.
      </p>

      <div
        className="group-admin-view__tabs"
        role="tablist"
        aria-label="Group administration"
      >
        {tabs.map((tab) => (
          <Button
            key={tab.id}
            id={`group-admin-${group._id}-${tab.id}-tab`}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`group-admin-${group._id}-panel`}
            className="group-admin-view__tab"
            onClick={() => setActiveTab(tab.id)}
          >
            <Icon name={tab.icon} className="group-icon" />
            {tab.label}
          </Button>
        ))}
      </div>

      <section
        id={`group-admin-${group._id}-panel`}
        className="group-admin-view__panel"
        role="tabpanel"
        aria-labelledby={`group-admin-${group._id}-${activeTab}-tab`}
      >
        {activeTab === "members" ? (
          <>
            <h3>
              <Icon name="users" className="group-icon" />
              Members
            </h3>

            {message && <p role="status">{message}</p>}

            {group.members?.length > 0 && (
              <div className="group-detail__members">
                {group.members.map((member) => (
                  <div
                    className="group-detail__member"
                    key={member.user?._id ?? member.user}
                  >
                    <div className="group-detail__member-info">
                      <p>
                        <Icon name="user" className="group-icon" />
                        {member.user?.name || "Member"}:{" "}
                        <strong>{member.role?.toUpperCase()}</strong>
                      </p>
                    </div>

                    <div className="group-detail__member-actions">
                      {renderMemberShipChangeSection(member)}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!group.members?.length && (
              <p>
                <Icon name="users" className="group-icon" />
                No members to display.
              </p>
            )}
          </>
        ) : (
          <JoinRequestList groupId={group._id} joinRequests={joinRequests} />
        )}
      </section>
    </section>
  );
}
