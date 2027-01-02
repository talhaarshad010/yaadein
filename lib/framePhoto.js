// ---------------------------------------------------------------------------
// How the sample photo sits inside a frame.
//
// One place for the home, catalog, collection and product pages, so a change in
// Frame Catalog looks the same everywhere. With nothing saved on the frame the
// result is exactly the look those pages had before these options existed.
// ---------------------------------------------------------------------------

export const PHOTO_FITS = [
  { value: "", label: "Standard (recommended)" },
  { value: "cover", label: "Fill the frame (may crop)" },
  { value: "contain", label: "Show the whole photo" },
  { value: "fill", label: "Stretch to fit" },
];

const pad = (v, fallback) => (Number(v) > 0 ? Number(v) : fallback);

/**
 * `insetGames`: board games normally sit inside the frame's opening so the whole
 * board stays visible. The product page shows them full size instead.
 */
export function framePhotoLayout(frame, { isGame = false, isLandscape = false, insetGames = true } = {}) {
  const f = frame || {};
  const fit = ["cover", "contain", "fill"].includes(f.photoFit) ? f.photoFit : "";
  const zoom = Math.min(200, Math.max(50, Number(f.photoZoom) || 100)) / 100;
  const useMargins = !!f.photoUseMargins || (isGame && insetGames);
  const m = useMargins
    ? { top: pad(f.paddingTop, 4.5), right: pad(f.paddingRight, 6.8), bottom: pad(f.paddingBottom, 4.5), left: pad(f.paddingLeft, 6.8) }
    : { top: 0, right: 0, bottom: 0, left: 0 };

  // Landscape frames are the portrait frame turned 90°, with the photo turned
  // back inside it, so its width and height swap relative to the opening.
  let width = "100%";
  let height = "100%";
  if (isLandscape) {
    if (fit || f.photoUseMargins) {
      const ratio = 1.5 * ((100 - m.top - m.bottom) / (100 - m.left - m.right || 1));
      width = `${(ratio * 100).toFixed(3)}%`;
      height = `${(100 / ratio).toFixed(3)}%`;
    } else {
      width = "152%";
      height = "152%";
    }
  }

  return {
    box: { top: `${m.top}%`, right: `${m.right}%`, bottom: `${m.bottom}%`, left: `${m.left}%` },
    width,
    height,
    objectFit: fit || (isGame ? "fill" : "cover"),
    scale: zoom === 1 ? "" : ` scale(${zoom})`,
  };
}
