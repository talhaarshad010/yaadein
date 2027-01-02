"use client";

import { useState } from "react";

const CLOUDINARY_CLOUD = "hpikhwjw";
const CLOUDINARY_PRESET = "ml_default";

function LogoField({ label, hint, value, fallback, onChange }) {
  const [busy, setBusy] = useState(false);

  const upload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("upload_preset", CLOUDINARY_PRESET);
      const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD}/image/upload`, { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || "Image upload failed");
      onChange(data.secure_url);
    } catch (err) {
      alert(`Upload failed: ${err.message}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ flex: "1 1 260px", minWidth: 0 }}>
      <span style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 6 }}>{label}</span>
      <div style={{ background: "#080605", border: "1px solid var(--border)", borderRadius: 8, height: 96, display: "flex", alignItems: "center", justifyContent: "center", padding: 12, marginBottom: 8 }}>
        <img src={value || fallback} alt={`${label} preview`} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />
      </div>
      <input type="file" accept="image/*" aria-label={`Upload ${label.toLowerCase()}`} disabled={busy} onChange={upload} style={{ width: "100%", color: "#fff", fontSize: 12 }} />
      <p style={{ fontSize: 11, color: "var(--text2)", margin: "6px 0 0", lineHeight: 1.5 }}>{busy ? "Uploading…" : hint}</p>
      {value && (
        <button type="button" onClick={() => onChange("")} style={{ marginTop: 6, background: "none", border: "none", color: "#FF7777", fontSize: 12, cursor: "pointer", padding: 0 }}>
          Use the original logo
        </button>
      )}
    </div>
  );
}

export default function BrandLogoEditor({ navigation, onChange }) {
  const height = Number(navigation.headerLogoHeight) || 38;
  return (
    <div>
      <h4 style={{ fontSize: 15, color: "var(--accent)", margin: "0 0 12px" }}>Logo</h4>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 20 }}>
        <LogoField label="Header logo" hint="Shown at the top of every page. A light logo on a transparent background works best." value={navigation.headerLogoUrl || ""} fallback="/images/logo-white.png" onChange={(url) => onChange({ headerLogoUrl: url })} />
        <LogoField label="Footer logo" hint="Shown at the bottom of every page." value={navigation.footerLogoUrl || ""} fallback="/images/logo-white-orig.png" onChange={(url) => onChange({ footerLogoUrl: url })} />
      </div>
      <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginTop: 14, maxWidth: 320 }}>
        Header logo height ({height}px)
        <input type="range" min="24" max="52" value={height} onChange={(e) => onChange({ headerLogoHeight: Number(e.target.value) })} style={{ display: "block", width: "100%", marginTop: 6 }} />
      </label>
    </div>
  );
}
