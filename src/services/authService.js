const API = import.meta.env.VITE_BACKEND_API_URL || "http://localhost:3113/api";

async function handleResponse(res) {
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.message || "Request failed");
  }
  return data;
}

export async function signupUser({ name, email, password }) {
  const res = await fetch(`${API}/auth/signup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name, email, password }),
  });

  const data = await handleResponse(res);
  return data;
}

export async function loginUser({ email, password }) {
  const res = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  const data = await handleResponse(res);
  return data;
}

export async function logoutUser(token) {
  const res = await fetch(`${API}/auth/logout`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (res.status === 401) {
    return;
  }

  await handleResponse(res);
}

export async function googleAuth({ mode, credential }) {
  const endpoint = mode === "signup" ? "google-signup" : "google-login";

  const res = await fetch(`${API}/auth/${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ credential }),
  });

  return handleResponse(res);
}

export async function requestEmailVerification(token) {
  const res = await fetch(`${API}/auth/request-verification`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  return handleResponse(res);
}

export async function requestPasswordReset(email) {
  const res = await fetch(`${API}/auth/forgot-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });

  return handleResponse(res);
}

export async function resetPassword({ token, password }) {
  const res = await fetch(`${API}/auth/reset-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, password }),
  });

  return handleResponse(res);
}

export async function changePassword(token, { currentPassword, newPassword }) {
  const res = await fetch(`${API}/auth/change-password`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ currentPassword, newPassword }),
  });

  return handleResponse(res);
}

export async function getCurrentUser(token) {
  const res = await fetch(`${API}/users/me`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  const data = await handleResponse(res);
  return data.userData;
}

export async function updateCurrentUser(token, profileData) {
  const res = await fetch(`${API}/users/me`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(profileData),
  });

  const data = await handleResponse(res);
  return data.updatedUserData;
}

export async function uploadProfileImage(token, file) {
  const formData = new FormData();
  formData.append("profileImage", file);

  const res = await fetch(`${API}/users/me/profile-image`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await handleResponse(res);
  return data.updatedUserData;
}

export function saveAuthSession(token, user) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}

export function clearAuthSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

export function getStoredToken() {
  return localStorage.getItem("token");
}

export function getStoredUser() {
  const stored = localStorage.getItem("user");

  if (!stored || stored === "undefined" || stored === "null") {
    return null;
  }

  try {
    return JSON.parse(stored);
  } catch {
    localStorage.removeItem("user");
    return null;
  }
}
