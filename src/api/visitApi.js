const API_BASE = "/api";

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
  const token = window.localStorage.getItem("visit-access-token");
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

export function createOwnedResource(resource, payload) {
  return authRequest(`/${resource}/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export function updateOwnedResource(resource, id, payload) {
  return authRequest(`/${resource}/${id}/`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export function deleteOwnedResource(resource, id) {
  return authRequest(`/${resource}/${id}/`, {
    method: "DELETE",
  });
}
