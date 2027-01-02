// ---------------------------------------------------------------------------
// Checkout options an admin can change from Settings.
//
// Stored under `settings/` in Firebase. The defaults are what the checkout used
// to hardcode, so nothing changes until someone saves the Settings page.
// ---------------------------------------------------------------------------

export const PAYMENT_METHODS = [
  { id: "EasyPaisa", icon: "📱" },
  { id: "JazzCash", icon: "💸" },
  { id: "Bank Transfer", icon: "🏦" },
];

export const DEFAULT_UPSELL = {
  enabled: true,
  title: "Enhance Your Memories",
  subtitle: "Select professional studio services to complement your premium handcrafted frames.",
  items: [
    {
      id: "editing",
      name: "Photo Editing",
      price: 499,
      image: "/images/fine_art_printing.png",
      desc: "Professional color grading, blemish removal, and brightness adjustment.",
    },
    {
      id: "restoration",
      name: "Old Photo Restoration",
      price: 1499,
      image: "/images/photo_restoration.png",
      desc: "Repair cracks, restore faded colors, and upscale resolutions.",
    },
    {
      id: "boardgames",
      name: "Board Games",
      price: 2499,
      image: "/images/ludo.png",
      desc: "Custom framing setup suited for game prints, puzzle setups, or cards.",
    },
    {
      id: "nikkah",
      name: "Nikkah Naama",
      price: 3999,
      image: "/images/heritage_conservation.png",
      desc: "Premium frame treatment with elegant marriage certificate matting style.",
    },
  ],
};

/** Saved upsell config, or the built-in one when nothing has been saved yet. */
export function resolveUpsell(raw) {
  if (!raw || typeof raw !== "object") {
    return { ...DEFAULT_UPSELL, items: DEFAULT_UPSELL.items.map((i) => ({ ...i })) };
  }
  // Firebase drops empty arrays, so a saved config without items means the admin
  // removed them all — not that the defaults should come back.
  const list = Array.isArray(raw.items) ? raw.items : Object.values(raw.items || {});
  return {
    enabled: raw.enabled !== false,
    title: raw.title ?? DEFAULT_UPSELL.title,
    subtitle: raw.subtitle ?? DEFAULT_UPSELL.subtitle,
    items: list
      .filter((i) => i && typeof i === "object")
      .map((i, idx) => ({
        id: String(i.id || `upsell_${idx}`),
        name: String(i.name || ""),
        price: Math.max(0, parseInt(i.price, 10) || 0),
        image: String(i.image || ""),
        desc: String(i.desc || ""),
      })),
  };
}

/** Payment methods switched on. Never empty: an order always needs one. */
export function resolvePaymentMethods(raw) {
  const on = PAYMENT_METHODS.filter((m) => !raw || raw[m.id] !== false);
  return on.length > 0 ? on : PAYMENT_METHODS;
}
