"use client";

import { useState } from "react";
import { DEFAULT_HEADER_LINKS } from "@/lib/navigationDefaults";

function PageQuickSelect({ pageGroups, onPick }) {
  const hasAny = (pageGroups || []).some((g) => (g.items || []).length > 0);
  if (!hasAny) return null;

  return (
    <select
      defaultValue=""
      onChange={(e) => {
        const val = e.target.value;
        if (!val) return;
        const [url, ...labelParts] = val.split("||");
        onPick({ url, label: labelParts.join("||") });
        e.target.value = "";
      }}
      title="Pick a Page Builder page, Category, Service, or Built-in page"
      style={{
        background: "#1C1712",
        border: "1px solid rgba(201,168,76,0.35)",
        color: "#dfc38a",
        padding: "7px 8px",
        borderRadius: 5,
        fontSize: 11,
        cursor: "pointer",
        maxWidth: 165,
      }}
    >
      <option value="">Attach Page…</option>
      {pageGroups.map((group) =>
        group.items && group.items.length > 0 ? (
          <optgroup key={group.group} label={group.group}>
            {group.items.map((item) => (
              <option key={`${group.group}-${item.url}`} value={`${item.url}||${item.label}`}>
                {item.label} ({item.url})
              </option>
            ))}
          </optgroup>
        ) : null
      )}
    </select>
  );
}

export default function NavMenuEditor({ links, onChange, pageGroups = [] }) {
  const list = Array.isArray(links) ? links : [];
  const [previewOpenId, setPreviewOpenId] = useState(null);

  const makeId = (prefix) => `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;

  // Top-level operations
  const addTopLink = () => {
    onChange([...list, { id: makeId("nav"), label: "New Tab", url: "", openInNewTab: false, children: [] }]);
  };

  const updateTop = (idx, patch) => {
    const next = [...list];
    next[idx] = { ...next[idx], ...patch };
    onChange(next);
  };

  const removeTop = (idx) => onChange(list.filter((_, i) => i !== idx));

  const moveTop = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    const next = [...list];
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange(next);
  };

  // Level-1 nested tab operations
  const addChild = (topIdx) => {
    const next = [...list];
    const children = Array.isArray(next[topIdx].children) ? [...next[topIdx].children] : [];
    children.push({ id: makeId("sub"), label: "Nested Tab", url: "/", openInNewTab: false, children: [] });
    next[topIdx] = { ...next[topIdx], children };
    onChange(next);
  };

  const updateChild = (topIdx, childIdx, patch) => {
    const next = [...list];
    const children = [...(next[topIdx].children || [])];
    children[childIdx] = { ...children[childIdx], ...patch };
    next[topIdx] = { ...next[topIdx], children };
    onChange(next);
  };

  const removeChild = (topIdx, childIdx) => {
    const next = [...list];
    const children = (next[topIdx].children || []).filter((_, i) => i !== childIdx);
    next[topIdx] = { ...next[topIdx], children };
    onChange(next);
  };

  const moveChild = (topIdx, childIdx, dir) => {
    const next = [...list];
    const children = [...(next[topIdx].children || [])];
    const target = childIdx + dir;
    if (target < 0 || target >= children.length) return;
    [children[childIdx], children[target]] = [children[target], children[childIdx]];
    next[topIdx] = { ...next[topIdx], children };
    onChange(next);
  };

  // Level-2 nested sub-tab operations
  const addGrandChild = (topIdx, childIdx) => {
    const next = [...list];
    const children = [...(next[topIdx].children || [])];
    const grandChildren = Array.isArray(children[childIdx].children) ? [...children[childIdx].children] : [];
    grandChildren.push({ id: makeId("sub2"), label: "Sub Item", url: "/", openInNewTab: false, children: [] });
    children[childIdx] = { ...children[childIdx], children: grandChildren };
    next[topIdx] = { ...next[topIdx], children };
    onChange(next);
  };

  const updateGrandChild = (topIdx, childIdx, gIdx, patch) => {
    const next = [...list];
    const children = [...(next[topIdx].children || [])];
    const grandChildren = [...(children[childIdx].children || [])];
    grandChildren[gIdx] = { ...grandChildren[gIdx], ...patch };
    children[childIdx] = { ...children[childIdx], children: grandChildren };
    next[topIdx] = { ...next[topIdx], children };
    onChange(next);
  };

  const removeGrandChild = (topIdx, childIdx, gIdx) => {
    const next = [...list];
    const children = [...(next[topIdx].children || [])];
    const grandChildren = (children[childIdx].children || []).filter((_, i) => i !== gIdx);
    children[childIdx] = { ...children[childIdx], children: grandChildren };
    next[topIdx] = { ...next[topIdx], children };
    onChange(next);
  };

  const moveGrandChild = (topIdx, childIdx, gIdx, dir) => {
    const next = [...list];
    const children = [...(next[topIdx].children || [])];
    const grandChildren = [...(children[childIdx].children || [])];
    const target = gIdx + dir;
    if (target < 0 || target >= grandChildren.length) return;
    [grandChildren[gIdx], grandChildren[target]] = [grandChildren[target], grandChildren[gIdx]];
    children[childIdx] = { ...children[childIdx], children: grandChildren };
    next[topIdx] = { ...next[topIdx], children };
    onChange(next);
  };

  return (
    <div style={{ background: "var(--surface2)", border: "1px solid rgba(201,168,76,0.28)", borderRadius: 12, padding: 18, display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: "var(--accent)", marginBottom: 4 }}>
            Top Navigation Bar &amp; Nested Tabs
          </div>
          <p style={{ fontSize: 11.5, color: "var(--text2)", margin: 0, lineHeight: 1.5 }}>
            Add, reorder, or nest tabs under any navigation item to create dropdown menus. Use <strong>Attach Page…</strong> to link any Page Builder page, catalog category, or service in one click. Leave a parent tab&apos;s URL empty (or <code>#</code>) if it only opens a dropdown.
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => {
              if (confirm("Reset top navigation bar back to default 5 links?")) {
                onChange(DEFAULT_HEADER_LINKS.map((l) => ({ ...l, children: [] })));
              }
            }}
            style={{ background: "none", border: "1px solid var(--border2)", color: "var(--text2)", padding: "6px 12px", borderRadius: 6, fontSize: 11, fontWeight: 600, cursor: "pointer" }}
          >
            Reset Defaults
          </button>
          <button
            type="button"
            onClick={addTopLink}
            style={{ background: "rgba(201,168,76,0.18)", border: "1px dashed var(--accent)", color: "var(--accent)", padding: "6px 12px", borderRadius: 6, fontSize: 11, fontWeight: 700, cursor: "pointer" }}
          >
            + Add Nav Tab
          </button>
        </div>
      </div>

      {/* Live Preview Strip */}
      <div style={{ background: "#090706", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: "12px 18px" }}>
        <div style={{ fontSize: 9.5, color: "var(--text2)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 10 }}>
          Live Navbar Preview (click a dropdown tab to inspect nested items)
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 22, flexWrap: "wrap", position: "relative" }}>
          {list.length === 0 ? (
            <span style={{ fontSize: 12, color: "var(--text2)", fontStyle: "italic" }}>No navigation tabs configured</span>
          ) : (
            list.map((item) => {
              const hasKids = Array.isArray(item.children) && item.children.length > 0;
              const isOpen = previewOpenId === item.id;
              return (
                <div key={item.id} style={{ position: "relative" }}>
                  <button
                    type="button"
                    onClick={() => setPreviewOpenId(hasKids ? (isOpen ? null : item.id) : null)}
                    style={{
                      background: "none",
                      border: "none",
                      color: isOpen ? "#C9A84C" : "#D4C9B8",
                      fontSize: 12,
                      fontWeight: 700,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      cursor: hasKids ? "pointer" : "default",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                      padding: "4px 6px",
                    }}
                  >
                    <span>{item.label || "Untitled"}</span>
                    {hasKids && <span style={{ fontSize: 9, opacity: 0.8 }}>{isOpen ? "▴" : "▾"}</span>}
                  </button>
                  {hasKids && isOpen && (
                    <div
                      style={{
                        position: "absolute",
                        top: "100%",
                        left: "50%",
                        transform: "translateX(-50%)",
                        marginTop: 8,
                        minWidth: 180,
                        background: "#14100B",
                        border: "1px solid rgba(201,168,76,0.35)",
                        borderRadius: 8,
                        padding: "6px 0",
                        boxShadow: "0 12px 28px rgba(0,0,0,0.75)",
                        zIndex: 20,
                      }}
                    >
                      {item.children.map((ch) => (
                        <div key={ch.id} style={{ padding: "7px 14px", fontSize: 11.5, color: "#E6DDD0", display: "flex", flexDirection: "column", gap: 4 }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                            <span>{ch.label || "Untitled"}</span>
                            <span style={{ fontSize: 10, color: "#8E8372", fontFamily: "monospace" }}>{ch.url || "#"}</span>
                          </div>
                          {Array.isArray(ch.children) && ch.children.length > 0 && (
                            <div style={{ paddingLeft: 10, borderLeft: "1px solid rgba(201,168,76,0.3)", display: "flex", flexDirection: "column", gap: 3 }}>
                              {ch.children.map((gc) => (
                                <div key={gc.id} style={{ fontSize: 10.5, color: "#B9AD9B", display: "flex", justifyContent: "space-between", gap: 6 }}>
                                  <span>↳ {gc.label || "Sub Item"}</span>
                                  <span style={{ fontSize: 9.5, color: "#7E7466", fontFamily: "monospace" }}>{gc.url || "#"}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Editable Top-Level & Nested Items */}
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {list.map((item, idx) => {
          const children = Array.isArray(item.children) ? item.children : [];
          return (
            <div
              key={item.id || idx}
              style={{
                background: "#13100C",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 10,
                padding: 12,
                display: "flex",
                flexDirection: "column",
                gap: 10,
              }}
            >
              {/* Top-level row */}
              <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                <span style={{ fontSize: 10, fontWeight: 700, color: "var(--accent)", background: "rgba(201,168,76,0.12)", border: "1px solid rgba(201,168,76,0.28)", borderRadius: 4, padding: "2px 6px" }}>
                  #{idx + 1}
                </span>
                <input
                  type="text"
                  value={item.label || ""}
                  onChange={(e) => updateTop(idx, { label: e.target.value })}
                  placeholder="Tab Label (e.g. Collections)"
                  style={{ flex: "1 1 140px", background: "#1B1712", border: "1px solid var(--border)", color: "#fff", padding: 8, borderRadius: 5, fontSize: 12, fontWeight: 600 }}
                />
                <input
                  type="text"
                  value={item.url || ""}
                  onChange={(e) => updateTop(idx, { url: e.target.value })}
                  placeholder="/path or # for dropdown only"
                  style={{ flex: "1.3 1 160px", background: "#1B1712", border: "1px solid var(--border)", color: "#fff", padding: 8, borderRadius: 5, fontSize: 12, fontFamily: "monospace" }}
                />
                <PageQuickSelect
                  pageGroups={pageGroups}
                  onPick={({ url, label }) =>
                    updateTop(idx, {
                      url,
                      label: !item.label || item.label === "New Tab" ? label : item.label,
                    })
                  }
                />
                <label style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10.5, color: "var(--text2)", cursor: "pointer", whiteSpace: "nowrap" }}>
                  <input
                    type="checkbox"
                    checked={!!item.openInNewTab}
                    onChange={(e) => updateTop(idx, { openInNewTab: e.target.checked })}
                  />
                  New tab
                </label>
                <div style={{ display: "flex", gap: 4 }}>
                  <button
                    type="button"
                    onClick={() => addChild(idx)}
                    title="Add a nested dropdown tab under this item"
                    style={{ background: "rgba(201,168,76,0.14)", border: "1px solid rgba(201,168,76,0.35)", color: "var(--accent)", padding: "5px 9px", borderRadius: 5, fontSize: 10.5, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap" }}
                  >
                    + Nested Tab
                  </button>
                  <button type="button" onClick={() => moveTop(idx, -1)} disabled={idx === 0} style={{ background: "none", border: "1px solid var(--border)", color: "#fff", padding: "4px 7px", borderRadius: 4, fontSize: 10, cursor: idx === 0 ? "not-allowed" : "pointer", opacity: idx === 0 ? 0.35 : 1 }}>▲</button>
                  <button type="button" onClick={() => moveTop(idx, 1)} disabled={idx === list.length - 1} style={{ background: "none", border: "1px solid var(--border)", color: "#fff", padding: "4px 7px", borderRadius: 4, fontSize: 10, cursor: idx === list.length - 1 ? "not-allowed" : "pointer", opacity: idx === list.length - 1 ? 0.35 : 1 }}>▼</button>
                  <button type="button" onClick={() => removeTop(idx)} style={{ background: "rgba(255,62,108,0.18)", border: "1px solid rgba(255,62,108,0.4)", color: "#ff6b8b", padding: "4px 8px", borderRadius: 4, fontSize: 10, cursor: "pointer" }}>✕</button>
                </div>
              </div>

              {/* Nested Children (Level 1) */}
              {children.length > 0 && (
                <div style={{ marginLeft: 18, paddingLeft: 14, borderLeft: "2px solid rgba(201,168,76,0.3)", display: "flex", flexDirection: "column", gap: 8 }}>
                  {children.map((child, cIdx) => {
                    const grandChildren = Array.isArray(child.children) ? child.children : [];
                    return (
                      <div key={child.id || cIdx} style={{ display: "flex", flexDirection: "column", gap: 6, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 8, padding: 9 }}>
                        <div style={{ display: "flex", gap: 7, alignItems: "center", flexWrap: "wrap" }}>
                          <span style={{ fontSize: 11, color: "var(--accent)", opacity: 0.85 }}>↳</span>
                          <input
                            type="text"
                            value={child.label || ""}
                            onChange={(e) => updateChild(idx, cIdx, { label: e.target.value })}
                            placeholder="Nested Label"
                            style={{ flex: "1 1 130px", background: "#14100B", border: "1px solid var(--border)", color: "#fff", padding: 7, borderRadius: 5, fontSize: 11.5 }}
                          />
                          <input
                            type="text"
                            value={child.url || ""}
                            onChange={(e) => updateChild(idx, cIdx, { url: e.target.value })}
                            placeholder="/path or https://..."
                            style={{ flex: "1.3 1 150px", background: "#14100B", border: "1px solid var(--border)", color: "#fff", padding: 7, borderRadius: 5, fontSize: 11.5, fontFamily: "monospace" }}
                          />
                          <PageQuickSelect
                            pageGroups={pageGroups}
                            onPick={({ url, label }) =>
                              updateChild(idx, cIdx, {
                                url,
                                label: !child.label || child.label === "Nested Tab" ? label : child.label,
                              })
                            }
                          />
                          <label style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10, color: "var(--text2)", cursor: "pointer", whiteSpace: "nowrap" }}>
                            <input
                              type="checkbox"
                              checked={!!child.openInNewTab}
                              onChange={(e) => updateChild(idx, cIdx, { openInNewTab: e.target.checked })}
                            />
                            New tab
                          </label>
                          <div style={{ display: "flex", gap: 4 }}>
                            <button
                              type="button"
                              onClick={() => addGrandChild(idx, cIdx)}
                              title="Add a 2nd-level nested sub-item"
                              style={{ background: "rgba(255,255,255,0.04)", border: "1px solid var(--border2)", color: "#dfc38a", padding: "4px 7px", borderRadius: 4, fontSize: 10, cursor: "pointer", whiteSpace: "nowrap" }}
                            >
                              + Sub
                            </button>
                            <button type="button" onClick={() => moveChild(idx, cIdx, -1)} disabled={cIdx === 0} style={{ background: "none", border: "1px solid var(--border)", color: "#fff", padding: "3px 6px", borderRadius: 4, fontSize: 10, cursor: cIdx === 0 ? "not-allowed" : "pointer", opacity: cIdx === 0 ? 0.35 : 1 }}>▲</button>
                            <button type="button" onClick={() => moveChild(idx, cIdx, 1)} disabled={cIdx === children.length - 1} style={{ background: "none", border: "1px solid var(--border)", color: "#fff", padding: "3px 6px", borderRadius: 4, fontSize: 10, cursor: cIdx === children.length - 1 ? "not-allowed" : "pointer", opacity: cIdx === children.length - 1 ? 0.35 : 1 }}>▼</button>
                            <button type="button" onClick={() => removeChild(idx, cIdx)} style={{ background: "rgba(255,62,108,0.18)", border: "1px solid rgba(255,62,108,0.4)", color: "#ff6b8b", padding: "3px 7px", borderRadius: 4, fontSize: 10, cursor: "pointer" }}>✕</button>
                          </div>
                        </div>

                        {/* Nested Sub-Items (Level 2) */}
                        {grandChildren.length > 0 && (
                          <div style={{ marginLeft: 16, paddingLeft: 12, borderLeft: "1px dashed rgba(201,168,76,0.28)", display: "flex", flexDirection: "column", gap: 6 }}>
                            {grandChildren.map((gc, gIdx) => (
                              <div key={gc.id || gIdx} style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                                <span style={{ fontSize: 10, color: "var(--text2)" }}>↳</span>
                                <input
                                  type="text"
                                  value={gc.label || ""}
                                  onChange={(e) => updateGrandChild(idx, cIdx, gIdx, { label: e.target.value })}
                                  placeholder="Sub Item Label"
                                  style={{ flex: "1 1 120px", background: "#0F0C09", border: "1px solid var(--border)", color: "#fff", padding: 6, borderRadius: 4, fontSize: 11 }}
                                />
                                <input
                                  type="text"
                                  value={gc.url || ""}
                                  onChange={(e) => updateGrandChild(idx, cIdx, gIdx, { url: e.target.value })}
                                  placeholder="/path or https://..."
                                  style={{ flex: "1.2 1 140px", background: "#0F0C09", border: "1px solid var(--border)", color: "#fff", padding: 6, borderRadius: 4, fontSize: 11, fontFamily: "monospace" }}
                                />
                                <PageQuickSelect
                                  pageGroups={pageGroups}
                                  onPick={({ url, label }) =>
                                    updateGrandChild(idx, cIdx, gIdx, {
                                      url,
                                      label: !gc.label || gc.label === "Sub Item" ? label : gc.label,
                                    })
                                  }
                                />
                                <label style={{ display: "flex", alignItems: "center", gap: 3, fontSize: 9.5, color: "var(--text2)", cursor: "pointer" }}>
                                  <input
                                    type="checkbox"
                                    checked={!!gc.openInNewTab}
                                    onChange={(e) => updateGrandChild(idx, cIdx, gIdx, { openInNewTab: e.target.checked })}
                                  />
                                  New tab
                                </label>
                                <div style={{ display: "flex", gap: 3 }}>
                                  <button type="button" onClick={() => moveGrandChild(idx, cIdx, gIdx, -1)} disabled={gIdx === 0} style={{ background: "none", border: "1px solid var(--border)", color: "#fff", padding: "2px 5px", borderRadius: 4, fontSize: 9.5, cursor: gIdx === 0 ? "not-allowed" : "pointer", opacity: gIdx === 0 ? 0.35 : 1 }}>▲</button>
                                  <button type="button" onClick={() => moveGrandChild(idx, cIdx, gIdx, 1)} disabled={gIdx === grandChildren.length - 1} style={{ background: "none", border: "1px solid var(--border)", color: "#fff", padding: "2px 5px", borderRadius: 4, fontSize: 9.5, cursor: gIdx === grandChildren.length - 1 ? "not-allowed" : "pointer", opacity: gIdx === grandChildren.length - 1 ? 0.35 : 1 }}>▼</button>
                                  <button type="button" onClick={() => removeGrandChild(idx, cIdx, gIdx)} style={{ background: "rgba(255,62,108,0.18)", border: "1px solid rgba(255,62,108,0.4)", color: "#ff6b8b", padding: "2px 6px", borderRadius: 4, fontSize: 9.5, cursor: "pointer" }}>✕</button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
