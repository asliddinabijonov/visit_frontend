const API_BASE = "/api";
const ACCESS_TOKEN_KEY = "visit-access-token";
const REFRESH_TOKEN_KEY = "visit-refresh-token";
const AUTH_USERNAME_KEY = "visit-auth-username";
const SESSION_EXPIRES_AT_KEY = "visit-session-expires-at";
const AUTO_LOGOUT_MINUTES = 30;

async function parseResponseBody(response) {
  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    throw new Error("Server noto'g'ri javob qaytardi.");
  }
}

async function request(path) {
  const response = await fetch(`${API_BASE}${path}`);

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }

  return parseResponseBody(response);
}

export function fetchRegions() {
  return request("/viloyatlar/");
}

export function fetchRegionFull(id) {
  return request(`/viloyatlar/${id}/full/`);
}

export function fetchLanguages() {
  return request("/languages/");
}

export function fetchFeatures() {
  return request("/xususiyatlar/");
}

export function fetchTransportTypes() {
  return request("/transport-turlar/");
}

export function fetchDishes() {
  return request("/taomlar/");
}

export async function createUser(payload) {
  const response = await fetch(`${API_BASE}/users/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let message = "Ro'yxatdan o'tishda xatolik yuz berdi.";

    try {
      const data = await parseResponseBody(response);
      const firstError = Object.values(data).flat().find(Boolean);
      if (firstError) {
        message = firstError;
      }
    } catch {
      // Keep the fallback message if the response cannot be parsed.
    }

    throw new Error(message);
  }

  return parseResponseBody(response);
}

function getAuthHeaders(extra = {}) {
  const token = window.localStorage.getItem(ACCESS_TOKEN_KEY);
  return {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra,
  };
}

async function authRequest(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: getAuthHeaders(options.headers || {}),
  });

  if (!response.ok) {
    if (response.status === 401) {
      clearAuthSession();
    }

    let message = `API request failed: ${response.status}`;
    try {
      const data = await parseResponseBody(response);
      const firstError = Object.values(data || {}).flat().find(Boolean);
      if (firstError) {
        message = firstError;
      }
    } catch {
      // Keep fallback.
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return null;
  }

  return parseResponseBody(response);
}

export async function loginUser(payload) {
  const response = await fetch(`${API_BASE}/token/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let message = "Login failed.";

    try {
      const data = await parseResponseBody(response);
      message = data.detail || data.username?.[0] || data.password?.[0] || message;
    } catch {
      // Keep fallback message.
    }

    throw new Error(message);
  }

  return parseResponseBody(response);
}

export function decodeJwt(token) {
  if (!token) {
    return null;
  }

  try {
    const [, payload] = token.split(".");
    return JSON.parse(window.atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
  } catch {
    return null;
  }
}

export function getStoredAccessToken() {
  return window.localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getStoredAuthUsername() {
  return window.localStorage.getItem(AUTH_USERNAME_KEY) || "";
}

export function isAuthenticated() {
  return Boolean(getStoredAccessToken());
}

export function clearAuthSession() {
  window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  window.localStorage.removeItem(REFRESH_TOKEN_KEY);
  window.localStorage.removeItem(AUTH_USERNAME_KEY);
  window.localStorage.removeItem(SESSION_EXPIRES_AT_KEY);
  window.dispatchEvent(new Event("visit-auth-changed"));
}

export function persistAuthSession({ access, refresh, username }) {
  const jwtPayload = decodeJwt(access);
  const fallbackExpiresAt = Date.now() + AUTO_LOGOUT_MINUTES * 60 * 1000;
  const tokenExpiresAt = jwtPayload?.exp ? jwtPayload.exp * 1000 : fallbackExpiresAt;
  const expiresAt = Math.min(tokenExpiresAt, fallbackExpiresAt);

  window.localStorage.setItem(ACCESS_TOKEN_KEY, access);
  if (refresh) {
    window.localStorage.setItem(REFRESH_TOKEN_KEY, refresh);
  }
  window.localStorage.setItem(AUTH_USERNAME_KEY, username || "");
  window.localStorage.setItem(SESSION_EXPIRES_AT_KEY, String(expiresAt));
  window.dispatchEvent(new Event("visit-auth-changed"));
}

export function getSessionExpiresAt() {
  const value = window.localStorage.getItem(SESSION_EXPIRES_AT_KEY);
  return value ? Number(value) : null;
}

export function refreshSessionActivity() {
  if (!isAuthenticated()) {
    return null;
  }

  const accessToken = getStoredAccessToken();
  const jwtPayload = decodeJwt(accessToken);
  const fallbackExpiresAt = Date.now() + AUTO_LOGOUT_MINUTES * 60 * 1000;
  const tokenExpiresAt = jwtPayload?.exp ? jwtPayload.exp * 1000 : fallbackExpiresAt;
  const expiresAt = Math.min(tokenExpiresAt, fallbackExpiresAt);
  window.localStorage.setItem(SESSION_EXPIRES_AT_KEY, String(expiresAt));
  window.dispatchEvent(new Event("visit-auth-changed"));
  return expiresAt;
}

export function fetchCurrentUser() {
  return authRequest("/users/me/");
}

export function updateCurrentUser(payload) {
  return authRequest("/users/me/", {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export function createLanguage(payload) {
  return authRequest("/languages/", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export function uploadImage(file, title = "") {
  const formData = new FormData();
  formData.append("image", file);
  if (title) {
    formData.append("title", title);
  }

  return authRequest("/images/", {
    method: "POST",
    body: formData,
  });
}

export function fetchOwnedResources(resource) {
  return authRequest(`/${resource}/mine/`);
}

export function createComment(payload) {
  return authRequest("/comments/", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export function createFeature(payload) {
  return authRequest("/xususiyatlar/", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export function createOwnedResource(resource, payload) {
  const isFormData = payload instanceof FormData;
  return authRequest(`/${resource}/`, {
    method: "POST",
    headers: isFormData
      ? undefined
      : {
          "Content-Type": "application/json",
        },
    body: isFormData ? payload : JSON.stringify(payload),
  });
}

export function updateOwnedResource(resource, id, payload) {
  const isFormData = payload instanceof FormData;
  return authRequest(`/${resource}/${id}/`, {
    method: "PATCH",
    headers: isFormData
      ? undefined
      : {
          "Content-Type": "application/json",
        },
    body: isFormData ? payload : JSON.stringify(payload),
  });
}

export function deleteOwnedResource(resource, id) {
  return authRequest(`/${resource}/${id}/`, {
    method: "DELETE",
  });
}
