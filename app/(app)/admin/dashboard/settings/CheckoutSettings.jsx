"use client";

import { useState } from "react";
import { PAYMENT_METHODS, DEFAULT_UPSELL } from "@/lib/checkoutSettings";

const CLOUDINARY_CLOUD = "hpikhwjw";
const CLOUDINARY_PRESET = "ml_default";

const labelStyle = {
  fontSize: "11px", fontWeight: "700", textTransform: "uppercase", color: "var(--text2)",
  letterSpacing: "0.08em", display: "block", marginBottom: "8px",
};
const hintStyle = { fontSize: "11px", color: "var(--text2)", opacity: 0.7, marginTop: "6px" };
const h3Style = { marginBottom: "16px", fontFamily: "'DM Serif Display', serif", fontSize: "18px" };
const checkStyle = { display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", color: "var(--text)", cursor: "pointer" };
const smallBtn = { padding: "6px 10px", fontSize: "11px" };

/** Free delivery, payment methods, and the upsell items on the order summary. */
export default function CheckoutSettings({ freeDeliveryAbove, setFreeDeliveryAbove, payments, setPayments, upsell, setUpsell }) {
  const [uploadingIdx, setUploadingIdx] = useState(null);
  const items = upsell.items;

  const setItem = (idx, patch) =>
    setUpsell((prev) => ({ ...prev, items: prev.items.map((it, i) => (i === idx ? { ...it, ...patch } : it)) }));
  const moveItem = (idx, dir) =>
    setUpsell((prev) => {
      const next = [...prev.items];
      const t = idx + dir;
      if (t < 0 || t >= next.length) return prev;
      [next[idx], next[t]] = [next[t], next[idx]];
      return { ...prev, items: next };
    });

  const enabledCount = PAYMENT_METHODS.filter((m) => payments[m.id] !== false).length;

  const uploadImage = async (idx, e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadingIdx(idx);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("upload_preset", CLOUDINARY_PRESET);
      const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD}/image/upload`, { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || "Image upload failed");
      setItem(idx, { image: data.secure_url });
    } catch (err) {
      alert(`Upload failed: ${err.message}`);
    } finally {
      setUploadingIdx(null);
    }
  };

  return (
    <>
      <div className="settings-card card" style={{ marginTop: "20px" }}>
        <h3 style={h3Style}>🛒 Checkout</h3>

        <div className="form-group" style={{ marginBottom: "20px" }}>
          <label style={labelStyle}>Free delivery above (Rs.)</label>
          <input
            type="number" min="0" className="form-control" value={freeDeliveryAbove}
            onChange={(e) => setFreeDeliveryAbove(e.target.value)}
            style={{ width: "100%", maxWidth: "240px" }}
          />
          <p style={hintStyle}>Orders with this subtotal or more ship free. Use 0 to always charge delivery.</p>
        </div>

        <span style={labelStyle}>Payment methods offered</span>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "18px" }}>
          {PAYMENT_METHODS.map((m) => {
            const on = payments[m.id] !== false;
            return (
              <label key={m.id} style={checkStyle}>
                <input
                  type="checkbox" checked={on} disabled={on && enabledCount === 1}
                  onChange={(e) => setPayments((prev) => ({ ...prev, [m.id]: e.target.checked }))}
                />
                {m.icon} {m.id}
              </label>
            );
          })}
        </div>
        <p style={hintStyle}>At least one method stays on, so customers can always place an order.</p>
      </div>

      <div className="settings-card card" style={{ marginTop: "20px" }}>
        <h3 style={h3Style}>✨ Order Summary Upsell Items</h3>
        <label style={{ ...checkStyle, marginBottom: "16px" }}>
          <input type="checkbox" checked={upsell.enabled} onChange={(e) => setUpsell((prev) => ({ ...prev, enabled: e.target.checked }))} />
          Show this section at checkout
        </label>

        <div className="form-group" style={{ marginBottom: "12px" }}>
          <label style={labelStyle}>Section title</label>
          <input className="form-control" value={upsell.title} onChange={(e) => setUpsell((prev) => ({ ...prev, title: e.target.value }))} />
        </div>
        <div className="form-group" style={{ marginBottom: "18px" }}>
          <label style={labelStyle}>Section text</label>
          <textarea className="form-control" rows={2} value={upsell.subtitle} onChange={(e) => setUpsell((prev) => ({ ...prev, subtitle: e.target.value }))} />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {items.map((item, idx) => (
            <div key={item.id} style={{ border: "1px solid var(--border2)", borderRadius: "10px", padding: "14px", display: "flex", flexDirection: "column", gap: "10px" }}>
              <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
                <div style={{ width: "56px", height: "56px", borderRadius: "8px", overflow: "hidden", background: "var(--surface2)", flexShrink: 0 }}>
                  {item.image && <img src={item.image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
                </div>
                <label className="btn-secondary" style={{ ...smallBtn, display: "inline-block" }}>
                  {uploadingIdx === idx ? "Uploading…" : "Change photo"}
                  <input type="file" accept="image/*" hidden disabled={uploadingIdx !== null} onChange={(e) => uploadImage(idx, e)} />
                </label>
                <div style={{ marginLeft: "auto", display: "flex", gap: "6px" }}>
                  <button type="button" className="btn-secondary" style={smallBtn} disabled={idx === 0} onClick={() => moveItem(idx, -1)} aria-label="Move up">▲</button>
                  <button type="button" className="btn-secondary" style={smallBtn} disabled={idx === items.length - 1} onClick={() => moveItem(idx, 1)} aria-label="Move down">▼</button>
                  <button type="button" className="btn-secondary" style={{ ...smallBtn, color: "#FF5A5A" }} onClick={() => setUpsell((prev) => ({ ...prev, items: prev.items.filter((_, i) => i !== idx) }))}>Remove</button>
                </div>
              </div>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <input required className="form-control" style={{ flex: "2 1 180px", minWidth: 0 }} placeholder="Item name" aria-label="Item name" value={item.name} onChange={(e) => setItem(idx, { name: e.target.value })} />
                <input required type="number" min="0" className="form-control" style={{ flex: "1 1 110px", minWidth: 0 }} placeholder="Price (Rs.)" aria-label="Price in rupees" value={item.price} onChange={(e) => setItem(idx, { price: e.target.value })} />
              </div>
              <textarea className="form-control" rows={2} placeholder="Short description" aria-label="Short description" value={item.desc} onChange={(e) => setItem(idx, { desc: e.target.value })} />
            </div>
          ))}
        </div>

        <div style={{ display: "flex", gap: "10px", marginTop: "14px", flexWrap: "wrap" }}>
          <button
            type="button" className="btn-secondary"
            onClick={() => setUpsell((prev) => ({ ...prev, items: [...prev.items, { id: `upsell_${Date.now().toString(36)}`, name: "", price: 0, image: "", desc: "" }] }))}
          >
            + Add Item
          </button>
          <button
            type="button" className="btn-secondary"
            onClick={() => { if (confirm("Replace the list with the four original items?")) setUpsell({ ...DEFAULT_UPSELL, items: DEFAULT_UPSELL.items.map((i) => ({ ...i })) }); }}
          >
            Restore originals
          </button>
        </div>
      </div>
    </>
  );
}
