"use client";

import { useEffect, useRef, useState } from "react";

const FONT_SIZE_OPTIONS = ["12px", "14px", "15px", "16px", "18px", "20px", "24px", "28px", "32px", "36px"];
const FONT_FAMILY_OPTIONS = [
  { label: "Default Font", value: "" },
  { label: "Classic Serif (EB Garamond)", value: "'EB Garamond', Georgia, serif" },
  { label: "Display Serif (Playfair)", value: "'Playfair Display', Georgia, serif" },
  { label: "Luxury Display (Cinzel)", value: "'Cinzel', serif" },
  { label: "Studio Sans (DM Sans)", value: "'DM Sans', sans-serif" },
  { label: "Typewriter", value: "'Special Elite', monospace" },
];

function plainTextToHtml(text) {
  if (!text) return "";
  if (/<[a-z][\s\S]*>/i.test(text)) return text;
  return text
    .split(/\n{2,}/)
    .map((block) => `<p>${block.replace(/\n/g, "<br/>")}</p>`)
    .join("");
}

export default function RichTextEditor({ value = "", onChange, placeholder = "Write your policy content here...", defaultTemplate = "" }) {
  const editorRef = useRef(null);
  const lastHtmlRef = useRef(null);
  const [sourceMode, setSourceMode] = useState(false);
  const [textColor, setTextColor] = useState("#F5F0E8");
  const [highlightColor, setHighlightColor] = useState("#2A2116");
  const [selectedHeading, setSelectedHeading] = useState("p");
  const [selectedFontSize, setSelectedFontSize] = useState("");
  const [selectedFontFamily, setSelectedFontFamily] = useState("");

  // Keep contentEditable synced when value changes externally (e.g. Firebase initial load or Load Template)
  useEffect(() => {
    if (sourceMode) return;
    const el = editorRef.current;
    if (!el) return;
    const normalized = plainTextToHtml(value);
    if (lastHtmlRef.current !== normalized && el.innerHTML !== normalized) {
      el.innerHTML = normalized;
      lastHtmlRef.current = normalized;
    }
  }, [value, sourceMode]);

  const emitChange = () => {
    const el = editorRef.current;
    if (!el) return;
    const html = el.innerHTML;
    lastHtmlRef.current = html;
    if (onChange) onChange(html);
  };

  const exec = (cmd, arg = null) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    try {
      document.execCommand("styleWithCSS", false, true);
    } catch {
      // ignore if unsupported
    }
    document.execCommand(cmd, false, arg);
    emitChange();
  };

  const applyHeading = (tag) => {
    setSelectedHeading(tag);
    exec("formatBlock", `<${tag}>`);
  };

  const applyFontSize = (sizePx) => {
    setSelectedFontSize(sizePx);
    if (!sizePx) return;
    const el = editorRef.current;
    if (!el) return;
    el.focus();

    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    if (!el.contains(range.commonAncestorContainer)) return;

    if (range.collapsed) {
      // Apply to nearest block element if no text is selected
      let node = range.startContainer;
      while (node && node !== el && node.nodeType !== 1) node = node.parentNode;
      if (node && node !== el && node.style) {
        node.style.fontSize = sizePx;
        emitChange();
      }
      return;
    }

    // Use execCommand fontSize with a sentinel then replace the generated <font> / inline span cleanly
    document.execCommand("fontSize", false, "7");
    const fontEls = el.querySelectorAll('font[size="7"]');
    fontEls.forEach((f) => {
      const span = document.createElement("span");
      span.style.fontSize = sizePx;
      while (f.firstChild) span.appendChild(f.firstChild);
      f.replaceWith(span);
    });
    // Also convert any browser-generated styleWithCSS xxx-large spans
    const spanEls = el.querySelectorAll('span[style*="xxx-large"], span[style*="-webkit-xxx-large"]');
    spanEls.forEach((sp) => {
      sp.style.fontSize = sizePx;
    });
    emitChange();
  };

  const applyFontFamily = (family) => {
    setSelectedFontFamily(family);
    if (!family) return;
    exec("fontName", family);
  };

  const insertLink = () => {
    const url = prompt("Enter link URL (e.g. https://yaadein.pk or /contact):", "https://");
    if (!url || !url.trim()) return;
    exec("createLink", url.trim());
  };

  const btnStyle = {
    background: "#1B1712",
    border: "1px solid rgba(255,255,255,0.1)",
    color: "#F5F0E8",
    padding: "5px 9px",
    borderRadius: 5,
    fontSize: 12,
    fontWeight: 600,
    cursor: "pointer",
    minWidth: 30,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
  };

  const selectStyle = {
    background: "#1B1712",
    border: "1px solid rgba(255,255,255,0.12)",
    color: "#F5F0E8",
    padding: "5px 8px",
    borderRadius: 5,
    fontSize: 11.5,
    cursor: "pointer",
    outline: "none",
  };

  return (
    <div style={{ border: "1px solid var(--border2, rgba(255,255,255,0.14))", borderRadius: 10, overflow: "hidden", background: "#120F0C" }}>
      <style dangerouslySetInnerHTML={{
        __html: `
          .rte-toolbar-btn:hover { border-color: #C9A84C !important; color: #C9A84C !important; }
          .rte-body { min-height: 360px; max-height: 640px; overflow-y: auto; padding: 20px 22px; color: #E2D9CC; font-size: 15px; line-height: 1.75; outline: none; }
          .rte-body:empty::before { content: attr(data-placeholder); color: rgba(255,255,255,0.28); pointer-events: none; }
          .rte-body h1 { font-size: 30px; color: #C9A84C; margin: 18px 0 10px; font-weight: 700; line-height: 1.25; }
          .rte-body h2 { font-size: 22px; color: #C9A84C; margin: 18px 0 10px; padding-bottom: 6px; border-bottom: 1px solid rgba(201,168,76,0.22); font-weight: 700; line-height: 1.3; }
          .rte-body h3 { font-size: 18px; color: #E8D48B; margin: 14px 0 8px; font-weight: 700; }
          .rte-body h4 { font-size: 15px; color: #F5F0E8; margin: 12px 0 6px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; }
          .rte-body p { margin: 0 0 12px; }
          .rte-body ul, .rte-body ol { padding-left: 24px; margin: 0 0 14px; }
          .rte-body li { margin-bottom: 6px; }
          .rte-body blockquote { border-left: 3px solid #C9A84C; margin: 12px 0; padding: 8px 14px; background: rgba(201,168,76,0.06); color: #DFD5C6; font-style: italic; }
          .rte-body hr { border: none; border-top: 1px solid rgba(201,168,76,0.3); margin: 18px 0; }
          .rte-body a { color: #C9A84C; text-decoration: underline; }
        `
      }} />

      {/* Toolbar */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 6,
          alignItems: "center",
          padding: "10px 12px",
          background: "#181410",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        {/* Heading / Block */}
        <select
          value={selectedHeading}
          onChange={(e) => applyHeading(e.target.value)}
          disabled={sourceMode}
          title="Heading / Paragraph style"
          style={selectStyle}
        >
          <option value="p">Paragraph</option>
          <option value="h1">Heading 1</option>
          <option value="h2">Heading 2</option>
          <option value="h3">Heading 3</option>
          <option value="h4">Heading 4</option>
        </select>

        {/* Font Size */}
        <select
          value={selectedFontSize}
          onChange={(e) => applyFontSize(e.target.value)}
          disabled={sourceMode}
          title="Font Size"
          style={selectStyle}
        >
          <option value="">Font Size</option>
          {FONT_SIZE_OPTIONS.map((sz) => (
            <option key={sz} value={sz}>{sz}</option>
          ))}
        </select>

        {/* Font Family */}
        <select
          value={selectedFontFamily}
          onChange={(e) => applyFontFamily(e.target.value)}
          disabled={sourceMode}
          title="Font Family"
          style={{ ...selectStyle, maxWidth: 160 }}
        >
          {FONT_FAMILY_OPTIONS.map((f) => (
            <option key={f.label} value={f.value}>{f.label}</option>
          ))}
        </select>

        <span style={{ width: 1, height: 22, background: "rgba(255,255,255,0.1)", margin: "0 2px" }} />

        {/* Inline Styles */}
        <button type="button" className="rte-toolbar-btn" style={btnStyle} disabled={sourceMode} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("bold")} title="Bold (⌘B)"><strong>B</strong></button>
        <button type="button" className="rte-toolbar-btn" style={btnStyle} disabled={sourceMode} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("italic")} title="Italic (⌘I)"><em>I</em></button>
        <button type="button" className="rte-toolbar-btn" style={btnStyle} disabled={sourceMode} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("underline")} title="Underline (⌘U)"><u>U</u></button>
        <button type="button" className="rte-toolbar-btn" style={btnStyle} disabled={sourceMode} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("strikeThrough")} title="Strikethrough"><s>S</s></button>

        {/* Colors */}
        <label title="Text Color" style={{ ...btnStyle, gap: 4, padding: "3px 7px" }}>
          <span style={{ fontSize: 11, color: textColor }}>A</span>
          <input
            type="color"
            disabled={sourceMode}
            value={textColor}
            onChange={(e) => { setTextColor(e.target.value); exec("foreColor", e.target.value); }}
            style={{ width: 16, height: 16, border: "none", background: "none", padding: 0, cursor: "pointer" }}
          />
        </label>
        <button
          type="button"
          className="rte-toolbar-btn"
          disabled={sourceMode}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => { setTextColor("#C9A84C"); exec("foreColor", "#C9A84C"); }}
          title="Gold Accent Text"
          style={{ ...btnStyle, color: "#C9A84C", fontSize: 11 }}
        >
          Gold
        </button>
        <label title="Highlight Background" style={{ ...btnStyle, gap: 4, padding: "3px 7px" }}>
          <span style={{ fontSize: 10 }}>BG</span>
          <input
            type="color"
            disabled={sourceMode}
            value={highlightColor}
            onChange={(e) => { setHighlightColor(e.target.value); exec("hiliteColor", e.target.value); }}
            style={{ width: 16, height: 16, border: "none", background: "none", padding: 0, cursor: "pointer" }}
          />
        </label>

        <span style={{ width: 1, height: 22, background: "rgba(255,255,255,0.1)", margin: "0 2px" }} />

        {/* Alignment */}
        <button type="button" className="rte-toolbar-btn" style={btnStyle} disabled={sourceMode} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("justifyLeft")} title="Align Left">⫷</button>
        <button type="button" className="rte-toolbar-btn" style={btnStyle} disabled={sourceMode} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("justifyCenter")} title="Align Center">☰</button>
        <button type="button" className="rte-toolbar-btn" style={btnStyle} disabled={sourceMode} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("justifyRight")} title="Align Right">⫸</button>

        <span style={{ width: 1, height: 22, background: "rgba(255,255,255,0.1)", margin: "0 2px" }} />

        {/* Lists & Structure */}
        <button type="button" className="rte-toolbar-btn" style={btnStyle} disabled={sourceMode} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("insertUnorderedList")} title="Bullet List">• List</button>
        <button type="button" className="rte-toolbar-btn" style={btnStyle} disabled={sourceMode} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("insertOrderedList")} title="Numbered List">1. List</button>
        <button type="button" className="rte-toolbar-btn" style={btnStyle} disabled={sourceMode} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("formatBlock", "<blockquote>")} title="Quote">❝</button>
        <button type="button" className="rte-toolbar-btn" style={btnStyle} disabled={sourceMode} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("insertHorizontalRule")} title="Horizontal Divider">—</button>
        <button type="button" className="rte-toolbar-btn" style={btnStyle} disabled={sourceMode} onMouseDown={(e) => e.preventDefault()} onClick={insertLink} title="Insert Link">🔗</button>
        <button type="button" className="rte-toolbar-btn" style={btnStyle} disabled={sourceMode} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("unlink")} title="Remove Link">⛓✕</button>

        <span style={{ width: 1, height: 22, background: "rgba(255,255,255,0.1)", margin: "0 2px" }} />

        {/* Undo / Redo / Clear */}
        <button type="button" className="rte-toolbar-btn" style={btnStyle} disabled={sourceMode} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("undo")} title="Undo">↶</button>
        <button type="button" className="rte-toolbar-btn" style={btnStyle} disabled={sourceMode} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("redo")} title="Redo">↷</button>
        <button type="button" className="rte-toolbar-btn" style={{ ...btnStyle, fontSize: 11 }} disabled={sourceMode} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("removeFormat")} title="Clear Formatting">Tx</button>

        {/* Right side: Load Template & HTML Toggle */}
        <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
          {defaultTemplate && (
            <button
              type="button"
              className="rte-toolbar-btn"
              onClick={() => {
                if (!value || confirm("Replace current content with the default formatted policy template?")) {
                  lastHtmlRef.current = defaultTemplate;
                  if (editorRef.current) editorRef.current.innerHTML = defaultTemplate;
                  if (onChange) onChange(defaultTemplate);
                }
              }}
              style={{ ...btnStyle, fontSize: 11, color: "#dfc38a", borderColor: "rgba(201,168,76,0.35)" }}
            >
              Load Default Template
            </button>
          )}
          <button
            type="button"
            className="rte-toolbar-btn"
            onClick={() => setSourceMode((v) => !v)}
            style={{
              ...btnStyle,
              fontSize: 11,
              background: sourceMode ? "rgba(201,168,76,0.2)" : "#1B1712",
              borderColor: sourceMode ? "#C9A84C" : "rgba(255,255,255,0.1)",
              color: sourceMode ? "#C9A84C" : "#A8A08C",
            }}
          >
            {sourceMode ? "Visual Editor" : "</> HTML"}
          </button>
        </div>
      </div>

      {/* Editor Surface */}
      {sourceMode ? (
        <textarea
          value={value || ""}
          onChange={(e) => {
            lastHtmlRef.current = e.target.value;
            if (onChange) onChange(e.target.value);
          }}
          rows={18}
          style={{
            width: "100%",
            background: "#0E0C0A",
            color: "#DFD5C6",
            border: "none",
            padding: 18,
            fontFamily: "monospace",
            fontSize: 12.5,
            lineHeight: 1.6,
            outline: "none",
            resize: "vertical",
            boxSizing: "border-box",
          }}
        />
      ) : (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={emitChange}
          onBlur={emitChange}
          data-placeholder={placeholder}
          className="rte-body"
        />
      )}
    </div>
  );
}
