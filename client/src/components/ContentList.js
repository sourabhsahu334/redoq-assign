import React, { useEffect, useState } from "react";
import ContentItem from "./ContentItem";
import ContentForm from "./ContentForm";
import { getAllContent, createContent, updateContent, approveContent, rejectContent } from "../api/content";

const STATUS_OPTIONS = ["all", "draft", "review1", "review2", "approved", "rejected"];

export default function ContentList() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAll = async () => {
    try {
      const data = await getAllContent();
      if (data.error) throw new Error(data.error);
      setItems(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleCreate = async (data) => {
    const res = await createContent(data);
    if (res.error) return alert(res.error);
    setItems((prev) => [res, ...prev]);
  };

  const handleUpdate = async (id, data) => {
    const res = await updateContent(id, data);
    if (res.error) return alert(res.error);
    setItems((prev) => prev.map((i) => (i._id === id ? res : i)));
  };

  const handleApprove = async (id) => {
    const res = await approveContent(id);
    if (res.error) return alert(res.error);
    setItems((prev) => prev.map((i) => (i._id === id ? res : i)));
  };

  const handleReject = async (id, comment) => {
    const res = await rejectContent(id, comment);
    if (res.error) return alert(res.error);
    setItems((prev) => prev.map((i) => (i._id === id ? res : i)));
  };

  const filtered = filter === "all" ? items : items.filter((i) => i.status === filter);

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Content Review & Approval System</h1>

      <ContentForm onSubmit={handleCreate} />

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

      {loading && <p style={{ color: "#6b7280" }}>Loading...</p>}
      {error && <p style={{ color: "#dc2626" }}>Error: {error}</p>}
      {!loading && filtered.length === 0 && (
        <p style={{ color: "#9ca3af", textAlign: "center", marginTop: 40 }}>No content found.</p>
      )}

      {filtered.map((item) => (
        <ContentItem
          key={item._id}
          item={item}
          onUpdate={handleUpdate}
          onApprove={handleApprove}
          onReject={handleReject}
        />
      ))}
    </div>
  );
}

const styles = {
  container: { maxWidth: 760, margin: "0 auto", padding: "32px 16px", fontFamily: "system-ui, sans-serif" },
  title: { fontSize: 24, fontWeight: 700, marginBottom: 24, color: "#111827" },
  filterRow: { display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", marginBottom: 20 },
  filterBtn: { padding: "4px 12px", border: "1px solid #d1d5db", borderRadius: 20, cursor: "pointer", fontSize: 12, background: "#fff", color: "#374151" },
  filterActive: { background: "#2563eb", color: "#fff", borderColor: "#2563eb" },
};
