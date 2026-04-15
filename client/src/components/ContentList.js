import React, { useEffect, useState } from "react";
import ContentItem from "./ContentItem";
import ContentForm from "./ContentForm";
import {
  getAllContent,
  createContent,
  updateContent,
  approveContent,
  rejectContent,
} from "../api/content";

const STATUS_OPTIONS = ["all", "draft", "review1", "review2", "approved", "rejected"];

const ROLES = [
  { id: "creator",   label: "Creator",    color: "#7c3aed" },
  { id: "reviewer1", label: "Reviewer 1", color: "#d97706" },
  { id: "reviewer2", label: "Reviewer 2", color: "#2563eb" },
];

export default function ContentList() {
  const [items, setItems]   = useState([]);
  const [filter, setFilter] = useState("all");
  const [fetching, setFetching] = useState(true);
  const [error, setError]   = useState("");
  const [role, setRole]     = useState("creator");
  // loadingMap: { [itemId_action]: true } — tracks per-item per-action loading
  const [loadingMap, setLoadingMap] = useState({});

  const setLoading = (id, action, val) =>
    setLoadingMap((prev) => ({ ...prev, [`${id}_${action}`]: val }));

  const fetchAll = async () => {
    try {
      setFetching(true);
      const data = await getAllContent();
      if (data.error) throw new Error(data.error);
      setItems(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleCreate = async (data) => {
    setLoading("new", "create", true);
    const res = await createContent(data);
    setLoading("new", "create", false);
    if (res.error) return alert(res.error);
    setItems((prev) => [res, ...prev]);
  };

  const handleUpdate = async (id, data) => {
    setLoading(id, "edit", true);
    const res = await updateContent(id, data);
    setLoading(id, "edit", false);
    if (res.error) return alert(res.error);
    setItems((prev) => prev.map((i) => (i._id === id ? res : i)));
  };

  const handleApprove = async (id) => {
    setLoading(id, "approve", true);
    const res = await approveContent(id);
    setLoading(id, "approve", false);
    if (res.error) return alert(res.error);
    setItems((prev) => prev.map((i) => (i._id === id ? res : i)));
  };

  const handleReject = async (id, comment) => {
    setLoading(id, "reject", true);
    const res = await rejectContent(id, comment);
    setLoading(id, "reject", false);
    if (res.error) return alert(res.error);
    setItems((prev) => prev.map((i) => (i._id === id ? res : i)));
  };

  const filtered = filter === "all" ? items : items.filter((i) => i.status === filter);
  const activeRole = ROLES.find((r) => r.id === role);

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.headerRow}>
        <h1 style={styles.title}>Content Review & Approval</h1>
        <div style={styles.roleRow}>
          {ROLES.map((r) => (
            <button
              key={r.id}
              onClick={() => setRole(r.id)}
              style={{
                ...styles.roleBtn,
                background: role === r.id ? r.color : "#f3f4f6",
                color: role === r.id ? "#fff" : "#374151",
                borderColor: r.color,
              }}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Active role badge */}
      <div style={{ ...styles.roleBanner, background: activeRole.color }}>
        Viewing as: <strong>{activeRole.label}</strong>
        {role === "creator"   && " — can create & edit content"}
        {role === "reviewer1" && " — can approve / reject items in Review 1"}
        {role === "reviewer2" && " — can approve / reject items in Review 2"}
      </div>

      {/* Create form — only for creator */}
      {role === "creator" && (
        <ContentForm
          onSubmit={handleCreate}
          submitting={loadingMap["new_create"]}
        />
      )}

      {/* Filter bar */}
      <div style={styles.filterRow}>
        <span style={{ fontSize: 13, color: "#6b7280", marginRight: 8 }}>Filter:</span>
        {STATUS_OPTIONS.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            style={{ ...styles.filterBtn, ...(filter === s ? styles.filterActive : {}) }}
          >
            {s.toUpperCase()}
          </button>
        ))}
      </div>

      {fetching && <p style={{ color: "#6b7280" }}>Loading content...</p>}
      {error   && <p style={{ color: "#dc2626" }}>Error: {error}</p>}
      {!fetching && filtered.length === 0 && (
        <p style={{ color: "#9ca3af", textAlign: "center", marginTop: 40 }}>No content found.</p>
      )}

      {filtered.map((item) => (
        <ContentItem
          key={item._id}
          item={item}
          role={role}
          loadingMap={loadingMap}
          onUpdate={handleUpdate}
          onApprove={handleApprove}
          onReject={handleReject}
        />
      ))}
    </div>
  );
}

const styles = {
  container:  { maxWidth: 780, margin: "0 auto", padding: "32px 16px", fontFamily: "system-ui, sans-serif" },
  headerRow:  { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, flexWrap: "wrap", gap: 12 },
  title:      { fontSize: 22, fontWeight: 700, color: "#111827", margin: 0 },
  roleRow:    { display: "flex", gap: 8 },
  roleBtn:    { padding: "7px 16px", border: "2px solid", borderRadius: 6, cursor: "pointer", fontSize: 13, fontWeight: 600, transition: "all 0.15s" },
  roleBanner: { color: "#fff", borderRadius: 6, padding: "8px 14px", fontSize: 13, marginBottom: 20 },
  filterRow:  { display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", marginBottom: 20 },
  filterBtn:  { padding: "4px 12px", border: "1px solid #d1d5db", borderRadius: 20, cursor: "pointer", fontSize: 12, background: "#fff", color: "#374151" },
  filterActive: { background: "#2563eb", color: "#fff", borderColor: "#2563eb" },
};
