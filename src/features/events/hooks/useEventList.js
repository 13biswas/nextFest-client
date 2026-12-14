import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { getAllEvents, registerForEvent } from "@/services/eventService";

export function useEventList() {
  const queryClient = useQueryClient();
  const { user, token, isAuthenticated } = useAuth();

  const [page, setPage] = useState(1);
  const [message, setMessage] = useState("");
  const [filters, setFilters] = useState({
    mode: "",
    category: "",
    location: "",
  });
  const [nearby, setNearby] = useState({
    coordinates: null,
    radiusKm: 10,
  });
  const [appliedNearby, setAppliedNearby] = useState({
    coordinates: null,
    radiusKm: 10,
  });

  const limit = 10;
  const queryFilters = {
    ...filters,
    location: filters.location.trim(),
  };
  const nearbyFilters = appliedNearby.coordinates
    ? {
        nearLat: appliedNearby.coordinates.latitude,
        nearLon: appliedNearby.coordinates.longitude,
        radiusKm: appliedNearby.radiusKm,
      }
    : {};

  const eventsQuery = useQuery({
    queryKey: ["events", { page, limit, ...queryFilters, ...nearbyFilters }],
    queryFn: () =>
      getAllEvents({
        page,
        limit,
        ...queryFilters,
        ...nearbyFilters,
      }),
  });

  const registerMutation = useMutation({
    mutationFn: (eventId) => registerForEvent(token, eventId),
    onSuccess: (response) => {
      setMessage(response.message);
      return queryClient.invalidateQueries({ queryKey: ["events"] });
    },
    onError: (error) => {
      setMessage(error.message);
    },
  });

  const events = eventsQuery.data?.data ?? [];
  const pagination = eventsQuery.data?.pagination ?? null;

  const updateFilter = (name, value) => {
    setPage(1);
    setFilters((current) => ({ ...current, [name]: value }));
  };

  const applyNearby = () => {
    setPage(1);
    setAppliedNearby(nearby);
  };

  const clearNearby = () => {
    setPage(1);
    setNearby((current) => ({ ...current, coordinates: null }));
    setAppliedNearby({ coordinates: null, radiusKm: 10 });
  };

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
    page,
    setPage,
    message,
    filters,
    nearby,
    setNearby,
    applyNearby,
    clearNearby,
    updateFilter,
    eventsQuery,
    events,
    pagination,
    handleRegister,
  };
}
