"use client";

/**
 * Shared configurable CTA / link button row used across Home Page sections.
 * Supports primary (gold), outline (ghost), and subtle text-link variants,
 * plus configurable horizontal alignment ("left" | "center" | "right").
 */
export function normalizeButtons(buttons, fallback = []) {
  if (Array.isArray(buttons)) {
    return buttons
      .filter((b) => b && String(b.label || "").trim())
      .map((b, idx) => ({
        id: b.id || `btn_${idx}`,
        label: String(b.label).trim(),
        url: String(b.url || "#").trim() || "#",
        style: b.style || "primary",
        openInNewTab: !!b.openInNewTab,
      }));
  }
  if (buttons && typeof buttons === "object") {
    return normalizeButtons(Object.values(buttons), fallback);
  }
  return fallback;
}

const ALIGN_MAP = {
  left: "flex-start",
  center: "center",
  right: "flex-end",
};

export default function SectionButtons({
  buttons = [],
  align = "left",
  marginTop = 16,
  gap = 12,
  className = "",
}) {
  const list = normalizeButtons(buttons);
  if (list.length === 0) return null;

  const justifyContent = ALIGN_MAP[align] || "flex-start";

  return (
    <div
      className={`yaadein-section-buttons ${className}`}
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent,
        gap: `${gap}px`,
        marginTop: `${marginTop}px`,
        width: "100%",
      }}
    >
      {list.map((btn, idx) => {
        const isExternal = btn.openInNewTab || /^https?:\/\//i.test(btn.url);
        const targetProps = btn.openInNewTab
          ? { target: "_blank", rel: "noopener noreferrer" }
          : isExternal && btn.openInNewTab !== false
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {};

        if (btn.style === "outline") {
          return (
            <a
              key={btn.id || idx}
              href={btn.url}
              {...targetProps}
              className="yaadein-btn-outline"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                padding: "13px 26px",
                background: "rgba(20, 17, 14, 0.78)",
                border: "1.5px solid var(--accent, #B58B5C)",
                borderRadius: "9999px",
                color: "var(--accent, #B58B5C)",
                fontFamily: "var(--font-display, inherit)",
                fontSize: "12px",
                fontWeight: 700,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                textDecoration: "none",
                boxShadow: "0 4px 14px rgba(0,0,0,0.45)",
                transition: "all 0.2s ease",
              }}
            >
              {btn.label}
            </a>
          );
        }

        if (btn.style === "link") {
          return (
            <a
              key={btn.id || idx}
              href={btn.url}
              {...targetProps}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "8px 6px",
                color: "var(--accent, #B58B5C)",
                fontFamily: "var(--font-typewriter, monospace)",
                fontSize: "13px",
                fontWeight: 700,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                textDecoration: "underline",
                textUnderlineOffset: "5px",
                transition: "opacity 0.2s ease",
              }}
            >
              {btn.label} →
            </a>
          );
        }

        // Default: primary studio pill button
        return (
          <a
            key={btn.id || idx}
            href={btn.url}
            {...targetProps}
            className="btn-premium exquisite-btn"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              padding: "14px 28px",
              background: "linear-gradient(135deg, #B58B5C 0%, #CBA378 50%, #B58B5C 100%)",
              color: "#120B05",
              border: "none",
              borderRadius: "9999px",
              fontFamily: "var(--font-display, inherit)",
              fontSize: "12px",
              fontWeight: 800,
              letterSpacing: "0.09em",
              textTransform: "uppercase",
              textDecoration: "none",
              boxShadow: "0 6px 20px rgba(181, 139, 92, 0.3)",
              transition: "all 0.2s ease",
            }}
          >
            {btn.label}
          </a>
        );
      })}
    </div>
  );
}
