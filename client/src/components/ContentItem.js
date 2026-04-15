import React, { useState } from "react";
import ContentForm from "./ContentForm";

const STATUS_COLORS = {
  draft:    "#6b7280",
  review1:  "#d97706",
  review2:  "#2563eb",
  approved: "#16a34a",
  rejected: "#dc2626",
};

export default function ContentItem({ item, role, loadingMap, onUpdate, onApprove, onReject }) {
  const [editing, setEditing]           = useState(false);
  const [showHistory, setShowHistory]   = useState(false);

  const id = item._id;
  const isApproving = loadingMap[`${id}_approve`];
  const isRejecting = loadingMap[`${id}_reject`];
  const isEditing   = loadingMap[`${id}_edit`];

  // Role-based permission logic
  const canEdit    = role === "creator"   && item.status !== "review1" && item.status !== "review2";
  const canApprove = (role === "reviewer1" && item.status === "review1") ||
                     (role === "reviewer2" && item.status === "review2");
  const canReject  = (role === "reviewer1" && item.status === "review1") ||
                     (role === "reviewer2" && item.status === "review2");

  const handleUpdate = (data) => {
    onUpdate(id, data);
    setEditing(false);
  };

  const handleReject = () => {
    const comment = window.prompt("Rejection reason (optional):");
    onReject(id, comment || "");
  };

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <span style={styles.cardTitle}>{item.title}</span>
        <span style={{ ...styles.badge, background: STATUS_COLORS[item.status] }}>
          {item.status.toUpperCase()}
        </span>
      </div>

      {!editing && <p style={styles.body}>{item.body}</p>}

      {editing && (
        <ContentForm
          initialData={{ title: item.title, body: item.body }}
          onSubmit={handleUpdate}
          onCancel={() => setEditing(false)}
          submitting={isEditing}
        />
      )}

      <div style={styles.actions}>
        {canEdit && !editing && (
          <button style={styles.btnEdit} onClick={() => setEditing(true)}>
            Edit
          </button>
        )}

        {canApprove && (
          <button
            style={{ ...styles.btnApprove, opacity: isApproving ? 0.7 : 1 }}
            onClick={() => onApprove(id)}
            disabled={isApproving}
          >
            {isApproving ? <Spinner /> : "Approve"}
          </button>
        )}

        {canReject && (
          <button
            style={{ ...styles.btnReject, opacity: isRejecting ? 0.7 : 1 }}
            onClick={handleReject}
            disabled={isRejecting}
          >
            {isRejecting ? <Spinner /> : "Reject"}
          </button>
        )}

        {/* Show a hint when the current role has no actions on this item */}
        {!canEdit && !canApprove && !canReject && !editing && (
          <span style={styles.noAction}>No actions available for your role</span>
        )}

        <button style={styles.btnHistory} onClick={() => setShowHistory(!showHistory)}>
          {showHistory ? "Hide History" : "History"}
        </button>
      </div>

      {showHistory && (
        <div style={styles.history}>
          <strong>History</strong>
          <ul style={{ margin: "6px 0 0", paddingLeft: 18 }}>
            {item.history.map((h, i) => (
              <li key={i} style={{ fontSize: 13, color: "#374151" }}>
                {h.action} —{" "}
                <span style={{ color: "#9ca3af" }}>
                  {new Date(h.date).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function Spinner() {
  return (
    <span style={{
      display: "inline-block",
      width: 12, height: 12,
      border: "2px solid rgba(255,255,255,0.4)",
      borderTopColor: "#fff",
      borderRadius: "50%",
      animation: "spin 0.6s linear infinite",
      verticalAlign: "middle",
    }} />
  );
}

const styles = {
  card:      { border: "1px solid #e5e7eb", borderRadius: 8, padding: 16, marginBottom: 16, background: "#fff" },
  header:    { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  cardTitle: { fontWeight: 600, fontSize: 16 },
  badge:     { color: "#fff", fontSize: 11, fontWeight: 700, padding: "2px 10px", borderRadius: 12, whiteSpace: "nowrap" },
  body:      { color: "#374151", fontSize: 14, marginBottom: 12 },
  actions:   { display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" },
  btnEdit:    { padding: "6px 14px", background: "#f59e0b", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer", fontSize: 13 },
  btnApprove: { padding: "6px 14px", background: "#16a34a", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer", fontSize: 13, minWidth: 76 },
  btnReject:  { padding: "6px 14px", background: "#dc2626", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer", fontSize: 13, minWidth: 68 },
  btnHistory: { padding: "6px 14px", background: "#e5e7eb", color: "#374151", border: "none", borderRadius: 4, cursor: "pointer", fontSize: 13, marginLeft: "auto" },
  noAction:   { fontSize: 12, color: "#9ca3af", fontStyle: "italic" },
  history:    { marginTop: 12, background: "#f3f4f6", borderRadius: 6, padding: "10px 14px" },
};
