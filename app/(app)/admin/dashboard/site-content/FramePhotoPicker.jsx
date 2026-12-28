"use client";

import { useState } from "react";

const CLOUDINARY_CLOUD = "hpikhwjw";
const CLOUDINARY_PRESET = "ml_default";

export const DEFAULT_SHOWCASE_FRAME = "/frames/portrait/frame-01-correct-size.webp";
export const DEFAULT_SHOWCASE_PHOTO = "/images/dummyImg.jpg";

/**
 * Visual Frame + Inner Photo picker for lamp-lit Home Page showcase sections
 * (Memories & Daylight and Services Overview).
 */
export default function FramePhotoPicker({
  sectionLabel = "Showcase Visual",
  frames = [],
  frameImageUrl = "",
  photoUrl = "",
  onChangeFrame,
  onChangePhoto,
}) {
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingFrame, setUploadingFrame] = useState(false);

  const activeFrame = frameImageUrl || DEFAULT_SHOWCASE_FRAME;
  const activePhoto = photoUrl || DEFAULT_SHOWCASE_PHOTO;

  const uploadToCloudinary = async (file, setBusy, onDone) => {
    setBusy(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("upload_preset", CLOUDINARY_PRESET);
    try {
      const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD}/image/upload`, {
        method: "POST",
        body: fd,
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error?.message || "Image upload failed");
      }
      const data = await res.json();
      onDone(data.secure_url);
    } catch (err) {
      alert(`Upload failed: ${err.message}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      style={{
        background: "rgba(201, 168, 76, 0.05)",
        border: "1px solid rgba(201, 168, 76, 0.28)",
        borderRadius: 10,
        padding: 16,
        display: "flex",
        flexDirection: "column",
        gap: 14,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
        <div>
          <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "var(--accent)" }}>
            {sectionLabel}: Frame &amp; Inner Photo
          </label>
          <span style={{ fontSize: 11, color: "var(--text2)" }}>
            Choose any frame from your catalog (or upload a custom overlay) and upload the photo displayed inside it.
          </span>
        </div>
        {(frameImageUrl || photoUrl) && (
          <button
            type="button"
            onClick={() => {
              onChangeFrame("");
              onChangePhoto("");
            }}
            style={{
              background: "rgba(255,255,255,0.06)",
              border: "1px solid var(--border)",
              color: "#fff",
              padding: "5px 10px",
              borderRadius: 6,
              fontSize: 11,
              cursor: "pointer",
            }}
          >
            ↺ Reset Frame &amp; Photo
          </button>
        )}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "150px 1fr", gap: 18, alignItems: "start" }}>
        {/* Live Framed Preview */}
        <div
          style={{
            position: "relative",
            width: 150,
            aspectRatio: "2 / 3",
            background: "#120E0A",
            borderRadius: 6,
            overflow: "hidden",
            boxShadow: "0 10px 24px rgba(0,0,0,0.65)",
            border: "1px solid rgba(201,168,76,0.25)",
          }}
        >
          <img
            src={activePhoto}
            alt="Inner photo preview"
            style={{
              position: "absolute",
              inset: "6.5%",
              width: "87%",
              height: "87%",
              objectFit: "cover",
              zIndex: 1,
            }}
          />
          <img
            src={activeFrame}
            alt="Selected frame preview"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "fill",
              zIndex: 2,
              pointerEvents: "none",
            }}
          />
        </div>

        {/* Right controls: Photo upload + Frame catalog picker */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14, minWidth: 0 }}>
          {/* Inner Photo */}
          <div style={{ background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 8, padding: 12 }}>
            <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#fff", marginBottom: 6 }}>
              1. Inner Photo (Displayed inside the Frame)
            </label>
            <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
              <input
                type="file"
                accept="image/*"
                disabled={uploadingPhoto}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) uploadToCloudinary(file, setUploadingPhoto, onChangePhoto);
                  e.target.value = "";
                }}
                style={{ flex: 1, background: "#14100B", border: "1px solid var(--border)", color: "#fff", padding: 6, borderRadius: 5, fontSize: 11 }}
              />
              {uploadingPhoto && <span style={{ fontSize: 11, color: "var(--accent)", fontWeight: 600 }}>Uploading...</span>}
            </div>
            <input
              type="text"
              value={photoUrl || ""}
              onChange={(e) => onChangePhoto(e.target.value)}
              placeholder={`Default: ${DEFAULT_SHOWCASE_PHOTO}`}
              style={{ width: "100%", background: "#14100B", border: "1px solid var(--border)", color: "#fff", padding: 7, borderRadius: 5, fontSize: 11, fontFamily: "monospace", boxSizing: "border-box" }}
            />
          </div>

          {/* Frame Selector */}
          <div style={{ background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 8, padding: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: "#fff" }}>
                2. Frame Style (Pick from Catalog or Upload Custom)
              </label>
              <span style={{ fontSize: 10, color: "var(--text2)" }}>{frames.length} catalog frames</span>
            </div>

            {frames.length > 0 && (
              <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 8, marginBottom: 8 }}>
                <button
                  type="button"
                  onClick={() => onChangeFrame(DEFAULT_SHOWCASE_FRAME)}
                  style={{
                    flexShrink: 0,
                    width: 68,
                    background: activeFrame === DEFAULT_SHOWCASE_FRAME ? "rgba(201,168,76,0.22)" : "#14100B",
                    border: `1.5px solid ${activeFrame === DEFAULT_SHOWCASE_FRAME ? "var(--accent)" : "var(--border)"}`,
                    borderRadius: 6,
                    padding: 5,
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  <img src={DEFAULT_SHOWCASE_FRAME} alt="Default" style={{ width: 42, height: 56, objectFit: "contain" }} />
                  <span style={{ fontSize: 9, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "100%" }}>Default</span>
                </button>

                {frames.map((f) => {
                  const isSelected = activeFrame === f.imageUrl;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => onChangeFrame(f.imageUrl)}
                      style={{
                        flexShrink: 0,
                        width: 68,
                        background: isSelected ? "rgba(201,168,76,0.22)" : "#14100B",
                        border: `1.5px solid ${isSelected ? "var(--accent)" : "var(--border)"}`,
                        borderRadius: 6,
                        padding: 5,
                        cursor: "pointer",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      <img
                        src={f.imageUrl || f.thumbnailUrl}
                        alt={f.name}
                        style={{ width: 42, height: 56, objectFit: "contain" }}
                      />
                      <span style={{ fontSize: 9, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "100%" }}>
                        {f.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <input
                type="file"
                accept="image/*"
                disabled={uploadingFrame}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) uploadToCloudinary(file, setUploadingFrame, onChangeFrame);
                  e.target.value = "";
                }}
                style={{ flex: 1, background: "#14100B", border: "1px solid var(--border)", color: "#fff", padding: 6, borderRadius: 5, fontSize: 11 }}
              />
              {uploadingFrame && <span style={{ fontSize: 11, color: "var(--accent)", fontWeight: 600 }}>Uploading...</span>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
