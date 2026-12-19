const API_BASE = import.meta.env.VITE_API_URL || "/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers
    }
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.message || "The request could not be completed.");
  }

  return payload;
}

export function getIssues(filters = {}) {
  const params = new URLSearchParams();

  if (filters.q) params.set("q", filters.q);
  if (filters.status) params.set("status", filters.status);
  if (filters.priority) params.set("priority", filters.priority);

  const query = params.toString();
  return request(`/issues${query ? `?${query}` : ""}`);
}

export function createIssue(issue) {
  return request("/issues", {
    method: "POST",
    body: JSON.stringify(issue)
  });
}

export function updateIssue(id, issue) {
  return request(`/issues/${id}`, {
    method: "PATCH",
    body: JSON.stringify(issue)
  });
}

export function deleteIssue(id) {
  return request(`/issues/${id}`, { method: "DELETE" });
}