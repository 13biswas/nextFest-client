const API = import.meta.env.VITE_BACKEND_API_URL || "http://localhost:3113/api";

async function handleResponse(res) {
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(data?.message || "Request failed");
  }

  return data;
}

export async function createGroup(token, groupData) {
  return handleResponse(
    await fetch(`${API}/groups`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: groupData,
    }),
  );
}

export async function getGroups({ page = 1, limit = 10, search = "" } = {}) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (search.trim()) {
    params.set("search", search.trim());
  }

  return handleResponse(await fetch(`${API}/groups?${params}`));
}

export async function getMyGroups(token) {
  const res = await fetch(`${API}/groups/myGroups`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return handleResponse(res);
}

export async function getGroup(groupId, token) {
  return handleResponse(
    await fetch(`${API}/groups/${groupId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
  );
}

export async function updateGroup(token, groupData, groupId) {
  return handleResponse(
    await fetch(`${API}/groups/${groupId}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: groupData,
    }),
  );
}

export async function uploadGroupDocuments(token, groupId, files) {
  const formData = new FormData();

  for (const file of files) {
    formData.append("documents", file);
  }

  const res = await fetch(`${API}/groups/${groupId}/documents`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  return handleResponse(res);
}

export async function replaceGroupDocument(token, groupId, documentId, file) {
  const formData = new FormData();
  formData.append("document", file);

  const res = await fetch(`${API}/groups/${groupId}/documents/${documentId}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  return handleResponse(res);
}

export async function deleteGroupDocument(token, groupId, documentId) {
  const res = await fetch(`${API}/groups/${groupId}/documents/${documentId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return handleResponse(res);
}

export async function deleteGroup(token, groupId) {
  const res = await fetch(`${API}/groups/${groupId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return handleResponse(res);
}
