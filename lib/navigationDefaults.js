export const DEFAULT_HEADER_LINKS = [
  { id: "nav_home", label: "Home", url: "/", openInNewTab: false, children: [] },
  { id: "nav_catalog", label: "Catalog", url: "/catalog", openInNewTab: false, children: [] },
  { id: "nav_services", label: "Services", url: "/services", openInNewTab: false, children: [] },
  { id: "nav_track", label: "Track", url: "/track-order", openInNewTab: false, children: [] },
  { id: "nav_contact", label: "Contact", url: "/contact", openInNewTab: false, children: [] },
];

export const DEFAULT_FOOTER_EXPLORE_LINKS = [
  { id: "fe_home", label: "Home", url: "/", openInNewTab: false },
  { id: "fe_catalog", label: "Catalog", url: "/catalog", openInNewTab: false },
  { id: "fe_services", label: "Services", url: "/services", openInNewTab: false },
  { id: "fe_contact", label: "Contact", url: "/contact", openInNewTab: false },
];

export const DEFAULT_FOOTER_POLICY_LINKS = [
  { id: "fp_terms", label: "Terms & Conditions", url: "/terms-and-conditions", openInNewTab: false },
  { id: "fp_refund", label: "Refund Policy", url: "/refund-policy", openInNewTab: false },
  { id: "fp_privacy", label: "Privacy Policy", url: "/privacy-policy", openInNewTab: false },
];

export const DEFAULT_FOOTER_SOCIAL_LINKS = [
  { id: "fs_ig", label: "Instagram: @yaadein.pk", url: "https://www.instagram.com/yaadein.pk/", openInNewTab: true },
  { id: "fs_fb", label: "Facebook: yaadein.pk", url: "https://www.facebook.com/yaadein.pk", openInNewTab: true },
  { id: "fs_tt", label: "TikTok: @yaadein.pk.official", url: "https://www.tiktok.com/@yaadein.pk.official", openInNewTab: true },
];

export const BUILTIN_PAGE_OPTIONS = [
  { label: "Home", url: "/" },
  { label: "Catalog", url: "/catalog" },
  { label: "Services", url: "/services" },
  { label: "Customizer", url: "/customize" },
  { label: "Track Order", url: "/track-order" },
  { label: "Contact", url: "/contact" },
  { label: "Terms & Conditions", url: "/terms-and-conditions" },
  { label: "Refund Policy", url: "/refund-policy" },
  { label: "Privacy Policy", url: "/privacy-policy" },
];

export function toList(val) {
  if (!val) return [];
  return Array.isArray(val) ? val : Object.values(val);
}

export function normalizeNavTree(raw, depth = 0) {
  if (!raw || depth > 2) return [];
  return toList(raw)
    .filter((item) => item && typeof item === "object")
    .map((item, idx) => ({
      id: String(item.id || `nav_${depth}_${idx}_${Date.now().toString(36)}`),
      label: String(item.label || ""),
      url: String(item.url || ""),
      openInNewTab: !!item.openInNewTab,
      children: depth < 2 ? normalizeNavTree(item.children, depth + 1) : [],
    }));
}

export function resolveHeaderLinks(navigation) {
  if (navigation?.headerLinksCustomized) {
    return normalizeNavTree(navigation.headerLinks).filter((item) => item.label.trim());
  }
  const custom = normalizeNavTree(navigation?.headerLinks).filter((item) => item.label.trim());
  return custom.length > 0 ? custom : DEFAULT_HEADER_LINKS;
}
