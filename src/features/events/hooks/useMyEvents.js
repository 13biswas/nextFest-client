import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import {
  getMyEvents,
  getManageableEvents,
  registerForEvent,
  deleteEvent,
} from "@/services/eventService";
import toast from "react-hot-toast";

export function useMyEvents() {
  const { user, token } = useAuth();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState("");

  const myEventsQuery = useQuery({
    queryKey: ["myEvents", user?._id, token],
    queryFn: () => getMyEvents(token),
    enabled: Boolean(user && token),
  });

  const events = myEventsQuery.data?.data ?? {
    created: [],
    registered: [],
  };

  const manageableEventsQuery = useQuery({
    queryKey: ["manageableEvents", user?._id, token],
    queryFn: () => getManageableEvents(token),
    enabled: Boolean(user && token),
  });

  const manageableEvents = manageableEventsQuery.data?.data ?? {
    ownEvents: [],
    groupEvents: [],
  };

  const invalidateEvents = () =>
    Promise.all([
      queryClient.invalidateQueries({
        queryKey: ["myEvents", user?._id],
      }),
      queryClient.invalidateQueries({
        queryKey: ["manageableEvents", user?._id],
      }),
      queryClient.invalidateQueries({
        queryKey: ["events"],
      }),
    ]);

  const registerMutation = useMutation({
    mutationFn: (eventId) => registerForEvent(token, eventId),
    onSuccess: async (response) => {
      setMessage(response.message);
      await invalidateEvents();
    },
    onError: (error) => {
      setMessage(error.message);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (eventId) => deleteEvent(token, eventId),
    onSuccess: async (response) => {
      toast.success(response.message || "Event deleted successfully.");
      await invalidateEvents();
    },
    onError: (error) => {
      toast.error(error.message || "Could not delete the event.");
    },
  });

  const handleRegister = (eventId) => {
    setMessage("");
    registerMutation.mutate(eventId);
  };

  return {
    events,
    myEventsQuery,
    manageableEvents,
    manageableEventsQuery,
    message,
    setMessage,
    handleRegister,
    deleteEvent: deleteMutation.mutate,
    isDeletingEvent: deleteMutation.isPending,
    invalidateEvents,
  };
}
