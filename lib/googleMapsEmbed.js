export const DEFAULT_STUDIO_MAP_URL =
  "https://maps.google.com/maps?q=Johar%20Town,%20Lahore,%20Pakistan&t=&z=14&ie=UTF8&iwloc=&output=embed";

/**
 * Accepts almost anything an admin might paste into "Google Maps Embed URL":
 *  - Full `<iframe src="https://www.google.com/maps/embed?pb=..."></iframe>` HTML
 *  - Direct embed URL (`https://www.google.com/maps/embed?pb=...` or `output=embed`)
 *  - Standard Google Maps browser URL (`https://www.google.com/maps/place/.../@lat,lng,15z`)
 *  - Raw coordinates (`31.4697, 74.2728`)
 *  - Plain address text (`Block H3, Johar Town, Lahore`)
 *
 * Returns `{ src, warning }` where `src` is always a valid iframe-embeddable URL.
 */
export function resolveGoogleMapsEmbed(rawInput, latInput, lngInput, zoomInput) {
  const parsedZoom = parseInt(zoomInput, 10);
  const defaultZoom = Number.isFinite(parsedZoom) ? Math.min(21, Math.max(1, parsedZoom)) : 15;

  const fallbackFromCoords = () => {
    const lat = parseFloat(latInput);
    const lng = parseFloat(lngInput);
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      return `https://maps.google.com/maps?q=${lat},${lng}&t=&z=${defaultZoom}&ie=UTF8&iwloc=&output=embed`;
    }
    return DEFAULT_STUDIO_MAP_URL;
  };

  let raw = String(rawInput || "").trim();
  if (!raw) {
    return { src: fallbackFromCoords(), warning: "" };
  }

  // 1. If user pasted the full <iframe ... src="..."></iframe> HTML from Google Maps
  if (/<iframe/i.test(raw)) {
    const match = raw.match(/src\s*=\s*["']([^"']+)["']/i);
    if (match && match[1]) {
      raw = match[1].replace(/&amp;/g, "&").trim();
    }
  }

  // 2. Short links like https://maps.app.goo.gl/... cannot be embedded in an iframe directly
  if (/^https?:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps)/i.test(raw)) {
    return {
      src: fallbackFromCoords(),
      warning:
        "Short links (maps.app.goo.gl) are blocked by Google inside iframes. Open the link in your browser, then either paste the full address-bar URL, copy the 'Embed a map' HTML, or enter Latitude & Longitude above.",
    };
  }

  // 3. Already a valid Google Maps embed URL
  if (/^https?:\/\//i.test(raw) && (/\/maps\/embed/i.test(raw) || /[?&]output=embed(&|$)/i.test(raw))) {
    return { src: raw, warning: "" };
  }

  // 4. Raw coordinates pasted directly (e.g. "31.4697, 74.2728")
  const coordOnly = raw.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
  if (coordOnly) {
    return {
      src: `https://maps.google.com/maps?q=${coordOnly[1]},${coordOnly[2]}&t=&z=${defaultZoom}&ie=UTF8&iwloc=&output=embed`,
      warning: "",
    };
  }

  // 5. Standard Google Maps browser URL — extract coordinates, query, or place name
  if (/^https?:\/\//i.test(raw) && /google\.[^/]+\/maps|maps\.google\./i.test(raw)) {
    // Prefer exact pin coordinates (!3dLAT!4dLNG) when present
    const pinMatch = raw.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
    if (pinMatch) {
      const zMatch = raw.match(/@-?\d+(?:\.\d+)?,-?\d+(?:\.\d+)?,(\d+(?:\.\d+)?)z/);
      const z = zMatch ? Math.min(21, Math.max(1, Math.round(parseFloat(zMatch[1])))) : defaultZoom;
      return {
        src: `https://maps.google.com/maps?q=${pinMatch[1]},${pinMatch[2]}&t=&z=${z}&ie=UTF8&iwloc=&output=embed`,
        warning: "",
      };
    }

    // Check URL query parameters (?q=..., ?query=..., ?ll=...)
    try {
      const u = new URL(raw);
      const qParam = u.searchParams.get("q") || u.searchParams.get("query") || u.searchParams.get("ll");
      if (qParam) {
        const zParam = parseInt(u.searchParams.get("z") || "", 10);
        const z = Number.isFinite(zParam) ? Math.min(21, Math.max(1, zParam)) : defaultZoom;
        return {
          src: `https://maps.google.com/maps?q=${encodeURIComponent(qParam)}&t=&z=${z}&ie=UTF8&iwloc=&output=embed`,
          warning: "",
        };
      }
    } catch {
      // ignore malformed URL
    }

    // Check viewport coordinates (/@lat,lng,15z)
    const atMatch = raw.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)(?:,(\d+(?:\.\d+)?)z)?/);
    if (atMatch) {
      const z = atMatch[3] ? Math.min(21, Math.max(1, Math.round(parseFloat(atMatch[3])))) : defaultZoom;
      return {
        src: `https://maps.google.com/maps?q=${atMatch[1]},${atMatch[2]}&t=&z=${z}&ie=UTF8&iwloc=&output=embed`,
        warning: "",
      };
    }

    // Check /maps/place/<PlaceName>
    const placeMatch = raw.match(/\/maps\/place\/([^/@?]+)/i);
    if (placeMatch && placeMatch[1]) {
      const place = decodeURIComponent(placeMatch[1].replace(/\+/g, " "));
      return {
        src: `https://maps.google.com/maps?q=${encodeURIComponent(place)}&t=&z=${defaultZoom}&ie=UTF8&iwloc=&output=embed`,
        warning: "",
      };
    }

    // Last-resort: append output=embed to a maps.google.com URL
    const sep = raw.includes("?") ? "&" : "?";
    return { src: `${raw}${sep}output=embed`, warning: "" };
  }

  // 6. Any other non-URL text treated as a location search query
  if (!/^https?:\/\//i.test(raw)) {
    return {
      src: `https://maps.google.com/maps?q=${encodeURIComponent(raw)}&t=&z=${defaultZoom}&ie=UTF8&iwloc=&output=embed`,
      warning: "",
    };
  }

  return { src: raw, warning: "" };
}

export function sanitizePolicyHtml(html) {
  if (!html) return "";
  return String(html)
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, "")
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/href\s*=\s*["']\s*javascript:[^"']*["']/gi, 'href="#"');
}

export function isRichHtml(str) {
  return typeof str === "string" && /<[a-z][\s\S]*>/i.test(str);
}
