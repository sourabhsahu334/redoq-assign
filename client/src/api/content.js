const BASE = "https://redoq-assign.onrender.com/api/content";

export const getAllContent = () =>
  fetch(BASE).then((r) => r.json());

export const createContent = (data) =>
  fetch(BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  }).then((r) => r.json());

export const updateContent = (id, data) =>
  fetch(`${BASE}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  }).then((r) => r.json());

export const approveContent = (id) =>
  fetch(`${BASE}/${id}/approve`, { method: "POST" }).then((r) => r.json());

export const rejectContent = (id, comment = "") =>
  fetch(`${BASE}/${id}/reject`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ comment }),
  }).then((r) => r.json());
