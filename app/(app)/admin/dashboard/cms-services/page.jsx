"use client";

import { useState, useEffect } from "react";
import { ref, onValue, set } from "firebase/database";
import { db } from "../../../../../lib/firebase";
import FrameLoader from "../../../components/FrameLoader";

// Mirrors the list the service page used to hardcode. Seeded into the editor so
// an admin starts from the current live behaviour instead of a blank slate.
export const DEFAULT_SIZE_OPTIONS = [
  { id: "digital_only", label: "Digital Copy Only (Digital Delivery)", price: 0, kind: "digital" },
  { id: "12x18", label: '12" x 18" (Standard)', price: 0, kind: "fixed" },
  { id: "16x24", label: '16" x 24"', price: 1500, kind: "fixed" },
  { id: "20x30", label: '20" x 30" (Large)', price: 3500, kind: "fixed" },
  { id: "24x36", label: '24" x 36" (Statement)', price: 6000, kind: "fixed" },
  { id: "custom", label: "Custom Dimensions (Custom Quote)", price: 0, kind: "custom" },
];

/** Seed the editor from the built-in list, priced off this service's base. */
export const seedSizeOptions = (priceInfo) => {
  const base = parseInt(String(priceInfo || "").match(/Rs\.?\s*([\d,]+)/)?.[1]?.replace(/,/g, "") || "0", 10) || 0;
  return DEFAULT_SIZE_OPTIONS.map((o) => ({ ...o, price: o.kind === "fixed" ? base + o.price : 0 }));
};

export const INITIAL_DEFAULT_SERVICES = [
  {
    id: "instagram-mirror-selfie",
    title: "Instagram Mirror Selfie Frame",
    slug: "instagram-mirror-selfie",
    tagline: "Viral Interactive Selfie Mirror",
    shortDesc: "Transform your space with a custom-crafted Instagram Reel & Post mirror frame. Complete with personalized handle, verified badge, likes count, custom audio title, and high-clarity HD mirror center for unforgettable selfies.",
    detailedText: "Take your selfie game and interior decor to the next level with our handcrafted Instagram Mirror Selfie Frame. Designed to replicate an authentic Instagram Reel UI complete with your custom handle, blue verified checkmark, custom audio name, and engagement stats. Featuring a high-definition shatterproof mirror at its center, this frame turns everyday mirror selfies into viral social media moments. It is tailor-made for cafes, fashion boutiques, photo studios, and modern bedrooms looking to add a stylish, interactive aesthetic centerpiece.",
    priceInfo: "Custom mirror frames start from Rs. 4,999 depending on size and acrylic finishes.",
    imageUrl: "/images/instagram_mirror_selfie.jpg",
    featuredImage: "/images/instagram_mirror_selfie.jpg",
    images: ["/images/instagram_mirror_selfie.jpg"],
    bottomCarouselImages: [],
    videoUrl: "",
    videoUrl2: "",
    videos: [],
    orientation: "portrait",
    enableUploadPhoto: false,
    enableChooseFrame: false,
    enableSelectSize: true,
    sizeOptions: [],
    enableMultipleImages: true,
    enableNotes: false,
    enableNavigationButton: true,
    features: [
      "Custom engraved Instagram Reel UI (Username, verified badge & audio)",
      "High-definition shatterproof studio acrylic mirror",
      "Interactive social stats: Likes, Comments, Shares & Bookmarks",
      "Perfect aesthetic focal point for cafés, boutiques, studios & bedrooms",
      "Includes solid wood back support and heavy-duty wall mounting hardware"
    ],
    ctaText: "Explore Details",
    ctaLink: "/services/instagram-mirror-selfie",
  },
  {
    id: "nikkahnama-framing",
    title: "Nikkah Nama Framing",
    slug: "nikkahnama-framing",
    tagline: "Preserve Your Sacred Bond",
    shortDesc: "Preserve the most sacred contract of your life in a premium handcrafted frame. We specialize in archival-grade Nikkah Nama framing, utilizing acid-free mounts and museum glass to ensure your signature bond stays protected and visually stunning for generations.",
    detailedText: "Your Nikkah Nama is more than just a document — it is the celebration of a sacred vow. Our specialized Nikkah Nama framing service ensures this precious heirloom is protected from aging, moisture, and sunlight. We use 100% acid-free mats to prevent discoloration, and offer museum-grade conservation glass that blocks 99% of harmful UV rays. Each frame is custom-built by hand to perfectly match the size and aesthetic of your contract, completed with elegant gold accents and double matting for a truly royal look.",
    priceInfo: "Framing starts from Rs. 4,000 depending on dimensions and wood selection.",
    imageUrl: "/images/nikkahnama_images/sample1.jpeg",
    featuredImage: "/images/nikkahnama_images/sample1.jpeg",
    images: ["/images/nikkahnama_images/sample1.jpeg"],
    bottomCarouselImages: [],
    videoUrl: "",
    videoUrl2: "",
    videos: [],
    orientation: "portrait",
    enableUploadPhoto: true,
    enableChooseFrame: true,
    enableSelectSize: true,
    enableMultipleImages: true,
    enableNotes: false,
    enableNavigationButton: true,
    features: [
      "Custom-fit double mounting with elegant gold borders",
      "99% UV-protection museum glass options",
      "Selection of premium local and imported wood trims",
      "Dust and humidity-controlled rear framing seal",
      "Includes premium hanging hardware and mounting wire"
    ],
    ctaText: "Explore Details",
    ctaLink: "/services/nikkahnama-framing",
  },
  {
    id: "photo-restoration",
    title: "Old Photo Restoration",
    slug: "photo-restoration",
    tagline: "Bring Memories Back to Life",
    shortDesc: "Bring your damaged, faded, or torn family photographs back to life. Our digital restoration specialists repair cracks, restore lost colors, and upscale resolutions for printing.",
    detailedText: "Every photograph is a window to a moment in time, but physical prints degrade, fade, and tear. Our professional restoration service carefully reconstructs your cherished images pixel by pixel. We remove scratches, fix cracks, balance faded colors, and can even colorize monochrome photos to make them feel alive today. Combining state-of-the-art AI upscaling with meticulous digital painting, we ensure that the final result looks completely natural while retaining the vintage soul of the original capture.",
    priceInfo: "Restorations start from Rs. 1,499 per photo depending on level of damage.",
    imageUrl: "/images/photo_restoration.png",
    featuredImage: "/images/photo_restoration.png",
    images: ["/images/photo_restoration.png"],
    bottomCarouselImages: [],
    videoUrl: "",
    videoUrl2: "",
    videos: [],
    orientation: "landscape",
    enableUploadPhoto: true,
    enableChooseFrame: true,
    enableSelectSize: true,
    enableMultipleImages: true,
    enableNotes: false,
    enableNavigationButton: true,
    features: [
      "Scratch, crease, and tear removal",
      "Advanced AI colorization of black & white photos",
      "High-fidelity upscaling and detail sharpening",
      "Digital delivery + premium printing options",
      "Water damage and stain reconstruction"
    ],
    ctaText: "Explore Details",
    ctaLink: "/services/photo-restoration",
  },
  {
    id: "photo-editing",
    title: "Photo Editing Service",
    slug: "photo-editing",
    tagline: "Professional Digital Retouching",
    shortDesc: "Enhance, retouch, and transform your digital photos before printing and framing. Whether you need background removal, beauty retouching, object removal, or professional color grading, our digital artists prepare your images to look their absolute best.",
    detailedText: "Make every photo a masterpiece before it goes on your wall. Our professional digital editing service covers everything from subtle enhancements to major manipulations. Our skilled artists carefully adjust colors, exposure, and composition to give your photos a cinematic quality. We can remove distracting elements in the background, blend multiple photos, perform high-end skin and portrait retouching, and upscale lower resolution files so they print beautifully at larger sizes.",
    priceInfo: "Edits start from Rs. 1,000 per photo depending on level of retouching.",
    imageUrl: "/images/restoration/child_after.png",
    featuredImage: "/images/restoration/child_after.png",
    images: ["/images/restoration/child_after.png"],
    bottomCarouselImages: [],
    videoUrl: "",
    videoUrl2: "",
    videos: [],
    orientation: "landscape",
    enableUploadPhoto: true,
    enableChooseFrame: false,
    enableSelectSize: true,
    enableMultipleImages: true,
    enableNotes: false,
    enableNavigationButton: true,
    features: [
      "Professional beauty retouching and skin correction",
      "Background replacement and unwanted object removal",
      "Cinematic color grading and lighting adjustments",
      "High-resolution sharpening and upscaling",
      "Object manipulation and custom creative edits"
    ],
    ctaText: "Explore Details",
    ctaLink: "/services/photo-editing",
  },
];

const toUrlList = (val) => {
  if (!val) return [];
  const arr = Array.isArray(val) ? val : Object.values(val);
  return arr.filter((u) => typeof u === "string" && u.trim() !== "");
};

const isBeforeAfterSlug = (slugVal) => {
  const clean = String(slugVal || "").trim().replace(/^\//, "").toLowerCase();
  return clean === "photo-restoration" || clean === "photo-editing";
};

const DEFAULT_BEFORE_AFTER_BY_SLUG = {
  "photo-restoration": [
    {
      id: "ba_couple",
      title: "1940s Couple Portrait",
      desc: "Removed deep scratches, yellowing, and creases while sharpening faces.",
      beforeUrl: "/images/restoration/couple_before.png",
      afterUrl: "/images/restoration/couple_after.png",
    },
    {
      id: "ba_family",
      title: "Faded Color Family Photo",
      desc: "Restored natural color tones, contrast, and fixed torn paper edges.",
      beforeUrl: "/images/restoration/family_before.png",
      afterUrl: "/images/restoration/family_after.png",
    },
    {
      id: "ba_soldier",
      title: "Sepia Soldier Portrait",
      desc: "Fixed heavy water stain damage and reconstructed missing corners.",
      beforeUrl: "/images/restoration/soldier_before.png",
      afterUrl: "/images/restoration/soldier_after.png",
    },
    {
      id: "ba_child",
      title: "Blurry Childhood Memory",
      desc: "AI upscaled, de-blurred, and enhanced facial details for printing.",
      beforeUrl: "/images/restoration/child_before.png",
      afterUrl: "/images/restoration/child_after.png",
    },
    {
      id: "ba_landscape",
      title: "Sun-Faded Vintage Landscape",
      desc: "Rebalanced color channels to remove yellow-blue shifts.",
      beforeUrl: "/images/restoration/landscape_before.png",
      afterUrl: "/images/restoration/landscape_after.png",
    },
  ],
  "photo-editing": [
    {
      id: "ba_edit_child",
      title: "Portrait Beauty Retouching",
      desc: "Smoothened skin textures, enhanced lighting, and removed background distractions.",
      beforeUrl: "/images/restoration/child_before.png",
      afterUrl: "/images/restoration/child_after.png",
    },
    {
      id: "ba_edit_landscape",
      title: "Landscape Color Grading",
      desc: "Corrected exposure, enhanced colors, and brought out hidden cloud details.",
      beforeUrl: "/images/restoration/landscape_before.png",
      afterUrl: "/images/restoration/landscape_after.png",
    },
    {
      id: "ba_edit_soldier",
      title: "Vintage Portrait Enhancement",
      desc: "Fixed contrast issues, sharpened facial details, and enhanced overall clarity.",
      beforeUrl: "/images/restoration/soldier_before.png",
      afterUrl: "/images/restoration/soldier_after.png",
    },
  ],
};

const normalizeBeforeAfterPairs = (val) => {
  if (!val) return [];
  const arr = Array.isArray(val) ? val : Object.values(val);
  return arr
    .filter((p) => p && typeof p === "object")
    .map((p, i) => ({
      id: p.id || `ba_${i}`,
      title: String(p.title || ""),
      desc: String(p.desc || ""),
      beforeUrl: String(p.beforeUrl || p.before || "").trim(),
      afterUrl: String(p.afterUrl || p.after || "").trim(),
    }));
};

export default function AdminServicesPage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editIndex, setEditIndex] = useState(null);
  const [serviceForm, setServiceForm] = useState({
    title: "",
    slug: "",
    tagline: "",
    shortDesc: "",
    detailedText: "",
    priceInfo: "",
    imageUrl: "",
    featuredImage: "",
    images: [],
    bottomCarouselImages: [],
    beforeAfterPairs: [],
    beforeAfterCustomized: false,
    videoUrl: "",
    videoUrl2: "",
    videos: ["", ""],
    orientation: "portrait", // portrait | landscape
    enableUploadPhoto: true,
    enableChooseFrame: true,
    chooseFrameRequired: true,
    enableSelectSize: true,
    sizeOptions: [],
    enableMultipleImages: true,
    enableNotes: false,
    enableNavigationButton: true,
    features: [],
    ctaText: "Explore Details",
    ctaLink: "/contact",
  });

  const [featureInput, setFeatureInput] = useState("");

  // Cloudinary credentials
  const cloudinaryCloud = "hpikhwjw";
  const cloudinaryPreset = "ml_default";
  const [uploadingVideoSlot, setUploadingVideoSlot] = useState(null); // null | 0 | 1
  const [uploadingImages, setUploadingImages] = useState(false);
  const [uploadingBottomImages, setUploadingBottomImages] = useState(false);
  const [uploadingBeforeAfterKey, setUploadingBeforeAfterKey] = useState(null); // e.g. "0-before" | "0-after"

  // Upload a single video into slot 0 (Video 1) or slot 1 (Video 2 - Optional)
  const handleSlotVideoFileChange = async (slotIdx, e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingVideoSlot(slotIdx);

    const dataUpload = new FormData();
    dataUpload.append("file", file);
    dataUpload.append("upload_preset", cloudinaryPreset);

    try {
      const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudinaryCloud}/video/upload`, {
        method: "POST",
        body: dataUpload,
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error?.message || "Video upload failed");
      }
      const result = await res.json();
      setServiceForm((prev) => {
        const nextSlots = [prev.videos?.[0] || "", prev.videos?.[1] || ""];
        nextSlots[slotIdx] = result.secure_url;
        const clean = nextSlots.filter(Boolean);
        return {
          ...prev,
          videos: nextSlots,
          videoUrl: clean[0] || "",
          videoUrl2: clean[1] || "",
        };
      });
      setMessage(`✅ Video ${slotIdx + 1} uploaded successfully!`);
      setTimeout(() => setMessage(""), 4000);
    } catch (err) {
      alert(`Video ${slotIdx + 1} upload failed for "${file.name}": ${err.message}`);
    } finally {
      e.target.value = "";
      setUploadingVideoSlot(null);
    }
  };

  // ----- Frame size dropdown options -----
  const sizeList = () => (Array.isArray(serviceForm.sizeOptions) ? serviceForm.sizeOptions : []);

  const updateSizeOption = (idx, field, value) => {
    setServiceForm((prev) => {
      const next = [...(prev.sizeOptions || [])];
      next[idx] = { ...next[idx], [field]: value };
      return { ...prev, sizeOptions: next };
    });
  };

  const addSizeOption = () => {
    setServiceForm((prev) => ({
      ...prev,
      sizeOptions: [
        ...(prev.sizeOptions || []),
        { id: `size_${Date.now().toString(36)}`, label: "", price: 0, kind: "fixed" },
      ],
    }));
  };

  const removeSizeOption = (idx) => {
    setServiceForm((prev) => ({ ...prev, sizeOptions: (prev.sizeOptions || []).filter((_, i) => i !== idx) }));
  };

  const moveSizeOption = (idx, dir) => {
    setServiceForm((prev) => {
      const next = [...(prev.sizeOptions || [])];
      const t = idx + dir;
      if (t < 0 || t >= next.length) return prev;
      [next[idx], next[t]] = [next[t], next[idx]];
      return { ...prev, sizeOptions: next };
    });
  };

  const resetSizeOptions = () => {
    setServiceForm((prev) => ({ ...prev, sizeOptions: seedSizeOptions(prev.priceInfo) }));
  };

  // ----- Video slot helpers (Video 1 + optional Video 2 for carousel) -----
  const removeVideoSlot = (slotIdx) => {
    setServiceForm((prev) => {
      const nextSlots = [prev.videos?.[0] || "", prev.videos?.[1] || ""];
      nextSlots[slotIdx] = "";
      const clean = nextSlots.filter(Boolean);
      return {
        ...prev,
        videos: nextSlots,
        videoUrl: clean[0] || "",
        videoUrl2: clean[1] || "",
      };
    });
  };

  const swapVideoSlots = () => {
    setServiceForm((prev) => {
      const nextSlots = [prev.videos?.[1] || "", prev.videos?.[0] || ""];
      const clean = nextSlots.filter(Boolean);
      return {
        ...prev,
        videos: nextSlots,
        videoUrl: clean[0] || "",
        videoUrl2: clean[1] || "",
      };
    });
  };

  // Upload MAIN UPPER image files directly to Cloudinary
  const handleImagesUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploadingImages(true);
    for (const file of files) {
      const dataUpload = new FormData();
      dataUpload.append("file", file);
      dataUpload.append("upload_preset", cloudinaryPreset);
      try {
        const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudinaryCloud}/image/upload`, {
          method: "POST",
          body: dataUpload,
        });
        if (res.ok) {
          const result = await res.json();
          setServiceForm((prev) => {
            const curr = prev.images || [];
            return {
              ...prev,
              images: [...curr, result.secure_url],
              featuredImage: prev.featuredImage || result.secure_url,
              imageUrl: prev.featuredImage || result.secure_url,
            };
          });
        }
      } catch (err) {
        console.error("Error uploading image to Cloudinary:", err);
      }
    }
    e.target.value = "";
    setUploadingImages(false);
  };

  // Upload BOTTOM CAROUSEL image files directly to Cloudinary (completely separate from upper images)
  const handleBottomImagesUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploadingBottomImages(true);
    for (const file of files) {
      const dataUpload = new FormData();
      dataUpload.append("file", file);
      dataUpload.append("upload_preset", cloudinaryPreset);
      try {
        const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudinaryCloud}/image/upload`, {
          method: "POST",
          body: dataUpload,
        });
        if (res.ok) {
          const result = await res.json();
          setServiceForm((prev) => ({
            ...prev,
            bottomCarouselImages: [...(prev.bottomCarouselImages || []), result.secure_url],
          }));
        }
      } catch (err) {
        console.error("Error uploading bottom carousel image to Cloudinary:", err);
      }
    }
    e.target.value = "";
    setUploadingBottomImages(false);
  };

  const removeBottomImage = (bIdx) => {
    setServiceForm((prev) => ({
      ...prev,
      bottomCarouselImages: (prev.bottomCarouselImages || []).filter((_, i) => i !== bIdx),
    }));
  };

  const moveBottomImage = (bIdx, dir) => {
    setServiceForm((prev) => {
      const next = [...(prev.bottomCarouselImages || [])];
      const target = bIdx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[bIdx], next[target]] = [next[target], next[bIdx]];
      return { ...prev, bottomCarouselImages: next };
    });
  };

  // ----- Before & After Variation Pairs (Photo Restoration & Photo Editing) -----
  const addBeforeAfterPair = () => {
    setServiceForm((prev) => ({
      ...prev,
      beforeAfterPairs: [
        ...(prev.beforeAfterPairs || []),
        {
          id: `ba_${Date.now().toString(36)}`,
          title: "",
          desc: "",
          beforeUrl: "",
          afterUrl: "",
        },
      ],
    }));
  };

  const updateBeforeAfterField = (idx, field, value) => {
    setServiceForm((prev) => {
      const next = [...(prev.beforeAfterPairs || [])];
      if (!next[idx]) return prev;
      next[idx] = { ...next[idx], [field]: value };
      return { ...prev, beforeAfterPairs: next };
    });
  };

  const removeBeforeAfterPair = (idx) => {
    setServiceForm((prev) => ({
      ...prev,
      beforeAfterPairs: (prev.beforeAfterPairs || []).filter((_, i) => i !== idx),
    }));
  };

  const moveBeforeAfterPair = (idx, dir) => {
    setServiceForm((prev) => {
      const next = [...(prev.beforeAfterPairs || [])];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, beforeAfterPairs: next };
    });
  };

  const handleBeforeAfterImageUpload = async (idx, side, e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const uploadKey = `${idx}-${side}`;
    setUploadingBeforeAfterKey(uploadKey);

    const dataUpload = new FormData();
    dataUpload.append("file", file);
    dataUpload.append("upload_preset", cloudinaryPreset);

    try {
      const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudinaryCloud}/image/upload`, {
        method: "POST",
        body: dataUpload,
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error?.message || "Image upload failed");
      }
      const result = await res.json();
      const field = side === "before" ? "beforeUrl" : "afterUrl";
      updateBeforeAfterField(idx, field, result.secure_url);
    } catch (err) {
      alert(`Failed to upload ${side} image: ${err.message}`);
    } finally {
      e.target.value = "";
      setUploadingBeforeAfterKey(null);
    }
  };

  useEffect(() => {
    const servicesRef = ref(db, "cms_services");
    const unsub = onValue(servicesRef, (snapshot) => {
      const val = snapshot.val();
      let list = [];
      if (val !== null && val !== undefined) {
        list = Array.isArray(val) ? val : Object.values(val);
        setServices(list);
      } else {
        // Only seed default services once if database node is completely empty
        setServices(INITIAL_DEFAULT_SERVICES);
        set(ref(db, "cms_services"), INITIAL_DEFAULT_SERVICES).catch(console.error);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handleSaveAll = async () => {
    setSaving(true);
    setMessage("");
    try {
      await set(ref(db, "cms_services"), services);
      setMessage("✅ All Services saved successfully!");
      setTimeout(() => setMessage(""), 4000);
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to save services.");
    } finally {
      setSaving(false);
    }
  };

  const openAddModal = () => {
    setEditIndex(null);
    setServiceForm({
      title: "",
      slug: "",
      tagline: "",
      shortDesc: "",
      detailedText: "",
      priceInfo: "",
      imageUrl: "/images/bespoke_framing.png",
      featuredImage: "/images/bespoke_framing.png",
      images: ["/images/bespoke_framing.png"],
      bottomCarouselImages: [],
      beforeAfterPairs: [],
      beforeAfterCustomized: false,
      videoUrl: "",
      videoUrl2: "",
      videos: ["", ""],
      orientation: "portrait",
      enableUploadPhoto: true,
      enableChooseFrame: true,
      chooseFrameRequired: true,
      enableSelectSize: true,
      sizeOptions: seedSizeOptions(""),
      enableMultipleImages: true,
      enableNotes: false,
      enableNavigationButton: true,
      features: [],
      ctaText: "Explore Details",
      ctaLink: "/contact",
    });
    setFeatureInput("");
    setIsModalOpen(true);
  };

  const openEditModal = (idx) => {
    setEditIndex(idx);
    const item = services[idx];
    const parsedImages = toUrlList(item.images);
    const initialImages = parsedImages.length > 0
      ? parsedImages
      : (item.imageUrl ? [item.imageUrl] : ["/images/bespoke_framing.png"]);
    const initialFeatured = item.featuredImage || item.imageUrl || initialImages[0] || "/images/bespoke_framing.png";
    const initialBottomImages = toUrlList(item.bottomCarouselImages);

    const cleanSlugForSeed = String(item.slug || item.id || "").trim().replace(/^\//, "").toLowerCase();
    const savedPairs = normalizeBeforeAfterPairs(item.beforeAfterPairs);
    const initialBeforeAfterPairs = item.beforeAfterCustomized
      ? savedPairs
      : (savedPairs.length > 0 ? savedPairs : (DEFAULT_BEFORE_AFTER_BY_SLUG[cleanSlugForSeed] || []));

    // Older services stored a single videoUrl; newer ones keep an ordered videos array (up to 2).
    const parsedVideos = toUrlList(item.videos);
    const combinedVideos = [...parsedVideos];
    if (item.videoUrl && !combinedVideos.includes(item.videoUrl)) combinedVideos.unshift(item.videoUrl);
    if (item.videoUrl2 && !combinedVideos.includes(item.videoUrl2)) combinedVideos.push(item.videoUrl2);
    const videoSlots = [combinedVideos[0] || "", combinedVideos[1] || ""];

    setServiceForm({
      title: item.title || "",
      slug: item.slug || "",
      tagline: item.tagline || "",
      shortDesc: item.shortDesc || "",
      detailedText: item.detailedText || "",
      priceInfo: item.priceInfo || "",
      imageUrl: initialFeatured,
      featuredImage: initialFeatured,
      images: initialImages,
      bottomCarouselImages: initialBottomImages,
      beforeAfterPairs: initialBeforeAfterPairs,
      beforeAfterCustomized: !!item.beforeAfterCustomized,
      videoUrl: videoSlots[0],
      videoUrl2: videoSlots[1],
      videos: videoSlots,
      orientation: item.orientation || "portrait",
      enableUploadPhoto: item.enableUploadPhoto !== undefined ? !!item.enableUploadPhoto : true,
      enableChooseFrame: item.enableChooseFrame !== undefined ? !!item.enableChooseFrame : true,
      chooseFrameRequired:
        item.chooseFrameRequired !== undefined
          ? !!item.chooseFrameRequired
          : (item.enableChooseFrame !== false && cleanSlugForSeed !== "photo-restoration"),
      enableSelectSize: item.enableSelectSize !== undefined ? !!item.enableSelectSize : true,
      // Existing services have no saved options — seed the built-in list so the
      // admin edits what the page is already showing.
      sizeOptions: Array.isArray(item.sizeOptions) && item.sizeOptions.length > 0
        ? item.sizeOptions
        : seedSizeOptions(item.priceInfo),
      enableMultipleImages: item.enableMultipleImages !== undefined ? !!item.enableMultipleImages : true,
      enableNotes: !!item.enableNotes,
      enableNavigationButton: item.enableNavigationButton !== undefined ? !!item.enableNavigationButton : true,
      features: Array.isArray(item.features) ? item.features : [],
      ctaText: item.ctaText || "Explore Details",
      ctaLink: item.ctaLink || `/services/${item.slug || ""}`,
    });
    setFeatureInput("");
    setIsModalOpen(true);
  };

  const handleDelete = async (idx) => {
    const targetService = services[idx];
    if (!targetService) return;
    if (!confirm(`Are you sure you want to delete "${targetService.title || 'this service'}"?`)) return;

    const updated = services.filter((_, i) => i !== idx);
    setServices(updated);

    try {
      await set(ref(db, "cms_services"), updated);
      setMessage(`✅ Service "${targetService.title || 'Selected service'}" deleted successfully!`);
      setTimeout(() => setMessage(""), 4000);
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to delete service.");
    }
  };

  const handleAddFeature = () => {
    if (!featureInput.trim()) return;
    setServiceForm({
      ...serviceForm,
      features: [...serviceForm.features, featureInput.trim()],
    });
    setFeatureInput("");
  };

  const handleRemoveFeature = (fIdx) => {
    const updated = serviceForm.features.filter((_, i) => i !== fIdx);
    setServiceForm({ ...serviceForm, features: updated });
  };

  const handleModalSave = async (e) => {
    e.preventDefault();
    const cleanSlug = serviceForm.slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-") || serviceForm.title.toLowerCase().replace(/[^a-z0-9-]/g, "-");
    const cleanVideos = (serviceForm.videos || []).map((v) => String(v || "").trim()).filter(Boolean).slice(0, 2);
    const cleanBottomImages = (serviceForm.bottomCarouselImages || []).map((u) => String(u || "").trim()).filter(Boolean);

    const isBA = isBeforeAfterSlug(cleanSlug);
    const rawPairs = normalizeBeforeAfterPairs(serviceForm.beforeAfterPairs);
    if (isBA) {
      const halfFilledIdx = rawPairs.findIndex((p) => (p.beforeUrl && !p.afterUrl) || (!p.beforeUrl && p.afterUrl));
      if (halfFilledIdx !== -1) {
        alert(`Before & After Variation #${halfFilledIdx + 1} is missing either its Before or After image. Please upload both images or remove the variation before saving.`);
        return;
      }
    }
    const cleanBeforeAfterPairs = rawPairs
      .filter((p) => p.beforeUrl && p.afterUrl)
      .map((p, i) => ({
        id: p.id || `ba_${i}`,
        title: p.title.trim(),
        desc: p.desc.trim(),
        beforeUrl: p.beforeUrl,
        afterUrl: p.afterUrl,
      }));

    // Drop unlabelled rows and coerce prices, so the service page never has to
    // guess at half-filled options.
    const cleanSizeOptions = (serviceForm.sizeOptions || [])
      .filter((o) => o && String(o.label || "").trim())
      .map((o, i) => ({
        id: o.id || `size_${i}`,
        label: String(o.label).trim(),
        kind: o.kind || "fixed",
        price: o.kind === "custom" ? 0 : (parseInt(String(o.price).replace(/[^0-9]/g, ""), 10) || 0),
      }));
    const updatedItem = {
      ...serviceForm,
      id: cleanSlug,
      slug: cleanSlug,
      imageUrl: serviceForm.featuredImage || serviceForm.imageUrl,
      bottomCarouselImages: cleanBottomImages,
      beforeAfterPairs: cleanBeforeAfterPairs,
      beforeAfterCustomized: isBA ? true : !!serviceForm.beforeAfterCustomized,
      videos: cleanVideos,
      sizeOptions: cleanSizeOptions,
      // Kept in sync so anything still reading the old single field keeps working.
      videoUrl: cleanVideos[0] || "",
      videoUrl2: cleanVideos[1] || "",
    };

    const updatedList = [...services];
    if (editIndex !== null) {
      updatedList[editIndex] = updatedItem;
    } else {
      updatedList.push(updatedItem);
    }

    setServices(updatedList);
    setIsModalOpen(false);

    try {
      await set(ref(db, "cms_services"), updatedList);
      setMessage("✅ Service saved and published to Firebase!");
      setTimeout(() => setMessage(""), 4000);
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to save service.");
    }
  };

  if (loading) {
    return <FrameLoader variant="page" label="Loading services manager" />;
  }

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "10px 0 60px" }}>
      <div className="admin-page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 30 }}>
        <div>
          <h1 style={{ fontFamily: "var(--font-serif)", fontSize: 28, color: "var(--text)" }}>
            Services Content Manager
          </h1>
          <p style={{ color: "var(--text2)", fontSize: 14, marginTop: 4 }}>
            Create and edit service cards, descriptions, prices, feature bullets, and inner service pages.
          </p>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <button
            onClick={openAddModal}
            style={{
              background: "var(--surface2)",
              color: "var(--accent)",
              border: "1px solid var(--accent)",
              borderRadius: 8,
              padding: "10px 20px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            + Add New Service
          </button>

          <button
            onClick={handleSaveAll}
            disabled={saving}
            style={{
              background: "var(--accent)",
              color: "#000",
              border: "none",
              borderRadius: 8,
              padding: "10px 24px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {saving ? "Saving..." : "Save All Services"}
          </button>
        </div>
      </div>

      {message && (
        <div style={{ background: "rgba(201, 168, 76, 0.15)", border: "1px solid var(--accent)", color: "var(--accent)", padding: 14, borderRadius: 8, marginBottom: 24 }}>
          {message}
        </div>
      )}

      {/* Services Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 24 }}>
        {services.map((srv, idx) => (
          <div key={srv.id || idx} style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <div>
              <div style={{ position: "relative", height: 180, background: "#000" }}>
                <img
                  src={srv.imageUrl || "/images/bespoke_framing.png"}
                  alt={srv.title}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
                <div style={{ position: "absolute", top: 10, right: 10, background: "rgba(0,0,0,0.75)", color: "var(--accent)", fontSize: 11, padding: "3px 8px", borderRadius: 4, fontFamily: "monospace" }}>
                  /services/{srv.slug}
                </div>
              </div>

              <div style={{ padding: 20 }}>
                <h3 style={{ fontSize: 18, color: "#fff", fontWeight: 700, marginBottom: 4 }}>{srv.title}</h3>
                <div style={{ fontSize: 12, color: "var(--accent)", fontWeight: 600, marginBottom: 12 }}>{srv.tagline}</div>
                <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.6, marginBottom: 14 }}>{srv.shortDesc}</p>

                {srv.priceInfo && (
                  <div style={{ background: "var(--surface2)", padding: 10, borderRadius: 6, fontSize: 12, color: "#fff", borderLeft: "3px solid var(--accent)", marginBottom: 14 }}>
                    💰 {srv.priceInfo}
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: "flex", gap: 10, padding: 16, borderTop: "1px solid var(--border)", background: "var(--surface2)" }}>
              <button
                onClick={() => openEditModal(idx)}
                style={{ flex: 1, background: "var(--surface)", color: "#fff", border: "1px solid var(--border2)", padding: "8px 0", borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: "pointer" }}
              >
                Edit Service
              </button>
              <button
                onClick={() => handleDelete(idx)}
                style={{ background: "rgba(255, 90, 90, 0.15)", color: "#FF5A5A", border: "1px solid rgba(255, 90, 90, 0.3)", padding: "8px 14px", borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: "pointer" }}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Service Editor Modal */}
      {isModalOpen && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: 30, maxWidth: 680, width: "100%", maxHeight: "90vh", overflowY: "auto" }}>
            <h2 style={{ fontSize: 20, color: "var(--accent)", marginBottom: 20 }}>
              {editIndex !== null ? "Edit Service Card" : "Add New Service Card"}
            </h2>

            <form onSubmit={handleModalSave} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div>
                  <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Service Title</label>
                  <input
                    type="text"
                    required
                    value={serviceForm.title}
                    onChange={(e) => setServiceForm({ ...serviceForm, title: e.target.value })}
                    style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6, fontSize: 13 }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>URL Slug</label>
                  <input
                    type="text"
                    required
                    value={serviceForm.slug}
                    onChange={(e) => setServiceForm({ ...serviceForm, slug: e.target.value })}
                    style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6, fontSize: 13 }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Tagline / Badge</label>
                <input
                  type="text"
                  value={serviceForm.tagline}
                  onChange={(e) => setServiceForm({ ...serviceForm, tagline: e.target.value })}
                  style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6, fontSize: 13 }}
                />
              </div>

              {/* Main Studio Image Orientation & Display Mode */}
              <div style={{ background: "rgba(201, 168, 76, 0.05)", border: "1px solid rgba(201, 168, 76, 0.25)", borderRadius: 8, padding: 14 }}>
                <label style={{ display: "block", fontSize: 12, color: "var(--accent)", fontWeight: 700, marginBottom: 6 }}>
                  Main Studio Image Mode (Orientation)
                </label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "10px 14px",
                      borderRadius: 6,
                      background: serviceForm.orientation === "portrait" ? "rgba(201, 168, 76, 0.2)" : "var(--surface2)",
                      border: `1.5px solid ${serviceForm.orientation === "portrait" ? "var(--accent)" : "var(--border)"}`,
                      cursor: "pointer",
                      fontSize: 13,
                      color: "#fff",
                      fontWeight: serviceForm.orientation === "portrait" ? 700 : 400
                    }}
                  >
                    <input
                      type="radio"
                      name="orientation"
                      value="portrait"
                      checked={serviceForm.orientation === "portrait"}
                      onChange={() => setServiceForm({ ...serviceForm, orientation: "portrait" })}
                    />
                    <div>
                      <div style={{ fontWeight: 600 }}>Portrait (Vertical)</div>
                      <div style={{ fontSize: 10, color: "var(--text2)" }}>Tall ratio (e.g. Nikkahnama, Mirror)</div>
                    </div>
                  </label>

                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "10px 14px",
                      borderRadius: 6,
                      background: serviceForm.orientation === "landscape" ? "rgba(201, 168, 76, 0.2)" : "var(--surface2)",
                      border: `1.5px solid ${serviceForm.orientation === "landscape" ? "var(--accent)" : "var(--border)"}`,
                      cursor: "pointer",
                      fontSize: 13,
                      color: "#fff",
                      fontWeight: serviceForm.orientation === "landscape" ? 700 : 400
                    }}
                  >
                    <input
                      type="radio"
                      name="orientation"
                      value="landscape"
                      checked={serviceForm.orientation === "landscape"}
                      onChange={() => setServiceForm({ ...serviceForm, orientation: "landscape" })}
                    />
                    <div>
                      <div style={{ fontWeight: 600 }}>Landscape (Horizontal)</div>
                      <div style={{ fontSize: 10, color: "var(--text2)" }}>Wide ratio (e.g. Photo Restoration)</div>
                    </div>
                  </label>
                </div>
              </div>

              {/* Service Components Checklist (Check which options are needed) */}
              <div style={{ background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 8, padding: 14 }}>
                <label style={{ display: "block", fontSize: 12, color: "var(--accent)", fontWeight: 700, marginBottom: 4 }}>
                  Interactive Service Page Components (Admin Checklist)
                </label>
                <p style={{ fontSize: 11, color: "var(--text2)", margin: "0 0 12px 0" }}>
                  Select which interactive studio components are required for this service:
                </p>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "#fff", cursor: "pointer", background: "rgba(255,255,255,0.03)", padding: "8px 10px", borderRadius: 6, border: "1px solid rgba(255,255,255,0.06)" }}>
                    <input
                      type="checkbox"
                      checked={serviceForm.enableUploadPhoto}
                      onChange={(e) => setServiceForm({ ...serviceForm, enableUploadPhoto: e.target.checked })}
                    />
                    <span><strong>Upload Photo</strong> Button</span>
                  </label>

                  <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "#fff", cursor: "pointer", background: "rgba(255,255,255,0.03)", padding: "8px 10px", borderRadius: 6, border: "1px solid rgba(255,255,255,0.06)" }}>
                    <input
                      type="checkbox"
                      checked={!!serviceForm.enableChooseFrame && !!serviceForm.chooseFrameRequired}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setServiceForm({ ...serviceForm, enableChooseFrame: true, chooseFrameRequired: true });
                        } else {
                          setServiceForm({ ...serviceForm, enableChooseFrame: false, chooseFrameRequired: false });
                        }
                      }}
                    />
                    <span><strong>Choose Frame Modal</strong> (Required)</span>
                  </label>

                  <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "#fff", cursor: "pointer", background: "rgba(255,255,255,0.03)", padding: "8px 10px", borderRadius: 6, border: "1px solid rgba(255,255,255,0.06)" }}>
                    <input
                      type="checkbox"
                      checked={!!serviceForm.enableChooseFrame && !serviceForm.chooseFrameRequired}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setServiceForm({ ...serviceForm, enableChooseFrame: true, chooseFrameRequired: false });
                        } else {
                          setServiceForm({ ...serviceForm, enableChooseFrame: false, chooseFrameRequired: false });
                        }
                      }}
                    />
                    <span><strong>Choose Frame Modal</strong> (Optional)</span>
                  </label>

                  <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "#fff", cursor: "pointer", background: "rgba(255,255,255,0.03)", padding: "8px 10px", borderRadius: 6, border: "1px solid rgba(255,255,255,0.06)" }}>
                    <input
                      type="checkbox"
                      checked={serviceForm.enableSelectSize}
                      onChange={(e) => setServiceForm({ ...serviceForm, enableSelectSize: e.target.checked })}
                    />
                    <span><strong>Select Frame Size</strong> Dropdown</span>
                  </label>

                  <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "#fff", cursor: "pointer", background: "rgba(255,255,255,0.03)", padding: "8px 10px", borderRadius: 6, border: "1px solid rgba(255,255,255,0.06)" }}>
                    <input
                      type="checkbox"
                      checked={serviceForm.enableMultipleImages}
                      onChange={(e) => setServiceForm({ ...serviceForm, enableMultipleImages: e.target.checked })}
                    />
                    <span><strong>Multiple Photos & Gallery</strong></span>
                  </label>

                  <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "#fff", cursor: "pointer", background: "rgba(255,255,255,0.03)", padding: "8px 10px", borderRadius: 6, border: "1px solid rgba(255,255,255,0.06)" }}>
                    <input
                      type="checkbox"
                      checked={!!serviceForm.enableNotes}
                      onChange={(e) => setServiceForm({ ...serviceForm, enableNotes: e.target.checked })}
                    />
                    <span><strong>Additional Notes</strong> Box</span>
                  </label>

                  <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "#fff", cursor: "pointer", background: "rgba(255,255,255,0.03)", padding: "8px 10px", borderRadius: 6, border: "1px solid rgba(255,255,255,0.06)", gridColumn: "1 / -1" }}>
                    <input
                      type="checkbox"
                      checked={serviceForm.enableNavigationButton}
                      onChange={(e) => setServiceForm({ ...serviceForm, enableNavigationButton: e.target.checked })}
                    />
                    <span><strong>Navigation Button</strong> on /services page card (e.g. <em>Explore Details &rarr;</em>)</span>
                  </label>
                </div>
                <div style={{ marginTop: 8, fontSize: 11, color: "var(--accent)", fontStyle: "italic" }}>
                  * Note: "Add to Cart" button is standard and always included for all services.
                </div>
              </div>

              {/* Options for the frame-size dropdown — only relevant when it is on */}
              {serviceForm.enableSelectSize && (
                <div style={{ background: "rgba(201, 168, 76, 0.05)", border: "1px solid rgba(201, 168, 76, 0.2)", borderRadius: 8, padding: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 4 }}>
                    <div>
                      <label style={{ display: "block", fontSize: 12, color: "var(--accent)", fontWeight: 700 }}>
                        Frame Size Options &amp; Prices
                      </label>
                      <p style={{ fontSize: 11, color: "var(--text2)", margin: "4px 0 0", lineHeight: 1.55, maxWidth: 520 }}>
                        These are the choices in the size dropdown on the service page. The price you enter is the
                        <strong> final price</strong> customers see for that size (a chosen frame is added on top).
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={resetSizeOptions}
                      style={{ background: "rgba(255,255,255,0.06)", border: "1px solid var(--border)", color: "#fff", padding: "6px 12px", borderRadius: 6, fontSize: 11, cursor: "pointer", whiteSpace: "nowrap" }}
                    >
                      ↺ Reset to defaults
                    </button>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
                    {sizeList().length === 0 && (
                      <p style={{ fontSize: 11, color: "var(--text2)", fontStyle: "italic", margin: 0 }}>
                        No options yet — the service page will fall back to the standard sizes until you add some.
                      </p>
                    )}

                    {sizeList().map((opt, idx) => (
                      <div
                        key={opt.id || idx}
                        style={{ display: "grid", gridTemplateColumns: "1fr 130px 150px auto", gap: 8, alignItems: "center", background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 8, padding: 10 }}
                      >
                        <div>
                          <label style={{ display: "block", fontSize: 10, color: "var(--text2)", marginBottom: 3 }}>Label shown to customer</label>
                          <input
                            type="text"
                            placeholder={'e.g. 12" x 18" (Standard)'}
                            value={opt.label || ""}
                            onChange={(e) => updateSizeOption(idx, "label", e.target.value)}
                            style={{ width: "100%", background: "#14100B", border: "1px solid var(--border)", color: "#fff", padding: 7, borderRadius: 5, fontSize: 12, boxSizing: "border-box" }}
                          />
                        </div>

                        <div>
                          <label style={{ display: "block", fontSize: 10, color: "var(--text2)", marginBottom: 3 }}>Price (Rs.)</label>
                          <input
                            type="number"
                            min="0"
                            disabled={opt.kind === "custom"}
                            placeholder={opt.kind === "custom" ? "Quote" : "4000"}
                            value={opt.kind === "custom" ? "" : (opt.price ?? "")}
                            onChange={(e) => updateSizeOption(idx, "price", e.target.value === "" ? "" : Number(e.target.value))}
                            style={{ width: "100%", background: "#14100B", border: "1px solid var(--border)", color: "#fff", padding: 7, borderRadius: 5, fontSize: 12, boxSizing: "border-box", opacity: opt.kind === "custom" ? 0.45 : 1 }}
                          />
                        </div>

                        <div>
                          <label style={{ display: "block", fontSize: 10, color: "var(--text2)", marginBottom: 3 }}>Type</label>
                          <select
                            value={opt.kind || "fixed"}
                            onChange={(e) => updateSizeOption(idx, "kind", e.target.value)}
                            style={{ width: "100%", background: "#14100B", border: "1px solid var(--border)", color: "#fff", padding: 7, borderRadius: 5, fontSize: 12, boxSizing: "border-box" }}
                          >
                            <option value="fixed">Fixed size</option>
                            <option value="digital">Digital delivery</option>
                            <option value="custom">Custom dimensions</option>
                          </select>
                        </div>

                        <div style={{ display: "flex", gap: 4, paddingTop: 14 }}>
                          <button type="button" onClick={() => moveSizeOption(idx, -1)} disabled={idx === 0} title="Move up"
                            style={{ background: "none", border: "1px solid var(--border)", color: "#fff", padding: "4px 8px", borderRadius: 4, fontSize: 10, cursor: idx === 0 ? "not-allowed" : "pointer", opacity: idx === 0 ? 0.4 : 1 }}>▲</button>
                          <button type="button" onClick={() => moveSizeOption(idx, 1)} disabled={idx === sizeList().length - 1} title="Move down"
                            style={{ background: "none", border: "1px solid var(--border)", color: "#fff", padding: "4px 8px", borderRadius: 4, fontSize: 10, cursor: idx === sizeList().length - 1 ? "not-allowed" : "pointer", opacity: idx === sizeList().length - 1 ? 0.4 : 1 }}>▼</button>
                          <button type="button" onClick={() => removeSizeOption(idx)} title="Remove"
                            style={{ background: "rgba(255,62,108,0.15)", border: "1px solid rgba(255,62,108,0.4)", color: "#ff6b8b", padding: "4px 9px", borderRadius: 4, fontSize: 10, cursor: "pointer" }}>✕</button>
                        </div>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={addSizeOption}
                      style={{ background: "rgba(201,168,76,0.16)", border: "1px dashed var(--accent)", color: "var(--accent)", padding: "10px 14px", borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: "pointer", alignSelf: "flex-start" }}
                    >
                      + Add Size Option
                    </button>
                  </div>
                </div>
              )}

              {/* Before & After Variations (Only for Old Photo Restoration & Photo Editing) */}
              {isBeforeAfterSlug(serviceForm.slug) && (
                <div style={{ marginTop: 6, background: "rgba(201, 168, 76, 0.06)", border: "1.5px solid rgba(201, 168, 76, 0.35)", borderRadius: 10, padding: 16 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
                    <label style={{ fontSize: 13, color: "var(--accent)", fontWeight: 700 }}>
                      Before &amp; After Variations (2 Real Images per Slider)
                    </label>
                    <span style={{ fontSize: 10, background: "rgba(201,168,76,0.22)", color: "#dfc38a", padding: "2px 8px", borderRadius: 4, fontWeight: 700 }}>
                      {(serviceForm.beforeAfterPairs || []).filter((p) => p.beforeUrl && p.afterUrl).length} active variation{(serviceForm.beforeAfterPairs || []).filter((p) => p.beforeUrl && p.afterUrl).length === 1 ? "" : "s"}
                    </span>
                  </div>

                  <p style={{ fontSize: 11, color: "var(--text2)", margin: "0 0 12px 0", lineHeight: 1.55 }}>
                    Upload <strong>2 actual images</strong> for each variation: the original <strong>Before</strong> photo and the restored/edited <strong>After</strong> photo.
                    Customers drag the slider between these two real images in the top frame preview, the Before &amp; After showcase grid, and the /services card (uses Variation #1).
                  </p>

                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    {(serviceForm.beforeAfterPairs || []).length === 0 && (
                      <div style={{ fontSize: 11, color: "var(--text2)", fontStyle: "italic", padding: "8px 0" }}>
                        No Before &amp; After variations added yet. Click &ldquo;+ Add Before &amp; After Variation&rdquo; below to upload a pair.
                      </div>
                    )}

                    {(serviceForm.beforeAfterPairs || []).map((pair, pIdx) => {
                      const uploadingBefore = uploadingBeforeAfterKey === `${pIdx}-before`;
                      const uploadingAfter = uploadingBeforeAfterKey === `${pIdx}-after`;
                      const isComplete = !!(pair.beforeUrl && pair.afterUrl);
                      return (
                        <div
                          key={pair.id || pIdx}
                          style={{
                            background: "var(--surface2)",
                            border: `1px solid ${isComplete ? "rgba(201,168,76,0.45)" : "rgba(255,165,0,0.4)"}`,
                            borderRadius: 8,
                            padding: 12,
                            display: "flex",
                            flexDirection: "column",
                            gap: 10,
                          }}
                        >
                          {/* Header row */}
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                              <span style={{ background: "var(--accent)", color: "#000", fontSize: 10, fontWeight: 800, padding: "2px 7px", borderRadius: 4 }}>
                                Variation #{pIdx + 1}
                              </span>
                              <span style={{ fontSize: 10, color: isComplete ? "#7ee29b" : "#f5b95f", fontWeight: 600 }}>
                                {isComplete ? "✓ Ready (2 images)" : "Upload both Before & After images"}
                              </span>
                            </div>
                            <div style={{ display: "flex", gap: 4 }}>
                              <button
                                type="button"
                                onClick={() => moveBeforeAfterPair(pIdx, -1)}
                                disabled={pIdx === 0}
                                title="Move up"
                                style={{ background: "var(--surface3, #2A2620)", border: "1px solid var(--border)", color: "#fff", padding: "3px 8px", borderRadius: 4, fontSize: 10, cursor: pIdx === 0 ? "not-allowed" : "pointer", opacity: pIdx === 0 ? 0.35 : 1 }}
                              >
                                ▲
                              </button>
                              <button
                                type="button"
                                onClick={() => moveBeforeAfterPair(pIdx, 1)}
                                disabled={pIdx === (serviceForm.beforeAfterPairs || []).length - 1}
                                title="Move down"
                                style={{ background: "var(--surface3, #2A2620)", border: "1px solid var(--border)", color: "#fff", padding: "3px 8px", borderRadius: 4, fontSize: 10, cursor: pIdx === (serviceForm.beforeAfterPairs || []).length - 1 ? "not-allowed" : "pointer", opacity: pIdx === (serviceForm.beforeAfterPairs || []).length - 1 ? 0.35 : 1 }}
                              >
                                ▼
                              </button>
                              <button
                                type="button"
                                onClick={() => removeBeforeAfterPair(pIdx)}
                                title="Remove variation"
                                style={{ background: "rgba(255,62,108,0.18)", border: "1px solid rgba(255,62,108,0.4)", color: "#ff6b8b", padding: "3px 9px", borderRadius: 4, fontSize: 10, fontWeight: 700, cursor: "pointer" }}
                              >
                                ✕ Remove
                              </button>
                            </div>
                          </div>

                          {/* Before & After Side-by-Side Uploaders */}
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                            {/* BEFORE IMAGE */}
                            <div style={{ background: "#14100B", border: "1px solid var(--border)", borderRadius: 6, padding: 10, display: "flex", flexDirection: "column", gap: 8 }}>
                              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <span style={{ fontSize: 11, fontWeight: 700, color: "#F4EFE6" }}>Before Image (Original)</span>
                                {pair.beforeUrl && (
                                  <button
                                    type="button"
                                    onClick={() => updateBeforeAfterField(pIdx, "beforeUrl", "")}
                                    style={{ background: "none", border: "none", color: "#ff6b8b", fontSize: 10, cursor: "pointer", padding: 0 }}
                                  >
                                    Clear
                                  </button>
                                )}
                              </div>
                              <input
                                type="file"
                                accept="image/*"
                                disabled={uploadingBeforeAfterKey !== null}
                                onChange={(e) => handleBeforeAfterImageUpload(pIdx, "before", e)}
                                style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 6, borderRadius: 5, fontSize: 11, width: "100%", boxSizing: "border-box" }}
                              />
                              {uploadingBefore && (
                                <span style={{ fontSize: 11, color: "var(--accent)", fontWeight: 600 }}>Uploading Before image...</span>
                              )}
                              {pair.beforeUrl ? (
                                <div style={{ height: 110, borderRadius: 6, overflow: "hidden", border: "1px solid rgba(255,255,255,0.15)", background: "#000" }}>
                                  <img src={pair.beforeUrl} alt={`Before ${pIdx + 1}`} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                                </div>
                              ) : (
                                <div style={{ height: 110, borderRadius: 6, border: "1px dashed rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: "var(--text2)" }}>
                                  No Before image
                                </div>
                              )}
                            </div>

                            {/* AFTER IMAGE */}
                            <div style={{ background: "#14100B", border: "1px solid var(--border)", borderRadius: 6, padding: 10, display: "flex", flexDirection: "column", gap: 8 }}>
                              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <span style={{ fontSize: 11, fontWeight: 700, color: "var(--accent)" }}>After Image (Restored / Edited)</span>
                                {pair.afterUrl && (
                                  <button
                                    type="button"
                                    onClick={() => updateBeforeAfterField(pIdx, "afterUrl", "")}
                                    style={{ background: "none", border: "none", color: "#ff6b8b", fontSize: 10, cursor: "pointer", padding: 0 }}
                                  >
                                    Clear
                                  </button>
                                )}
                              </div>
                              <input
                                type="file"
                                accept="image/*"
                                disabled={uploadingBeforeAfterKey !== null}
                                onChange={(e) => handleBeforeAfterImageUpload(pIdx, "after", e)}
                                style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 6, borderRadius: 5, fontSize: 11, width: "100%", boxSizing: "border-box" }}
                              />
                              {uploadingAfter && (
                                <span style={{ fontSize: 11, color: "var(--accent)", fontWeight: 600 }}>Uploading After image...</span>
                              )}
                              {pair.afterUrl ? (
                                <div style={{ height: 110, borderRadius: 6, overflow: "hidden", border: "1px solid rgba(201,168,76,0.45)", background: "#000" }}>
                                  <img src={pair.afterUrl} alt={`After ${pIdx + 1}`} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                                </div>
                              ) : (
                                <div style={{ height: 110, borderRadius: 6, border: "1px dashed rgba(201,168,76,0.3)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: "var(--text2)" }}>
                                  No After image
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Title & Short Description */}
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: 8 }}>
                            <div>
                              <label style={{ display: "block", fontSize: 10, color: "var(--text2)", marginBottom: 3 }}>Title (Optional)</label>
                              <input
                                type="text"
                                placeholder="e.g. 1940s Couple Portrait"
                                value={pair.title || ""}
                                onChange={(e) => updateBeforeAfterField(pIdx, "title", e.target.value)}
                                style={{ width: "100%", background: "#14100B", border: "1px solid var(--border)", color: "#fff", padding: 7, borderRadius: 5, fontSize: 12, boxSizing: "border-box" }}
                              />
                            </div>
                            <div>
                              <label style={{ display: "block", fontSize: 10, color: "var(--text2)", marginBottom: 3 }}>Short Description (Optional)</label>
                              <input
                                type="text"
                                placeholder="e.g. Scratches removed and colors restored"
                                value={pair.desc || ""}
                                onChange={(e) => updateBeforeAfterField(pIdx, "desc", e.target.value)}
                                style={{ width: "100%", background: "#14100B", border: "1px solid var(--border)", color: "#fff", padding: 7, borderRadius: 5, fontSize: 12, boxSizing: "border-box" }}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    <button
                      type="button"
                      onClick={addBeforeAfterPair}
                      style={{ background: "rgba(201,168,76,0.16)", border: "1px dashed var(--accent)", color: "var(--accent)", padding: "10px 14px", borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: "pointer", alignSelf: "flex-start" }}
                    >
                      + Add Before &amp; After Variation
                    </button>
                  </div>
                </div>
              )}

              {/* Main Upper Studio Images & Featured Cover */}
              <div>
                <label style={{ display: "block", fontSize: 12, color: "var(--accent)", fontWeight: 700, marginBottom: 6 }}>
                  Main Upper Images & Featured Cover
                </label>

                <div style={{ background: "var(--surface2)", border: "1px dashed var(--border)", borderRadius: 8, padding: 14, marginBottom: 12 }}>
                  <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 10 }}>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      disabled={uploadingImages}
                      onChange={handleImagesUpload}
                      style={{ background: "var(--surface3, #2A2620)", border: "1px solid var(--border)", color: "#fff", padding: 8, borderRadius: 6, fontSize: 12, flex: 1 }}
                    />
                    {uploadingImages && (
                      <span style={{ fontSize: 12, color: "var(--accent)", fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}>
                        Uploading to Cloud...
                      </span>
                    )}
                  </div>
                  <span style={{ fontSize: 11, color: "var(--text2)" }}>
                    Shown in the <strong>top studio frame section</strong> and as the service card cover. Click any photo to set it as the <strong>Featured Cover Image</strong>.
                  </span>
                </div>

                {/* Uploaded Upper Gallery Grid */}
                {Array.isArray(serviceForm.images) && serviceForm.images.length > 0 && (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(90px, 1fr))", gap: 10, marginTop: 10 }}>
                    {serviceForm.images.map((imgUrl, iIdx) => {
                      const isFeatured = (serviceForm.featuredImage === imgUrl) || (!serviceForm.featuredImage && iIdx === 0);
                      return (
                        <div
                          key={iIdx}
                          onClick={() => setServiceForm({ ...serviceForm, featuredImage: imgUrl, imageUrl: imgUrl })}
                          style={{
                            position: "relative",
                            borderRadius: 8,
                            overflow: "hidden",
                            border: `2px solid ${isFeatured ? "var(--accent)" : "rgba(255,255,255,0.12)"}`,
                            height: 80,
                            cursor: "pointer",
                            boxShadow: isFeatured ? "0 0 10px rgba(201,168,76,0.4)" : "none",
                            background: "#000",
                          }}
                        >
                          <img src={imgUrl} alt={`Upper Photo ${iIdx + 1}`} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          {isFeatured && (
                            <span style={{ position: "absolute", top: 2, left: 2, background: "var(--accent)", color: "#000", fontSize: 8, fontWeight: 800, padding: "2px 4px", borderRadius: 4 }}>
                              FEATURED
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              const newImages = serviceForm.images.filter((_, idx) => idx !== iIdx);
                              const newFeatured = isFeatured ? (newImages[0] || "/images/bespoke_framing.png") : serviceForm.featuredImage;
                              setServiceForm({
                                ...serviceForm,
                                images: newImages,
                                featuredImage: newFeatured,
                                imageUrl: newFeatured,
                              });
                            }}
                            style={{
                              position: "absolute",
                              top: 2,
                              right: 2,
                              background: "rgba(255,62,108,0.85)",
                              color: "#fff",
                              border: "none",
                              width: 18,
                              height: 18,
                              borderRadius: "50%",
                              fontSize: 10,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              cursor: "pointer",
                            }}
                          >
                            ×
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Bottom Carousel Images (Separate Upload from Main Upper Images) */}
              <div style={{ marginTop: 6, background: "rgba(201, 168, 76, 0.05)", border: "1px solid rgba(201, 168, 76, 0.2)", borderRadius: 8, padding: 14 }}>
                <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 12, color: "var(--accent)", fontWeight: 700, marginBottom: 4 }}>
                  <span>Bottom Carousel Images (Separate Gallery Upload)</span>
                  <span style={{ fontSize: 10, background: "rgba(201,168,76,0.2)", color: "#dfc38a", padding: "2px 6px", borderRadius: 4, fontWeight: 600 }}>
                    {(serviceForm.bottomCarouselImages || []).length} slide{(serviceForm.bottomCarouselImages || []).length === 1 ? "" : "s"}
                  </span>
                </label>

                <p style={{ fontSize: 11, color: "var(--text2)", margin: "0 0 10px 0", lineHeight: 1.5 }}>
                  Upload dedicated images for the <strong>bottom full-width showcase carousel</strong> on the service inner page.
                  These are completely separate from the main upper images above. Leave empty to hide the bottom carousel.
                </p>

                <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 8 }}>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={uploadingBottomImages}
                    onChange={handleBottomImagesUpload}
                    style={{ background: "var(--surface3, #2A2620)", border: "1px solid var(--border)", color: "#fff", padding: 8, borderRadius: 6, fontSize: 12, flex: 1 }}
                  />
                  {uploadingBottomImages && (
                    <span style={{ fontSize: 12, color: "var(--accent)", fontWeight: 600 }}>
                      Uploading...
                    </span>
                  )}
                </div>

                {Array.isArray(serviceForm.bottomCarouselImages) && serviceForm.bottomCarouselImages.length > 0 ? (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))", gap: 10, marginTop: 10 }}>
                    {serviceForm.bottomCarouselImages.map((imgUrl, bIdx) => (
                      <div
                        key={`${imgUrl}-${bIdx}`}
                        style={{
                          position: "relative",
                          borderRadius: 8,
                          overflow: "hidden",
                          border: "1.5px solid rgba(201,168,76,0.4)",
                          background: "#000",
                          display: "flex",
                          flexDirection: "column",
                        }}
                      >
                        <div style={{ position: "relative", height: 78 }}>
                          <img src={imgUrl} alt={`Bottom Slide ${bIdx + 1}`} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                          <span style={{ position: "absolute", top: 3, left: 3, background: "var(--accent)", color: "#000", fontSize: 9, fontWeight: 800, padding: "1px 5px", borderRadius: 4 }}>
                            #{bIdx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeBottomImage(bIdx)}
                            title="Remove slide"
                            style={{
                              position: "absolute",
                              top: 3,
                              right: 3,
                              background: "rgba(255,62,108,0.88)",
                              color: "#fff",
                              border: "none",
                              width: 18,
                              height: 18,
                              borderRadius: "50%",
                              fontSize: 10,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              cursor: "pointer",
                            }}
                          >
                            ×
                          </button>
                        </div>
                        <div style={{ display: "flex", gap: 4, padding: 4, background: "var(--surface2)", justifyContent: "center" }}>
                          <button
                            type="button"
                            onClick={() => moveBottomImage(bIdx, -1)}
                            disabled={bIdx === 0}
                            title="Move left"
                            style={{ flex: 1, background: "var(--surface3, #2A2620)", border: "1px solid var(--border)", color: "#fff", padding: "2px 0", borderRadius: 4, fontSize: 10, cursor: bIdx === 0 ? "not-allowed" : "pointer", opacity: bIdx === 0 ? 0.35 : 1 }}
                          >
                            ←
                          </button>
                          <button
                            type="button"
                            onClick={() => moveBottomImage(bIdx, 1)}
                            disabled={bIdx === serviceForm.bottomCarouselImages.length - 1}
                            title="Move right"
                            style={{ flex: 1, background: "var(--surface3, #2A2620)", border: "1px solid var(--border)", color: "#fff", padding: "2px 0", borderRadius: 4, fontSize: 10, cursor: bIdx === serviceForm.bottomCarouselImages.length - 1 ? "not-allowed" : "pointer", opacity: bIdx === serviceForm.bottomCarouselImages.length - 1 ? 0.35 : 1 }}
                          >
                            →
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ marginTop: 8, fontSize: 11, color: "var(--text2)", fontStyle: "italic" }}>
                    No bottom carousel images uploaded yet — the bottom showcase carousel will be hidden on the service page.
                  </div>
                )}
              </div>

              {/* Service Showcase Videos (2 Slots: Video 1 + Optional Video 2 for Carousel) */}
              <div style={{ marginTop: 6, background: "rgba(201, 168, 76, 0.05)", border: "1px solid rgba(201, 168, 76, 0.2)", borderRadius: 8, padding: 14 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
                  <label style={{ fontSize: 12, color: "var(--accent)", fontWeight: 700 }}>
                    Service Showcase Videos (Up to 2 Videos — Carousel)
                  </label>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    {serviceForm.videos?.[0] && serviceForm.videos?.[1] && (
                      <button
                        type="button"
                        onClick={swapVideoSlots}
                        style={{ background: "rgba(201,168,76,0.18)", border: "1px solid var(--accent)", color: "var(--accent)", padding: "3px 8px", borderRadius: 4, fontSize: 10, fontWeight: 700, cursor: "pointer" }}
                      >
                        ⇄ Swap Order
                      </button>
                    )}
                    <span style={{ fontSize: 10, background: "rgba(201,168,76,0.2)", color: "#dfc38a", padding: "2px 6px", borderRadius: 4, fontWeight: 600 }}>
                      MP4 / WebM • 16:9 or 9:16
                    </span>
                  </div>
                </div>

                <p style={{ fontSize: 11, color: "var(--text2)", margin: "0 0 12px 0", lineHeight: 1.5 }}>
                  Upload <strong>Video 1</strong> to show a full-width video on the service page.
                  Optionally upload <strong>Video 2</strong> to display both videos in an interactive carousel.
                </p>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  {[
                    { idx: 0, title: "Video 1 (Primary)", badge: "Slide #1" },
                    { idx: 1, title: "Video 2 (Optional)", badge: "Slide #2" },
                  ].map(({ idx, title, badge }) => {
                    const vUrl = serviceForm.videos?.[idx] || "";
                    const isUploadingThis = uploadingVideoSlot === idx;
                    return (
                      <div
                        key={idx}
                        style={{
                          background: "var(--surface2)",
                          border: `1px solid ${vUrl ? "rgba(201,168,76,0.45)" : "var(--border)"}`,
                          borderRadius: 8,
                          padding: 12,
                          display: "flex",
                          flexDirection: "column",
                          gap: 8,
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <span style={{ fontSize: 12, fontWeight: 700, color: "#fff" }}>{title}</span>
                          <span style={{ fontSize: 10, color: vUrl ? "var(--accent)" : "var(--text2)", fontWeight: 600 }}>
                            {vUrl ? badge : idx === 1 ? "Optional" : "Empty"}
                          </span>
                        </div>

                        <input
                          type="file"
                          accept="video/mp4,video/webm,video/ogg"
                          disabled={uploadingVideoSlot !== null}
                          onChange={(e) => handleSlotVideoFileChange(idx, e)}
                          style={{ background: "var(--surface3, #2A2620)", border: "1px solid var(--border)", color: "#fff", padding: 6, borderRadius: 6, fontSize: 11, width: "100%", boxSizing: "border-box" }}
                        />

                        {isUploadingThis && (
                          <span style={{ fontSize: 11, color: "var(--accent)", fontWeight: 600 }}>
                            Uploading Video {idx + 1}...
                          </span>
                        )}

                        {vUrl ? (
                          <>
                            <div style={{ position: "relative", borderRadius: 6, overflow: "hidden", background: "#000", border: "1px solid rgba(201,168,76,0.35)" }}>
                              <video src={vUrl} controls preload="metadata" style={{ width: "100%", maxHeight: 110, display: "block" }} />
                            </div>
                            <button
                              type="button"
                              onClick={() => removeVideoSlot(idx)}
                              style={{ background: "rgba(255,62,108,0.18)", border: "1px solid rgba(255,62,108,0.4)", color: "#ff6b8b", padding: "5px 10px", borderRadius: 5, fontSize: 11, fontWeight: 600, cursor: "pointer", alignSelf: "flex-start" }}
                            >
                              Remove Video {idx + 1}
                            </button>
                          </>
                        ) : (
                          <div style={{ fontSize: 11, color: "var(--text2)", fontStyle: "italic" }}>
                            {idx === 0 ? "No primary video uploaded." : "No 2nd video (optional)."}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {(() => {
                  const count = (serviceForm.videos || []).filter(Boolean).length;
                  return (
                    <div style={{ marginTop: 10, fontSize: 11, color: count > 0 ? "var(--accent)" : "var(--text2)", fontStyle: count > 0 ? "normal" : "italic" }}>
                      {count === 0 && "No videos added yet — the video section is hidden on the service page."}
                      {count === 1 && "1 video added — plays full-width on the service page. Upload Video 2 (optional) to enable the video carousel."}
                      {count === 2 && "2 videos added — displayed in an interactive carousel on the service page."}
                    </div>
                  );
                })()}
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Short Description (Card Summary)</label>
                <textarea
                  rows={3}
                  value={serviceForm.shortDesc}
                  onChange={(e) => setServiceForm({ ...serviceForm, shortDesc: e.target.value })}
                  style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6, fontSize: 13 }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Detailed Text (Inner Page Narrative)</label>
                <textarea
                  rows={4}
                  value={serviceForm.detailedText}
                  onChange={(e) => setServiceForm({ ...serviceForm, detailedText: e.target.value })}
                  style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6, fontSize: 13 }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Price Info Badge</label>
                <input
                  type="text"
                  value={serviceForm.priceInfo}
                  onChange={(e) => setServiceForm({ ...serviceForm, priceInfo: e.target.value })}
                  placeholder="e.g. Starting from Rs. 4,000 depending on wood selection"
                  style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6, fontSize: 13 }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Feature Bullets</label>
                <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                  <input
                    type="text"
                    value={featureInput}
                    onChange={(e) => setFeatureInput(e.target.value)}
                    placeholder="Add bullet point..."
                    style={{ flex: 1, background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 8, borderRadius: 6, fontSize: 12 }}
                  />
                  <button type="button" onClick={handleAddFeature} style={{ background: "var(--accent)", color: "#000", border: "none", padding: "0 16px", borderRadius: 6, fontWeight: 700, cursor: "pointer" }}>+ Add</button>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {serviceForm.features.map((f, fIdx) => (
                    <div key={fIdx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "var(--surface2)", padding: "6px 12px", borderRadius: 6, fontSize: 12 }}>
                      <span>• {f}</span>
                      <button type="button" onClick={() => handleRemoveFeature(fIdx)} style={{ background: "none", border: "none", color: "#FF5A5A", cursor: "pointer", fontSize: 14 }}>&times;</button>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: "flex", gap: 12, marginTop: 10, justifyContent: "flex-end" }}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={{ background: "var(--surface2)", color: "#fff", border: "1px solid var(--border)", padding: "10px 20px", borderRadius: 8, cursor: "pointer" }}>
                  Cancel
                </button>
                <button type="submit" style={{ background: "var(--accent)", color: "#000", border: "none", padding: "10px 24px", borderRadius: 8, fontWeight: 700, cursor: "pointer" }}>
                  Save Service
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
