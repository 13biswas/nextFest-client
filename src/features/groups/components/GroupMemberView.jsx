import Button from "@/components/common/Button.jsx";
import Loader from "@/components/common/Loader.jsx";
import Icon from "@/components/common/Icon.jsx";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { joinGroup, leaveGroup } from "@/services/membershipService";
import { useAuth } from "@/hooks/useAuth";

export default function GroupMemberView({ group, isMember, myJoinRequest }) {
  const { token, user } = useAuth();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState("");

  const status = myJoinRequest?.status ?? null;
  const hasPendingRequest = status === "pending";
  const canRequestToJoin =
    !isMember && (!myJoinRequest || status === "rejected");

  const refreshGroupData = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: ["groups", "detail", group._id],
      }),
      queryClient.invalidateQueries({
        queryKey: ["groups", "my-join-requests", user?._id, group._id],
      }),
      queryClient.invalidateQueries({ queryKey: ["groups"] }),
    ]);
  };

  const joinMutation = useMutation({
    mutationFn: () => joinGroup(token, group._id),
    onSuccess: async (response) => {
      setMessage(response.message);
      await refreshGroupData();
    },
    onError: (error) => {
      setMessage(error.message);
    },
  });

  const leaveMutation = useMutation({
    mutationFn: () => leaveGroup(token, group._id),
    onSuccess: async (response) => {
      setMessage(response.message);
      await refreshGroupData();
    },
    onError: (error) => {
      setMessage(error.message);
    },
  });

  return (
    <section className="group-detail__member-panel">
      <h2>
        <Icon name="users" className="group-icon" />
        Member view
      </h2>

      {canRequestToJoin && (
        <Button
          type="button"
          onClick={() => {
            setMessage("");
            joinMutation.mutate();
          }}
          disabled={joinMutation.isPending}
        >
          <Icon
            name={group.isPrivate ? "inbox" : "userPlus"}
            className="group-icon"
          />
          {joinMutation.isPending ? (
            <Loader className="loader--inline" label="Sending..." />
          ) : group.isPrivate ? (
            "Request to join"
          ) : (
            "Join group"
          )}
        </Button>
      )}

      {!isMember && hasPendingRequest && (
        <p className="group-detail__member-status group-detail__member-status--pending">
          <Icon name="clock" className="group-icon" />
          Join request status: {status.toUpperCase()}
        </p>
      )}

      {!isMember && status === "rejected" && (
        <p className="group-detail__member-status group-detail__member-status--rejected">
          <Icon name="warning" className="group-icon" />
          Your join request was rejected. You can request to join again.
        </p>
      )}

      {isMember && (
        <Button
          type="button"
          onClick={() => {
            setMessage("");
            leaveMutation.mutate();
          }}
          disabled={leaveMutation.isPending}
        >
          <Icon name="logOut" className="group-icon" />
          {leaveMutation.isPending ? (
            <Loader className="loader--inline" label="Leaving..." />
          ) : (
            "Leave group"
          )}
        </Button>
      )}

      {message && (
        <p className="group-detail__member-message" role="status">
          <Icon name="alert" className="group-icon" />
          {message}
        </p>
      )}
    </section>
  );
}
