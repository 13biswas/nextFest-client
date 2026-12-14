const API = import.meta.env.VITE_BACKEND_API_URL || "http://localhost:3113/api";

async function handleResponse(res) {
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(data?.message || "Request failed");
  }

  return data;
}

export async function createEvent(token, eventData) {
  const res = await fetch(`${API}/events`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: eventData,
  });

  return handleResponse(res);
}

export async function getAllEvents({
  page = 1,
  limit = 10,
  mode = "",
  category = "",
  location = "",
  nearLat,
  nearLon,
  radiusKm,
} = {}) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (mode) params.set("mode", mode);
  if (category) params.set("category", category);
  if (location.trim()) params.set("location", location.trim());

  if (
    nearLat !== undefined &&
    nearLon !== undefined &&
    radiusKm !== undefined
  ) {
    params.set("nearLat", String(nearLat));
    params.set("nearLon", String(nearLon));
    params.set("radiusKm", String(radiusKm));
  }

  const res = await fetch(`${API}/events?${params}`);
  return handleResponse(res);
}

export async function getEvent(eventId) {
  const res = await fetch(`${API}/events/${eventId}`);
  return handleResponse(res);
}

export async function getRelatedEvents(eventId) {
  const res = await fetch(`${API}/events/${eventId}/related`);
  return handleResponse(res);
}

export async function getRecommendedEvents(token) {
  const res = await fetch(`${API}/events/recommended`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return handleResponse(res);
}

export async function getMyEventReaction(token, eventId) {
  const res = await fetch(`${API}/events/${eventId}/reaction`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return handleResponse(res);
}

export async function setEventReaction(token, eventId, reaction) {
  const res = await fetch(`${API}/events/${eventId}/reaction`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ reaction }),
  });

  return handleResponse(res);
}

export async function getManageableEvents(token) {
  const res = await fetch(`${API}/events/manage-attendance`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return handleResponse(res);
}

export async function checkInAttendee(token, eventId, voucherCode) {
  const res = await fetch(`${API}/events/${eventId}/check-in`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ voucherCode }),
  });

  return handleResponse(res);
}

export async function getMyEvents(token) {
  const res = await fetch(`${API}/events/myEvents`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return handleResponse(res);
}

export async function updateEvent(token, eventId, eventData) {
  const res = await fetch(`${API}/events/${eventId}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: eventData,
  });

  return handleResponse(res);
}

export async function registerForEvent(token, eventId, registrationData) {
  const res = await fetch(`${API}/events/${eventId}/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(registrationData),
  });

  return handleResponse(res);
}

export async function getPaymentStatus(token, sessionId) {
  const res = await fetch(
    `${API}/events/payment/status?session_id=${encodeURIComponent(sessionId)}`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  return handleResponse(res);
}

export async function cancelPendingRegistration(token, sessionId) {
  const res = await fetch(`${API}/events/payment/cancel`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ sessionId }),
  });
  return handleResponse(res);
}

export async function deleteEvent(token, eventId) {
  const res = await fetch(`${API}/events/${eventId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return handleResponse(res);
}

export async function uploadEventDocuments(token, eventId, files) {
  const formData = new FormData();

  for (const file of files) {
    formData.append("documents", file);
  }

  const res = await fetch(`${API}/events/${eventId}/documents`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  return handleResponse(res);
}

export async function replaceEventDocument(token, eventId, documentId, file) {
  const formData = new FormData();
  formData.append("document", file);

  const res = await fetch(`${API}/events/${eventId}/documents/${documentId}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  return handleResponse(res);
}

export async function deleteEventDocument(token, eventId, documentId) {
  const res = await fetch(`${API}/events/${eventId}/documents/${documentId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return handleResponse(res);
}
