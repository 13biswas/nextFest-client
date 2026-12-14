const API = import.meta.env.VITE_BACKEND_API_URL || "http://localhost:3113/api";

async function handleResponse(res) {
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(data?.message || "Request failed");
  }

  return data;
}

export async function joinGroup(token, groupId) {
  return handleResponse(
    await fetch(`${API}/memberships/${groupId}/join`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    }),
  );
}

export async function leaveGroup(token, groupId) {
  return handleResponse(
    await fetch(`${API}/memberships/${groupId}/leave`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    }),
  );
}

export async function getJoinRequests(token, groupId) {
  return handleResponse(
    await fetch(`${API}/memberships/${groupId}/requests`, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    }),
  );
}

export async function getMyJoinRequest(token, groupId) {
  return handleResponse(
    await fetch(`${API}/memberships/${groupId}/my-request`, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    }),
  );
}

export async function getDashboardJoinRequestPreviews(token) {
  return handleResponse(
    await fetch(`${API}/memberships/dashboard/requests`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
  );
}

export async function getMyGroupMembership(token, groupId) {
  return handleResponse(
    await fetch(`${API}/memberships/${groupId}/membership`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
  );
}

export async function reviewJoinRequest(token, groupId, requestId, status) {
  return handleResponse(
    await fetch(`${API}/memberships/${groupId}/requests/${requestId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    }),
  );
}

export async function promoteGroupMember(token, groupId, userId) {
  return handleResponse(
    await fetch(`${API}/memberships/${groupId}/promote/${userId}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
  );
}

export async function demoteGroupMember(token, groupId, userId) {
  return handleResponse(
    await fetch(`${API}/memberships/${groupId}/demote/${userId}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
  );
}
