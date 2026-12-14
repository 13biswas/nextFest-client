import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { getGroup } from "@/services/groupService";
import {
  getJoinRequests,
  getMyJoinRequest,
} from "@/services/membershipService";
import { registerForEvent } from "@/services/eventService";

export function useGroupDetail(groupId) {
  const { user, token, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState("");

  const userId = user?._id;

  const groupQuery = useQuery({
    queryKey: ["groups", "detail", groupId, userId ?? "anonymous"],
    queryFn: () => getGroup(groupId, token),
    enabled: Boolean(groupId),
  });

  const group = groupQuery.data?.groupData ?? null;
  const groupEvents = groupQuery.data?.groupEventsData ?? [];

  const myJoinRequestQuery = useQuery({
    queryKey: ["groups", "my-join-requests", userId, groupId],
    queryFn: () => getMyJoinRequest(token, groupId),
    enabled: Boolean(token && userId && groupId),
  });

  const myJoinRequest = myJoinRequestQuery.data?.data?.[0] ?? null;

  const membership = userId
    ? group?.members?.find(
        (member) => (member.user?._id ?? member.user) === userId,
      )
    : undefined;

  const isMember = Boolean(membership);
  const isAdmin = Boolean(
    userId &&
    ((group?.owner?._id ?? group?.owner) === userId ||
      membership?.role === "admin"),
  );

  const joinRequestsQuery = useQuery({
    queryKey: ["groups", "join-requests", groupId],
    queryFn: () => getJoinRequests(token, groupId),
    enabled: Boolean(groupId && token && isAdmin),
  });

  const invalidateGroup = () =>
    queryClient.invalidateQueries({
      queryKey: ["groups", "detail", groupId],
    });

  const registerMutation = useMutation({
    mutationFn: (eventId) => registerForEvent(token, eventId),
    onSuccess: async (response) => {
      setMessage(response.message);

      await Promise.all([
        invalidateGroup(),
        queryClient.invalidateQueries({ queryKey: ["events"] }),
      ]);
    },
    onError: (error) => {
      setMessage(error.message);
    },
  });

  const handleRegister = (eventId) => {
    if (!isAuthenticated) {
      setMessage("Please log in to register for this event.");
      return;
    }

    setMessage("");
    registerMutation.mutate(eventId);
  };

  return {
    user,
    isAuthenticated,
    message,
    setMessage,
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
  };
}
