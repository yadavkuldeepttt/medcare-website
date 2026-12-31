async function call(path, { method = "GET", body } = {}) {
  const res = await fetch(path, {
    method,
    credentials: "same-origin",
    headers: body ? { "content-type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(json.error || res.statusText), { status: res.status });
  return json;
}

export const adminApi = {
  session: () => call("/api/session"),
  login: (password) => call("/api/login", { method: "POST", body: { password } }),
  logout: () => call("/api/session", { method: "DELETE" }),
  create: (kind, item) => call("/api/items", { method: "POST", body: { kind, item } }),
  update: (kind, id, item) => call("/api/items", { method: "PUT", body: { kind, id, item } }),
  remove: (kind, id) => call("/api/items", { method: "DELETE", body: { kind, id } }),
  publish: () => call("/api/publish", { method: "POST" }),
  saveProfile: (profile) => call("/api/profile", { method: "PUT", body: profile }),
};
