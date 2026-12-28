export function slugifyCategory(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function formatCategorySlug(slug) {
  return String(slug || "")
    .trim()
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function isBoardGameCategory(cat) {
  const s = String(cat || "").toLowerCase();
  return s.includes("board game") || s === "board-game" || s === "board-games";
}

export function isBuiltInCategory(cat) {
  const slug = slugifyCategory(cat);
  return (
    !slug ||
    slug === "portrait" ||
    slug === "landscape" ||
    slug === "board-game" ||
    slug === "board-games" ||
    isBoardGameCategory(cat)
  );
}

export function getCategoryRouteSlug(nameOrSlug) {
  const slug = slugifyCategory(nameOrSlug);
  if (slug === "board-game" || slug === "board-games" || isBoardGameCategory(nameOrSlug)) {
    return "board-games";
  }
  return slug;
}

export function productMatchesCategorySlug(product, rawSlug) {
  if (!product) return false;
  const decoded = (() => {
    try {
      return decodeURIComponent(String(rawSlug || ""));
    } catch {
      return String(rawSlug || "");
    }
  })();
  const targetSlug = slugifyCategory(decoded);
  if (!targetSlug) return false;

  const isGame = isBoardGameCategory(product.category);

  if (targetSlug === "portrait") {
    return !isGame && isBuiltInCategory(product.category) && product.orientation !== "landscape";
  }
  if (targetSlug === "landscape") {
    return !isGame && isBuiltInCategory(product.category) && product.orientation === "landscape";
  }
  if (targetSlug === "board-games" || targetSlug === "board-game") {
    return isGame;
  }

  return slugifyCategory(product.category) === targetSlug;
}

export function buildCustomCategorySections(categoriesList, productsList, featuredFirstFn) {
  const sortFn = typeof featuredFirstFn === "function" ? featuredFirstFn : (list) => list;
  const bySlug = new Map();

  // Preserve admin-defined order from `categories` first
  (categoriesList || []).forEach((cat) => {
    const name = String(cat?.name || "").trim();
    const slug = slugifyCategory(name);
    if (!slug || isBuiltInCategory(name)) return;
    if (!bySlug.has(slug)) {
      bySlug.set(slug, {
        slug,
        name,
        description: String(cat?.description || "").trim(),
        products: [],
      });
    }
  });

  // Also capture any custom category string directly on products (e.g. from CSV imports)
  (productsList || []).forEach((p) => {
    const catName = String(p?.category || "").trim();
    if (!catName || isBuiltInCategory(catName)) return;
    const slug = slugifyCategory(catName);
    if (!slug) return;
    if (!bySlug.has(slug)) {
      bySlug.set(slug, {
        slug,
        name: catName,
        description: "",
        products: [],
      });
    }
    bySlug.get(slug).products.push(p);
  });

  // Only show categories that currently have at least one product
  return Array.from(bySlug.values())
    .filter((section) => section.products.length > 0)
    .map((section) => ({
      ...section,
      description:
        section.description ||
        `Explore our handcrafted ${section.name} collection, crafted with archival materials and studio precision.`,
      products: sortFn(section.products),
    }));
}

export function normalizeFrameSizes(rawSizes, fallback = []) {
  const toFallback = () => (Array.isArray(fallback) ? fallback.map((s) => ({ ...s })) : []);
  if (!rawSizes) return toFallback();

  let list = null;
  if (Array.isArray(rawSizes)) {
    list = rawSizes;
  } else if (typeof rawSizes === "string") {
    const trimmed = rawSizes.trim();
    if (!trimmed) return toFallback();
    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) list = parsed;
      } catch {
        // fall through to pipe syntax
      }
    }
    if (!list) {
      list = trimmed
        .split("|")
        .map((chunk) => chunk.trim())
        .filter(Boolean)
        .map((chunk) => {
          const parts = chunk.split(":").map((p) => p.trim());
          if (parts.length >= 3) {
            return { label: parts[0], displayLabel: parts[1] || parts[0], priceDelta: parseInt(parts[2], 10) || 0 };
          }
          if (parts.length === 2) {
            return { label: parts[0], displayLabel: parts[0], priceDelta: parseInt(parts[1], 10) || 0 };
          }
          return { label: parts[0], displayLabel: parts[0], priceDelta: 0 };
        });
    }
  } else if (typeof rawSizes === "object") {
    list = Object.values(rawSizes);
  }

  if (!Array.isArray(list)) return toFallback();

  const cleaned = list
    .filter((s) => s && typeof s === "object")
    .map((s) => ({
      label: String(s.label || "").trim(),
      displayLabel: String(s.displayLabel || s.label || "").trim(),
      priceDelta: parseInt(s.priceDelta, 10) || 0,
    }))
    .filter((s) => s.label);

  return cleaned.length > 0 ? cleaned : toFallback();
}

export function normalizeBottomCarousel(rawCarousel) {
  if (!rawCarousel) return [];
  let list = null;
  if (Array.isArray(rawCarousel)) {
    list = rawCarousel;
  } else if (typeof rawCarousel === "string") {
    const trimmed = rawCarousel.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) list = parsed;
      } catch {
        // fall through to pipe syntax
      }
    }
    if (!list) {
      list = trimmed.split(/\||\r?\n/).map((u) => u.trim()).filter(Boolean);
    }
  } else if (typeof rawCarousel === "object") {
    list = Object.values(rawCarousel);
  }

  if (!Array.isArray(list)) return [];

  return list
    .map((item) =>
      typeof item === "string"
        ? { imageUrl: item.trim(), title: "", description: "" }
        : {
            imageUrl: String(item?.imageUrl || "").trim(),
            title: String(item?.title || "").trim(),
            description: String(item?.description || "").trim(),
          }
    )
    .filter((item) => item.imageUrl);
}

