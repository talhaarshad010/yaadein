"use client";

// ---------------------------------------------------------------------------
// Customer-facing tools that used to exist only on the service pages, packaged
// as blocks so they can be dropped on any page:
//
//   before-after : the drag-to-compare slider
//   photo-upload : sends a customer's photo to Customer Queries in the admin
//   order-notes  : notes that follow the customer to the checkout form
// ---------------------------------------------------------------------------

import { useEffect, useId, useRef, useState } from "react";
import { ref, push, set } from "firebase/database";
import { db } from "../firebase";
import BeforeAfterSlider from "../../app/(app)/components/BeforeAfterSlider";

const CLOUDINARY_CLOUD = "hpikhwjw";
const CLOUDINARY_PRESET = "ml_default";
const MAX_PHOTO_MB = 10;
export const ORDER_NOTES_KEY = "fs_order_notes";

const fieldStyle = (accent) => ({
  width: "100%",
  boxSizing: "border-box",
  background: "rgba(255,255,255,0.04)",
  border: `1px solid ${accent}55`,
  borderRadius: 8,
  padding: "12px 14px",
  color: "#F4EFE6",
  fontSize: 14,
  fontFamily: "inherit",
});

const labelStyle = { display: "flex", flexDirection: "column", gap: 6, fontSize: 13, color: "#C5B6A5", textAlign: "left" };

export function BeforeAfterBlock({ block, isEditor }) {
  if (!block.beforeUrl || !block.afterUrl) {
    if (!isEditor) return null;
    return (
      <div style={{ padding: "40px 20px", textAlign: "center", border: "1px dashed rgba(181,139,92,.45)", borderRadius: 12, fontSize: 13, color: "#9A8A79" }}>
        Add a Before photo and an After photo in the Content section.
      </div>
    );
  }
  return (
    <figure style={{ margin: "0 auto", width: "100%", maxWidth: block.sliderMaxWidth || "800px" }}>
      {/* In the editor a drag moves the block, so the slider itself stays still. */}
      <div style={{ pointerEvents: isEditor ? "none" : "auto" }}>
        <BeforeAfterSlider
          before={block.beforeUrl}
          after={block.afterUrl}
          labelBefore={block.labelBefore || "Before"}
          labelAfter={block.labelAfter || "After"}
          style={{ aspectRatio: (block.aspectRatio || "4/3").replace("/", " / ") }}
        />
      </div>
      {block.caption && <figcaption style={{ marginTop: 12, fontSize: 13, color: "#9A8A79", textAlign: "center" }}>{block.caption}</figcaption>}
    </figure>
  );
}

export function PhotoUploadBlock({ block, isEditor }) {
  const accent = block.accentColor || "#B58B5C";
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [form, setForm] = useState({ name: "", phone: "", notes: "" });
  const [status, setStatus] = useState("idle"); // idle | sending | sent
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const pick = (e) => {
    const next = e.target.files?.[0];
    e.target.value = "";
    if (!next) return;
    if (!next.type.startsWith("image/")) return setError("Please choose an image file.");
    if (next.size > MAX_PHOTO_MB * 1024 * 1024) return setError(`That photo is over ${MAX_PHOTO_MB} MB. Please choose a smaller one.`);
    setError("");
    setFile(next);
    setPreview(URL.createObjectURL(next));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (isEditor || status === "sending") return;
    const name = form.name.trim();
    const phone = form.phone.trim();
    if (!file) return setError("Please choose a photo first.");
    if (!name) return setError("Please enter your name.");
    if (phone.replace(/\D/g, "").length < 7) return setError("Please enter a valid phone number.");

    setError("");
    setStatus("sending");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("upload_preset", CLOUDINARY_PRESET);
      const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD}/image/upload`, { method: "POST", body: fd });
      if (!res.ok) throw new Error("upload failed");
      const photo = (await res.json()).secure_url;

      const ref_ = `QR-${Date.now().toString(36).toUpperCase().slice(-6)}`;
      const payload = {
        reference: ref_,
        status: "New",
        createdAt: Date.now(),
        service: { slug: "photo-upload", title: block.requestTitle || "Photo Upload" },
        customer: { name, phone, email: "" },
        notes: form.notes.trim(),
        photo,
      };
      await set(push(ref(db, "quote_requests")), payload);
      fetch("/api/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "query", queryData: payload }),
      }).catch((err) => console.error("ntfy notification error:", err));

      setReference(ref_);
      setStatus("sent");
    } catch (err) {
      console.error("Photo upload failed:", err);
      setError("We could not send your photo. Please try again.");
      setStatus("idle");
    }
  };

  if (status === "sent") {
    return (
      <div role="status" style={{ padding: "32px 20px", textAlign: "center", border: `1px solid ${accent}55`, borderRadius: 12 }}>
        <p style={{ margin: 0, fontSize: 17, fontWeight: 700, color: "#F4EFE6" }}>{block.successText || "Thank you! We have your photo."}</p>
        <p style={{ margin: "8px 0 0", fontSize: 13, color: "#9A8A79" }}>Your reference is <strong style={{ color: accent }}>{reference}</strong></p>
      </div>
    );
  }

  const update = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  return (
    <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 14, width: "100%", maxWidth: 560, margin: "0 auto" }}>
      {block.title && <h3 style={{ margin: 0, fontSize: 22, color: "#F4EFE6", fontFamily: "inherit" }}>{block.title}</h3>}
      {block.text && <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: "#C5B6A5" }}>{block.text}</p>}

      <button
        type="button"
        onClick={() => !isEditor && inputRef.current?.click()}
        style={{ border: `1px dashed ${accent}`, background: `${accent}14`, borderRadius: 12, padding: preview ? 12 : "30px 20px", color: accent, fontSize: 14, fontWeight: 700, fontFamily: "inherit", cursor: "pointer" }}
      >
        {preview && <img src={preview} alt="Your chosen photo" style={{ display: "block", maxWidth: "100%", maxHeight: 260, margin: "0 auto 10px", borderRadius: 8 }} />}
        {preview ? "Change photo" : block.buttonText || "Upload Photo"}
      </button>
      <input ref={inputRef} type="file" accept="image/*" onChange={pick} hidden />

      <label style={labelStyle}>Your name<input value={form.name} onChange={update("name")} autoComplete="name" style={fieldStyle(accent)} /></label>
      <label style={labelStyle}>Phone / WhatsApp<input type="tel" value={form.phone} onChange={update("phone")} autoComplete="tel" style={fieldStyle(accent)} /></label>
      {block.showNotes !== false && (
        <label style={labelStyle}>Notes (optional)<textarea rows={3} maxLength={1000} value={form.notes} onChange={update("notes")} style={{ ...fieldStyle(accent), resize: "vertical" }} /></label>
      )}

      {error && <p role="alert" style={{ margin: 0, fontSize: 13, color: "#FF8A8A" }}>{error}</p>}
      <button type="submit" disabled={status === "sending"} style={{ background: accent, color: "#0C0A08", border: "none", borderRadius: 999, padding: "14px 28px", fontSize: 13, fontWeight: 800, fontFamily: "inherit", cursor: "pointer", opacity: status === "sending" ? 0.6 : 1 }}>
        {status === "sending" ? "Sending…" : block.submitText || "Send to the Studio"}
      </button>
    </form>
  );
}

export function OrderNotesBlock({ block, isEditor }) {
  const accent = block.accentColor || "#B58B5C";
  const id = useId();
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (isEditor) return;
    try { setNotes(localStorage.getItem(ORDER_NOTES_KEY) || ""); } catch {}
  }, [isEditor]);

  const change = (e) => {
    const value = e.target.value;
    setNotes(value);
    if (isEditor) return;
    try {
      if (value.trim()) localStorage.setItem(ORDER_NOTES_KEY, value);
      else localStorage.removeItem(ORDER_NOTES_KEY);
    } catch {}
  };

  return (
    <div style={{ width: "100%", maxWidth: 560, margin: "0 auto", textAlign: "left" }}>
      <label htmlFor={id} style={{ display: "block", fontSize: 15, fontWeight: 700, color: "#F4EFE6", marginBottom: 8 }}>{block.label || "Additional Notes"}</label>
      <textarea id={id} rows={4} maxLength={1000} value={notes} onChange={change} placeholder={block.placeholder || ""} style={{ ...fieldStyle(accent), resize: "vertical" }} />
      <p style={{ margin: "8px 0 0", fontSize: 12.5, color: "#9A8A79" }}>
        {notes.trim() ? "Saved. We'll add this to your order at checkout." : block.hint || "We'll add this to your order at checkout."}
      </p>
    </div>
  );
}
