const API = import.meta.env.VITE_BACKEND_API_URL || "http://localhost:3113/api";

async function handleResponse(response) {
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || "Request failed");
  }

  return data;
}

export async function getMyBookmarks(token) {
  return handleResponse(
    await fetch(`${API}/users/bookmarks`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
  );
}

export async function addBookmark(token, eventId) {
  return handleResponse(
    await fetch(`${API}/users/bookmarks/${eventId}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
  );
}

export async function removeBookmark(token, eventId) {
  return handleResponse(
    await fetch(`${API}/users/bookmarks/${eventId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
  );
}
