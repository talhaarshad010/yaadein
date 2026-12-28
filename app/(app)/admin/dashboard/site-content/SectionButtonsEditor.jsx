"use client";

/**
 * Reusable admin editor for section CTA buttons / links and their position.
 * Used across every Homepage section sub-tab in Site Content.
 */
export default function SectionButtonsEditor({
  title = "Section Buttons & Links",
  buttons = [],
  onChangeButtons,
  align = "left",
  onChangeAlign,
  placement,
  onChangePlacement,
  placementOptions = null,
}) {
  const list = Array.isArray(buttons) ? buttons : [];

  const updateBtn = (idx, field, val) => {
    const next = [...list];
    next[idx] = { ...next[idx], [field]: val };
    onChangeButtons(next);
  };

  const addBtn = () => {
    onChangeButtons([
      ...list,
      {
        id: `btn_${Date.now().toString(36)}`,
        label: "Explore Now",
        url: "/catalog",
        style: list.length === 0 ? "primary" : "outline",
        openInNewTab: false,
      },
    ]);
  };

  const removeBtn = (idx) => {
    onChangeButtons(list.filter((_, i) => i !== idx));
  };

  const moveBtn = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    const next = [...list];
    [next[idx], next[target]] = [next[target], next[idx]];
    onChangeButtons(next);
  };

  return (
    <div
      style={{
        background: "rgba(201, 168, 76, 0.05)",
        border: "1px solid rgba(201, 168, 76, 0.22)",
        borderRadius: 10,
        padding: 16,
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <div>
          <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "var(--accent)" }}>
            {title}
          </label>
          <span style={{ fontSize: 11, color: "var(--text2)" }}>
            Add, edit, reorder, or remove links/buttons and choose their alignment &amp; position.
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span style={{ fontSize: 11, color: "var(--text2)" }}>Align:</span>
          <div style={{ display: "inline-flex", background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 6, overflow: "hidden" }}>
            {[
              { id: "left", label: "Left" },
              { id: "center", label: "Center" },
              { id: "right", label: "Right" },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeAlign && onChangeAlign(opt.id)}
                style={{
                  background: align === opt.id ? "var(--accent)" : "transparent",
                  color: align === opt.id ? "#000" : "var(--text2)",
                  border: "none",
                  padding: "5px 10px",
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {placementOptions && placementOptions.length > 0 && onChangePlacement && (
            <select
              value={placement || placementOptions[0].value}
              onChange={(e) => onChangePlacement(e.target.value)}
              style={{
                background: "var(--surface2)",
                border: "1px solid var(--border)",
                color: "#fff",
                padding: "5px 10px",
                borderRadius: 6,
                fontSize: 11,
              }}
            >
              {placementOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  Position: {o.label}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {list.length === 0 ? (
        <div style={{ fontSize: 11, color: "var(--text2)", fontStyle: "italic" }}>
          No buttons configured for this section. Click &ldquo;+ Add Button / Link&rdquo; below to add one.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {list.map((btn, idx) => (
            <div
              key={btn.id || idx}
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1.2fr 125px auto auto",
                gap: 8,
                alignItems: "center",
                background: "var(--surface2)",
                border: "1px solid var(--border)",
                borderRadius: 8,
                padding: 10,
              }}
            >
              <div>
                <label style={{ display: "block", fontSize: 10, color: "var(--text2)", marginBottom: 3 }}>
                  Button Label
                </label>
                <input
                  type="text"
                  value={btn.label || ""}
                  onChange={(e) => updateBtn(idx, "label", e.target.value)}
                  placeholder="e.g. Browse Catalogue"
                  style={{ width: "100%", background: "#14100B", border: "1px solid var(--border)", color: "#fff", padding: 7, borderRadius: 5, fontSize: 12, boxSizing: "border-box" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 10, color: "var(--text2)", marginBottom: 3 }}>
                  Link URL
                </label>
                <input
                  type="text"
                  value={btn.url || ""}
                  onChange={(e) => updateBtn(idx, "url", e.target.value)}
                  placeholder="/catalog or https://..."
                  style={{ width: "100%", background: "#14100B", border: "1px solid var(--border)", color: "#fff", padding: 7, borderRadius: 5, fontSize: 12, fontFamily: "monospace", boxSizing: "border-box" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 10, color: "var(--text2)", marginBottom: 3 }}>
                  Style
                </label>
                <select
                  value={btn.style || "primary"}
                  onChange={(e) => updateBtn(idx, "style", e.target.value)}
                  style={{ width: "100%", background: "#14100B", border: "1px solid var(--border)", color: "#fff", padding: 7, borderRadius: 5, fontSize: 12, boxSizing: "border-box" }}
                >
                  <option value="primary">Primary Gold</option>
                  <option value="outline">Outline Pill</option>
                  <option value="link">Text Link</option>
                </select>
              </div>

              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                  fontSize: 10,
                  color: "var(--text2)",
                  paddingTop: 14,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
                title="Open in new tab"
              >
                <input
                  type="checkbox"
                  checked={!!btn.openInNewTab}
                  onChange={(e) => updateBtn(idx, "openInNewTab", e.target.checked)}
                />
                New tab
              </label>

              <div style={{ display: "flex", gap: 4, paddingTop: 14 }}>
                <button
                  type="button"
                  onClick={() => moveBtn(idx, -1)}
                  disabled={idx === 0}
                  title="Move left / earlier"
                  style={{ background: "none", border: "1px solid var(--border)", color: "#fff", padding: "4px 7px", borderRadius: 4, fontSize: 10, cursor: idx === 0 ? "not-allowed" : "pointer", opacity: idx === 0 ? 0.35 : 1 }}
                >
                  ▲
                </button>
                <button
                  type="button"
                  onClick={() => moveBtn(idx, 1)}
                  disabled={idx === list.length - 1}
                  title="Move right / later"
                  style={{ background: "none", border: "1px solid var(--border)", color: "#fff", padding: "4px 7px", borderRadius: 4, fontSize: 10, cursor: idx === list.length - 1 ? "not-allowed" : "pointer", opacity: idx === list.length - 1 ? 0.35 : 1 }}
                >
                  ▼
                </button>
                <button
                  type="button"
                  onClick={() => removeBtn(idx)}
                  title="Remove button"
                  style={{ background: "rgba(255,62,108,0.18)", border: "1px solid rgba(255,62,108,0.4)", color: "#ff6b8b", padding: "4px 8px", borderRadius: 4, fontSize: 10, cursor: "pointer" }}
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={addBtn}
        style={{
          background: "rgba(201,168,76,0.16)",
          border: "1px dashed var(--accent)",
          color: "var(--accent)",
          padding: "8px 14px",
          borderRadius: 8,
          fontSize: 12,
          fontWeight: 700,
          cursor: "pointer",
          alignSelf: "flex-start",
        }}
      >
        + Add Button / Link
      </button>
    </div>
  );
}
