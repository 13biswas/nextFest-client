import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import {
  getEvent,
  getMyEventReaction,
  getRelatedEvents,
  registerForEvent,
  setEventReaction,
} from "@/services/eventService";
import { getMyGroupMembership } from "@/services/membershipService";

export function useEventDetail(eventId) {
  const queryClient = useQueryClient();
  const { user, token, isAuthenticated } = useAuth();
  const [message, setMessage] = useState("");

  const eventQuery = useQuery({
    queryKey: ["event", eventId],
    queryFn: () => getEvent(eventId),
    enabled: Boolean(eventId),
  });

  const event = eventQuery.data?.data;

  const groupId = event?.group?._id ?? event?.group;
  const isPrivateGroupEvent = Boolean(event?.group?.isPrivate);

  const privateGroupMembershipQuery = useQuery({
    queryKey: ["group-membership", groupId, user?._id],
    queryFn: () => getMyGroupMembership(token, groupId),
    enabled: Boolean(
      event && isPrivateGroupEvent && isAuthenticated && token && groupId,
    ),
  });

  const relatedQuery = useQuery({
    queryKey: ["related-events", eventId],
    queryFn: () => getRelatedEvents(eventId),
    enabled: Boolean(event),
  });

  const reactionQuery = useQuery({
    queryKey: ["event-reaction", eventId, user?._id],
    queryFn: () => getMyEventReaction(token, eventId),
    enabled: Boolean(event && isAuthenticated && token),
  });

  const registerMutation = useMutation({
    mutationFn: (registrationData) =>
      registerForEvent(token, eventId, registrationData),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["event", eventId] }),
        queryClient.invalidateQueries({ queryKey: ["events"] }),
      ]);
    },
  });

  const reactionMutation = useMutation({
    mutationFn: (reaction) => setEventReaction(token, eventId, reaction),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["event", eventId] }),
        queryClient.invalidateQueries({
          queryKey: ["event-reaction", eventId],
        }),
      ]);
    },
    onError: (error) => setMessage(error.message),
  });

  return {
    user,
    token,
    isAuthenticated,
    isPrivateGroupEvent,
    message,
    setMessage,
    event,
    eventQuery,
    relatedQuery,
    reactionQuery,
    registerMutation,
    privateGroupMembershipQuery,
    reactionMutation,
  };
}
