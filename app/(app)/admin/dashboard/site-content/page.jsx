"use client";

import { useState, useEffect } from "react";
import { ref, onValue, set } from "firebase/database";
import { db } from "../../../../../lib/firebase";
import FrameLoader from "../../../components/FrameLoader";
import {
  DEFAULT_REVIEWS,
  DEFAULT_GOOGLE_REVIEWS_DATA,
  normalizeReviewsList,
} from "../../../components/ReviewsSection";
import SectionButtonsEditor from "./SectionButtonsEditor";
import SocialFeedEditor from "./SocialFeedEditor";
import FramePhotoPicker from "./FramePhotoPicker";
import NavMenuEditor from "./NavMenuEditor";
import RichTextEditor from "./RichTextEditor";
import {
  DEFAULT_HEADER_LINKS,
  BUILTIN_PAGE_OPTIONS,
  normalizeNavTree,
} from "@/lib/navigationDefaults";
import { getCategoryRouteSlug } from "@/lib/catalogCategories";
import BrandLogoEditor from "./BrandLogoEditor";
import { resolveGoogleMapsEmbed } from "@/lib/googleMapsEmbed";

const DEFAULT_PRIVACY_TEMPLATE = `<p>At <strong>Yaadein</strong>, we value your privacy and are committed to protecting the personal information you share with us. This Privacy Policy explains how we collect, store, and process your details when you browse our website or place a custom framing order.</p>
<h2>1. Information We Collect</h2>
<p>We collect details you provide to us directly through forms and checkout flows on our studio platform:</p>
<ul>
  <li><strong>Contact &amp; Delivery Information:</strong> Full name, email address, phone number, and street address provided during checkout or contact form submission.</li>
  <li><strong>Uploaded Photographs &amp; Artwork:</strong> Custom digital photographs uploaded to our frame customizer or restoration services. These files are used strictly to print, restore, or frame your order.</li>
  <li><strong>Order &amp; Payment References:</strong> Payment method selections and uploaded transfer receipts used solely to verify your order.</li>
</ul>
<h2>2. How We Use Your Information</h2>
<ul>
  <li>To handcraft, print, assemble, and deliver your custom picture frames and artwork.</li>
  <li>To coordinate insured delivery with our courier partners across Pakistan.</li>
  <li>To share real-time order updates via WhatsApp, phone, or email.</li>
  <li>To respond to customer queries, custom size quotes, and support requests.</li>
</ul>
<h2>3. Data Security &amp; Photo Confidentiality</h2>
<p>Your order details are stored securely using Firebase cloud infrastructure, and uploaded photographs are hosted privately via Cloudinary strictly for printing and restoration work. We never sell, rent, or share your personal data or family photographs with third-party marketers.</p>
<h2>4. Contact Us About Privacy</h2>
<p>If you would like us to remove your uploaded photographs or update your personal details after order completion, please email us at <strong>support@yaadein.com</strong>.</p>`;

const DEFAULT_REFUND_TEMPLATE = `<p>At <strong>Yaadein</strong>, every photo frame, Nikkah Nama mount, and restored print is custom-crafted by hand to your exact dimensions and preferences. Please review our refund, return, and replacement policy below.</p>
<h2>1. Custom &amp; Made-to-Order Items</h2>
<p>Because each frame and print is built specifically to your chosen size, frame profile, orientation, and uploaded artwork, we are unable to offer returns, exchanges, or refunds for changes of mind or customer-entered customization errors once production begins.</p>
<h2>2. Damaged or Defective Deliveries</h2>
<p>We package every order with multi-layer protective wrapping. In the rare event that your frame arrives damaged in transit or contains a craftsmanship defect, we will build and ship a <strong>free replacement</strong>.</p>
<h3>How to Request a Free Replacement</h3>
<ul>
  <li>Inspect your parcel carefully upon delivery.</li>
  <li>Take clear photos of the outer transit box, packaging damage, and the affected area of the frame.</li>
  <li>Send the photos along with your Order Reference ID (e.g. <strong>FS-XXXXXX</strong>) to <strong>support@yaadein.com</strong> or via WhatsApp within <strong>48 hours of delivery</strong>.</li>
</ul>
<h2>3. Incorrect Order Received</h2>
<p>If you receive a different frame style, size, or item than what you ordered, notify our studio right away and we will arrange a priority replacement at no additional charge.</p>
<h2>4. Order Cancellations</h2>
<p>Orders may be cancelled or modified within <strong>12 hours</strong> of placement, provided crafting or printing has not yet started. Approved refunds are processed back to your original EasyPaisa, JazzCash, or bank account within 5–7 business days.</p>`;

const DEFAULT_TERMS_TEMPLATE = `<p>Welcome to <strong>Yaadein</strong>. By accessing our website, placing an order for custom picture frames, or using our photo restoration and editing services, you agree to be bound by the following Terms &amp; Conditions.</p>
<h2>1. Product Customization &amp; Natural Materials</h2>
<p>Our online studio preview provides an accurate visual representation of your framed print. Because our frames are crafted from natural solid woods and hand-finished mouldings, subtle variations in wood grain, texture, and tone are normal and make every piece unique.</p>
<p>Before placing an order, customers are responsible for verifying their selected size, orientation, frame style, delivery address, and uploaded image resolution.</p>
<h2>2. Pricing &amp; Payment Verification</h2>
<ul>
  <li>All prices are listed in Pakistani Rupees (PKR).</li>
  <li>We accept prepaid transfers via <strong>EasyPaisa</strong>, <strong>JazzCash</strong>, and <strong>Bank Transfer</strong>.</li>
  <li>Crafting begins once your payment receipt is verified by our studio team. Unverified orders may be cancelled after 48 hours.</li>
</ul>
<h2>3. Production &amp; Delivery Timeline</h2>
<p>Standard production and nationwide delivery typically take <strong>7–14 business days</strong>, depending on custom sizing, restoration complexity, and courier transit times. While we strive to meet every target date, third-party courier delays are outside our direct control.</p>
<h2>4. Intellectual Property &amp; Uploaded Artwork</h2>
<p>By uploading photographs or documents to Yaadein, you confirm that you have the right to reproduce and print them. All website designs, branding, and custom frame showcases remain the property of Yaadein.</p>
<h2>5. Contact &amp; Support</h2>
<p>For questions regarding these Terms &amp; Conditions, please reach out to our team at <strong>support@yaadein.com</strong> or visit our <a href="/contact">Contact Page</a>.</p>`;

const sectionsToHtml = (sections, introText = "") => {
  const parts = [];
  if (introText) parts.push(`<p>${introText}</p>`);
  if (Array.isArray(sections)) {
    sections.forEach((sec) => {
      if (sec?.title) parts.push(`<h2>${sec.title}</h2>`);
      if (sec?.content) parts.push(`<p>${String(sec.content).replace(/\n/g, "<br/>")}</p>`);
    });
  }
  return parts.join("\n");
};

const CLOUDINARY_CLOUD = "hpikhwjw";
const CLOUDINARY_PRESET = "ml_default";

const WRITTEN_FONT_OPTIONS = [
  { label: "Shelly (Vintage Cursive)", value: "'Shelly', cursive, serif" },
  { label: "EB Garamond (Classic Serif)", value: "'EB Garamond', serif" },
  { label: "Playfair Display (Editorial Serif)", value: "'Playfair Display', serif" },
  { label: "Cinzel (Luxury Display)", value: "'Cinzel', serif" },
  { label: "Special Elite (Typewriter)", value: "var(--font-typewriter)" },
  { label: "Instrument Sans (Studio Sans)", value: "var(--font-serif)" },
  { label: "Georgia (Serif)", value: "Georgia, serif" },
  { label: "Monospace", value: "monospace" },
];

const DEFAULT_WRITTEN_TYPOGRAPHY = {
  textAlign: "left",
  eyebrowFont: "var(--font-typewriter)",
  eyebrowSize: 12,
  eyebrowColor: "#B58B5C",
  eyebrowLetterSpacing: "0.15em",
  titleFont: "'Shelly', cursive, serif",
  titleSize: 64,
  titleWeight: "400",
  titleItalic: false,
  titleColor: "#B58B5C",
  bodyFont: "'EB Garamond', serif",
  bodySize: 19,
  bodyWeight: "400",
  bodyItalic: false,
  bodyLineHeight: 1.8,
  bodyColor: "#dfd0c0",
  signatureFont: "'Shelly', cursive, serif",
  signatureSize: 32,
  signatureColor: "#b58b5c",
};

const DEFAULT_FOOTER_EXPLORE_LINKS = [
  { id: "fe_home", label: "Home", url: "/", openInNewTab: false },
  { id: "fe_catalog", label: "Catalog", url: "/catalog", openInNewTab: false },
  { id: "fe_services", label: "Services", url: "/services", openInNewTab: false },
  { id: "fe_contact", label: "Contact", url: "/contact", openInNewTab: false },
];

const DEFAULT_FOOTER_POLICY_LINKS = [
  { id: "fp_terms", label: "Terms & Conditions", url: "/terms-and-conditions", openInNewTab: false },
  { id: "fp_refund", label: "Refund Policy", url: "/refund-policy", openInNewTab: false },
  { id: "fp_privacy", label: "Privacy Policy", url: "/privacy-policy", openInNewTab: false },
];

const DEFAULT_FOOTER_SOCIAL_LINKS = [
  { id: "fs_ig", label: "Instagram: @yaadein.pk", url: "https://www.instagram.com/yaadein.pk/", openInNewTab: true },
  { id: "fs_fb", label: "Facebook: yaadein.pk", url: "https://www.facebook.com/yaadein.pk", openInNewTab: true },
  { id: "fs_tt", label: "TikTok: @yaadein.pk.official", url: "https://www.tiktok.com/@yaadein.pk.official", openInNewTab: true },
];

const toArray = (val) => {
  if (!val) return [];
  return Array.isArray(val) ? val : Object.values(val);
};

function FooterLinksListEditor({ title, columnTitle, onColumnTitleChange, links, onChange, pageGroups = [] }) {
  const list = Array.isArray(links) ? links : [];
  const update = (idx, field, value) => {
    const next = [...list];
    next[idx] = { ...next[idx], [field]: value };
    onChange(next);
  };
  const updatePatch = (idx, patch) => {
    const next = [...list];
    next[idx] = { ...next[idx], ...patch };
    onChange(next);
  };
  const add = () => {
    onChange([...list, { id: `fl_${Date.now().toString(36)}`, label: "New Link", url: "/", openInNewTab: false }]);
  };
  const remove = (idx) => onChange(list.filter((_, i) => i !== idx));
  const move = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    const next = [...list];
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange(next);
  };

  return (
    <div style={{ background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 10, padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: "var(--accent)" }}>{title}</span>
          {typeof onColumnTitleChange === "function" && (
            <input
              type="text"
              value={columnTitle || ""}
              onChange={(e) => onColumnTitleChange(e.target.value)}
              placeholder="Column Heading"
              style={{ background: "#14100B", border: "1px solid var(--border)", color: "#fff", padding: "5px 9px", borderRadius: 5, fontSize: 11.5, width: 170 }}
            />
          )}
        </div>
        <button
          type="button"
          onClick={add}
          style={{ background: "rgba(201,168,76,0.16)", border: "1px dashed var(--accent)", color: "var(--accent)", padding: "5px 10px", borderRadius: 6, fontSize: 11, fontWeight: 700, cursor: "pointer" }}
        >
          + Add Link
        </button>
      </div>
      {list.map((lnk, idx) => (
        <div key={lnk.id || idx} style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <input
            type="text"
            value={lnk.label || ""}
            onChange={(e) => update(idx, "label", e.target.value)}
            placeholder="Label"
            style={{ flex: "1 1 130px", background: "#14100B", border: "1px solid var(--border)", color: "#fff", padding: 8, borderRadius: 5, fontSize: 12 }}
          />
          <input
            type="text"
            value={lnk.url || ""}
            onChange={(e) => update(idx, "url", e.target.value)}
            placeholder="/path or https://..."
            style={{ flex: "1.2 1 150px", background: "#14100B", border: "1px solid var(--border)", color: "#fff", padding: 8, borderRadius: 5, fontSize: 12, fontFamily: "monospace" }}
          />
          {pageGroups.length > 0 && (
            <select
              defaultValue=""
              onChange={(e) => {
                const val = e.target.value;
                if (!val) return;
                const [url, ...labelParts] = val.split("||");
                const pickedLabel = labelParts.join("||");
                updatePatch(idx, {
                  url,
                  label: !lnk.label || lnk.label === "New Link" ? pickedLabel : lnk.label,
                });
                e.target.value = "";
              }}
              style={{
                background: "#1C1712",
                border: "1px solid rgba(201,168,76,0.35)",
                color: "#dfc38a",
                padding: "7px 8px",
                borderRadius: 5,
                fontSize: 11,
                cursor: "pointer",
                maxWidth: 165,
              }}
            >
              <option value="">Attach Page…</option>
              {pageGroups.map((group) =>
                group.items && group.items.length > 0 ? (
                  <optgroup key={group.group} label={group.group}>
                    {group.items.map((item) => (
                      <option key={`${group.group}-${item.url}`} value={`${item.url}||${item.label}`}>
                        {item.label} ({item.url})
                      </option>
                    ))}
                  </optgroup>
                ) : null
              )}
            </select>
          )}
          <label style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10, color: "var(--text2)", cursor: "pointer", whiteSpace: "nowrap" }}>
            <input type="checkbox" checked={!!lnk.openInNewTab} onChange={(e) => update(idx, "openInNewTab", e.target.checked)} />
            New tab
          </label>
          <div style={{ display: "flex", gap: 4 }}>
            <button type="button" onClick={() => move(idx, -1)} disabled={idx === 0} style={{ background: "none", border: "1px solid var(--border)", color: "#fff", padding: "4px 7px", borderRadius: 4, fontSize: 10, cursor: idx === 0 ? "not-allowed" : "pointer", opacity: idx === 0 ? 0.35 : 1 }}>▲</button>
            <button type="button" onClick={() => move(idx, 1)} disabled={idx === list.length - 1} style={{ background: "none", border: "1px solid var(--border)", color: "#fff", padding: "4px 7px", borderRadius: 4, fontSize: 10, cursor: idx === list.length - 1 ? "not-allowed" : "pointer", opacity: idx === list.length - 1 ? 0.35 : 1 }}>▼</button>
            <button type="button" onClick={() => remove(idx)} style={{ background: "rgba(255,62,108,0.18)", border: "1px solid rgba(255,62,108,0.4)", color: "#ff6b8b", padding: "4px 8px", borderRadius: 4, fontSize: 10, cursor: "pointer" }}>✕</button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AdminSiteContentPage() {
  const [activeTab, setActiveTab] = useState("homepage");
  const [homeSubTab, setHomeSubTab] = useState("hero");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  // Live frames catalog (excluding board games) for Memories & Services Frame Pickers
  const [catalogFrames, setCatalogFrames] = useState([]);
  // Live Page Builder pages, categories, and services for Navigation & Footer Page Picker
  const [customBuilderPages, setCustomBuilderPages] = useState([]);
  const [catalogCategories, setCatalogCategories] = useState([]);
  const [cmsServicesList, setCmsServicesList] = useState([]);

  // Allow deep-linking directly to a specific tab (e.g. /admin/dashboard/site-content?tab=footer)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const tabParam = new URLSearchParams(window.location.search).get("tab");
    if (tabParam) setActiveTab(tabParam);
  }, []);

  // 1. HOMEPAGE SECTIONS
  const [heroVideoUploading, setHeroVideoUploading] = useState(false);
  const [heroAudioUploading, setHeroAudioUploading] = useState(false);
  const [homeHero, setHomeHero] = useState({
    titleLine1: "Turn Your",
    titleLine2: "Moments Into",
    titleHighlight: "Museum Art",
    subtitle: "Experience bespoke picture framing handcrafted for your specific style. Customize details in real-time, and let our master artisans deliver it ready to hang.",
    backgroundVideoUrl: "/videos/yaadein.mp4",
    backgroundAudioUrl: "",
    buttons: [],
    buttonsCustomized: false,
    buttonAlign: "center",
  });

  const handleHeroVideoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setHeroVideoUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("upload_preset", CLOUDINARY_PRESET);
    try {
      const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD}/video/upload`, {
        method: "POST",
        body: fd,
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error?.message || "Video upload failed");
      }
      const data = await res.json();
      setHomeHero((prev) => ({ ...prev, backgroundVideoUrl: data.secure_url }));
      setMessage("✅ Hero video uploaded! Click 'Save Hero Section' to publish.");
      setTimeout(() => setMessage(""), 4000);
    } catch (err) {
      alert(`Failed to upload hero video: ${err.message}`);
    } finally {
      e.target.value = "";
      setHeroVideoUploading(false);
    }
  };

  const handleHeroAudioUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setHeroAudioUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("upload_preset", CLOUDINARY_PRESET);
    try {
      // Cloudinary hosts audio files cleanly under the /video/upload resource endpoint
      const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD}/video/upload`, {
        method: "POST",
        body: fd,
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error?.message || "Audio upload failed");
      }
      const data = await res.json();
      setHomeHero((prev) => ({ ...prev, backgroundAudioUrl: data.secure_url }));
      setMessage("✅ Background audio uploaded! Click 'Save Hero Section' to publish.");
      setTimeout(() => setMessage(""), 4000);
    } catch (err) {
      alert(`Failed to upload audio file: ${err.message}`);
    } finally {
      e.target.value = "";
      setHeroAudioUploading(false);
    }
  };

  const [homeFeaturedProducts, setHomeFeaturedProducts] = useState({
    title: "Featured Products",
    subtitle: "Choose from our bespoke frame profiles. Select a style to launch it instantly in our interactive studio builder.",
    buttons: [],
    buttonsCustomized: false,
    buttonAlign: "center",
    buttonPlacement: "bottom",
  });

  const [homeMemories, setHomeMemories] = useState({
    title: "Where Memories Meet Nature's Light",
    body: "Every photograph is a story of shadows and highlights. Our bespoke frames are built to interact harmoniously with the ambient atmosphere. Watch as natural daylight from a nearby window shifts across the real-wood textures and museum matting, breathing organic life into your timeless moments.",
    browseButtonText: "BROWSE CATALOGUE",
    browseButtonLink: "/catalog",
    lightSwitchText: "Light Switch",
    frameImageUrl: "",
    photoUrl: "",
    buttons: [
      { id: "mem_btn_1", label: "BROWSE CATALOGUE", url: "/catalog", style: "primary", openInNewTab: false },
    ],
    buttonsCustomized: false,
    buttonAlign: "left",
    buttonPlacement: "bottom",
  });

  const [homeWrittenInTime, setHomeWrittenInTime] = useState({
    eyebrow: "Preserving Memories",
    title: "Written in Time",
    body: "Every frame we build, every photo we restore, is a testament to the moments that define us. Using traditional techniques and premium materials, we craft heirlooms that bridge generations. Let us help you write your story in wood and glass.",
    signature: "Yaadein Art Studio",
    typography: { ...DEFAULT_WRITTEN_TYPOGRAPHY },
    buttons: [],
    buttonsCustomized: false,
    buttonAlign: "left",
  });

  const [homeGoogleReviews, setHomeGoogleReviews] = useState({
    ...DEFAULT_GOOGLE_REVIEWS_DATA,
    buttonsCustomized: false,
  });

  const [homeServicesSection, setHomeServicesSection] = useState({
    eyebrow: "Our Services",
    title: "Crafted With Care, Delivered With Pride",
    body: "From the first cut of wood to the final placement on your wall, every step is handled by our in-house artisans. Whatever your framing need, we bring museum-grade craftsmanship to your doorstep.",
    feature1Title: "Old Photo Restoration",
    feature1Desc: "Bring damaged, faded, or torn family photographs back to life with professional digital repair and colorization.",
    feature2Title: "Nikkahnama Frame",
    feature2Desc: "Elegant custom-built frames designed specifically to preserve and display your Nikkahnama with timeless grace.",
    feature3Title: "Board Games",
    feature3Desc: "Handcrafted luxury wooden board games — from Ludo to Chess — built for family fun and aesthetic value.",
    lightSwitchText: "Light Switch",
    frameImageUrl: "",
    photoUrl: "",
    buttonText: "EXPLORE SERVICES",
    buttonLink: "/services",
    buttons: [
      { id: "srv_btn_1", label: "EXPLORE SERVICES", url: "/services", style: "primary", openInNewTab: false },
    ],
    buttonsCustomized: false,
    buttonAlign: "left",
    buttonPlacement: "bottom",
  });

  // 2. CATALOG PAGE
  const [catalogPage, setCatalogPage] = useState({
    bannerTitle: "Curated Masterpieces",
    bannerSubtitle: "Explore our handcrafted collection of solid wood picture frames, vintage gallery mounts, and luxury display frames.",
  });

  // 3. SERVICES PAGE
  const [servicesPage, setServicesPage] = useState({
    heroTitle: "Bespoke Picture Framing & Fine Art Services",
    heroSubtitle: "Handcrafted in Pakistan with archival materials, museum-grade glass, and century-tested woodworking precision.",
  });

  // 4. TRACK ORDER PAGE
  const [trackPage, setTrackPage] = useState({
    title: "Track Your Order",
    subtitle: "Enter your unique Order Reference ID (e.g. YDN-1092) below to view real-time crafting status and courier dispatch details.",
    inputPlaceholder: "Enter Reference ID (e.g. YAADEIN-XXXXXX)",
    buttonText: "Track Status",
  });

  // 5. CONTACT PAGE
  const [contactPage, setContactPage] = useState({
    title: "Visit Our Studio or Talk to an Artisan",
    subtitle: "Have a custom framing request, bulk order, or photo restoration inquiry? We are here to assist.",
    addressLine1: "Yaadein Craft Studio, Gulberg III",
    addressLine2: "Lahore, Punjab, Pakistan",
    phone1: "",
    email: "team@yaadein.com",
    workingHours: "Monday – Saturday: 10:00 AM – 8:00 PM",
    mapLat: "",
    mapLng: "",
    mapZoom: "15",
    mapEmbedUrl: "",
  });

  // 6. POLICY PAGES (Rich HTML content + Last Updated line — pre-populated with formatted dummy policies)
  const [privacyContent, setPrivacyContent] = useState(DEFAULT_PRIVACY_TEMPLATE);
  const [privacyLastUpdated, setPrivacyLastUpdated] = useState("Last updated: December 2026");
  const [refundContent, setRefundContent] = useState(DEFAULT_REFUND_TEMPLATE);
  const [refundLastUpdated, setRefundLastUpdated] = useState("Last updated: December 2026");
  const [termsContent, setTermsContent] = useState(DEFAULT_TERMS_TEMPLATE);
  const [termsLastUpdated, setTermsLastUpdated] = useState("Last updated: December 2026");

  // 7. HEADER & FOOTER NAVIGATION
  const [navigation, setNavigation] = useState({
    headerLinks: DEFAULT_HEADER_LINKS,
    headerLinksCustomized: false,
    exploreTitle: "Explore",
    policyTitle: "Policies",
    studioTitle: "Studio Info & Social",
    tagline: "Masterpiece picture framing handcrafted for your unique memories.",
    supportEmail: "team@yaadein.com",
    studioHours: "Mon - Fri: 9:00 AM - 6:00 PM",
    location: "Designed & Handcrafted in Pakistan",
    developerLink: "https://linkedin.com",
    copyrightText: "2026 Yaadein. All rights reserved.",
    exploreLinks: DEFAULT_FOOTER_EXPLORE_LINKS,
    policyLinks: DEFAULT_FOOTER_POLICY_LINKS,
    socialLinks: DEFAULT_FOOTER_SOCIAL_LINKS,
  });

  useEffect(() => {
    const unsubs = [];

    // 0. Live Frames Catalog (for FramePhotoPicker)
    unsubs.push(
      onValue(ref(db, "frames"), (snap) => {
        const data = snap.val();
        if (!data) {
          setCatalogFrames([]);
          return;
        }
        const list = Object.entries(data)
          .map(([id, val]) => ({ id, ...val }))
          .filter((f) => {
            const cat = String(f.category || "").toLowerCase();
            const name = String(f.name || "").toLowerCase();
            return (
              f.imageUrl &&
              !cat.includes("board") &&
              !cat.includes("game") &&
              !name.includes("ludo") &&
              !name.includes("chess") &&
              !name.includes("monopoly")
            );
          });
        setCatalogFrames(list);
      })
    );

    // 1. Homepage content
    unsubs.push(
      onValue(ref(db, "site_content/home-page"), (snap) => {
        const val = snap.val();
        if (val) {
          if (val.hero) {
            setHomeHero((prev) => ({
              ...prev,
              ...val.hero,
              backgroundAudioUrl: val.hero.backgroundAudioUrl || "",
              buttons: toArray(val.hero.buttons),
              buttonAlign: val.hero.buttonAlign || "center",
            }));
          }
          if (val.featuredProducts) {
            setHomeFeaturedProducts((prev) => ({
              ...prev,
              ...val.featuredProducts,
              buttons: toArray(val.featuredProducts.buttons),
              buttonAlign: val.featuredProducts.buttonAlign || "center",
              buttonPlacement: val.featuredProducts.buttonPlacement || "bottom",
            }));
          }
          if (val.memoriesSection) {
            const m = val.memoriesSection;
            const parsedBtns = toArray(m.buttons);
            const fallbackBtns = [
              {
                id: "mem_btn_1",
                label: m.browseButtonText || "BROWSE CATALOGUE",
                url: m.browseButtonLink || "/catalog",
                style: "primary",
                openInNewTab: false,
              },
            ];
            setHomeMemories((prev) => ({
              ...prev,
              ...m,
              frameImageUrl: m.frameImageUrl || "",
              photoUrl: m.photoUrl || "",
              buttons: m.buttonsCustomized ? parsedBtns : (parsedBtns.length > 0 ? parsedBtns : fallbackBtns),
              buttonAlign: m.buttonAlign || "left",
              buttonPlacement: m.buttonPlacement || "bottom",
            }));
          }
          if (val.writtenInTimeSection) {
            const w = val.writtenInTimeSection;
            setHomeWrittenInTime((prev) => ({
              ...prev,
              ...w,
              typography: { ...DEFAULT_WRITTEN_TYPOGRAPHY, ...(w.typography || {}) },
              buttons: toArray(w.buttons),
              buttonAlign: w.buttonAlign || "left",
            }));
          }
          if (val.googleReviewsSection) {
            const g = val.googleReviewsSection;
            const parsedBtns = toArray(g.buttons);
            const fallbackBtns = [
              {
                id: "btn_google_reviews",
                label: g.ctaText || DEFAULT_GOOGLE_REVIEWS_DATA.ctaText,
                url: g.ctaLink || g.googleReviewUrl || DEFAULT_GOOGLE_REVIEWS_DATA.googleReviewUrl,
                style: "outline",
                openInNewTab: true,
              },
            ];
            setHomeGoogleReviews({
              ...DEFAULT_GOOGLE_REVIEWS_DATA,
              ...g,
              reviews: normalizeReviewsList(g.reviews, !!g.isCustomInitialized),
              buttons: g.buttonsCustomized ? parsedBtns : (parsedBtns.length > 0 ? parsedBtns : fallbackBtns),
              buttonAlign: g.buttonAlign || "center",
            });
          }
          if (val.servicesSection) {
            const s = val.servicesSection;
            const parsedBtns = toArray(s.buttons);
            const fallbackBtns = [
              {
                id: "srv_btn_1",
                label: s.buttonText || "EXPLORE SERVICES",
                url: s.buttonLink || "/services",
                style: "primary",
                openInNewTab: false,
              },
            ];
            setHomeServicesSection((prev) => ({
              ...prev,
              ...s,
              lightSwitchText: s.lightSwitchText || "Light Switch",
              frameImageUrl: s.frameImageUrl || "",
              photoUrl: s.photoUrl || "",
              buttons: s.buttonsCustomized ? parsedBtns : (parsedBtns.length > 0 ? parsedBtns : fallbackBtns),
              buttonAlign: s.buttonAlign || "left",
              buttonPlacement: s.buttonPlacement || "bottom",
            }));
          }
        }
      })
    );

    // 2. Catalog Page
    unsubs.push(
      onValue(ref(db, "site_content/catalog-page"), (snap) => {
        const val = snap.val();
        if (val) setCatalogPage(val);
      })
    );

    // 3. Services Page
    unsubs.push(
      onValue(ref(db, "site_content/services-page"), (snap) => {
        const val = snap.val();
        if (val) setServicesPage(val);
      })
    );

    // 4. Track Page
    unsubs.push(
      onValue(ref(db, "site_content/track-page"), (snap) => {
        const val = snap.val();
        if (val) setTrackPage(val);
      })
    );

    // 5. Contact Page
    unsubs.push(
      onValue(ref(db, "site_content/contact-page"), (snap) => {
        const val = snap.val();
        if (val) setContactPage(val);
      })
    );

    // 6. Policy Pages (preserve saved HTML, convert legacy sections, or keep dummy policy ready to edit)
    unsubs.push(
      onValue(ref(db, "site_content/privacy-policy-page"), (snap) => {
        const val = snap.val();
        if (val) {
          const saved = String(val.content || val.detailedText || "").trim();
          const legacyHtml = sectionsToHtml(val.sections, val.introText);
          setPrivacyContent(saved || legacyHtml || DEFAULT_PRIVACY_TEMPLATE);
          if (val.lastUpdated) setPrivacyLastUpdated(val.lastUpdated);
        }
      })
    );
    unsubs.push(
      onValue(ref(db, "site_content/refund-policy-page"), (snap) => {
        const val = snap.val();
        if (val) {
          const saved = String(val.content || val.detailedText || "").trim();
          const legacyHtml = sectionsToHtml(val.sections, val.introText);
          setRefundContent(saved || legacyHtml || DEFAULT_REFUND_TEMPLATE);
          if (val.lastUpdated) setRefundLastUpdated(val.lastUpdated);
        }
      })
    );
    unsubs.push(
      onValue(ref(db, "site_content/terms-page"), (snap) => {
        const val = snap.val();
        if (val) {
          const saved = String(val.content || val.detailedText || "").trim();
          const legacyHtml = sectionsToHtml(val.sections, val.introText);
          setTermsContent(saved || legacyHtml || DEFAULT_TERMS_TEMPLATE);
          if (val.lastUpdated) setTermsLastUpdated(val.lastUpdated);
        }
      })
    );

    // 7. Navigation
    unsubs.push(
      onValue(ref(db, "site_content/navigation"), (snap) => {
        const val = snap.val();
        if (val) {
          const parsedHeader = normalizeNavTree(val.headerLinks);
          setNavigation((prev) => ({
            ...prev,
            ...val,
            headerLinks: val.headerLinksCustomized ? parsedHeader : (parsedHeader.length > 0 ? parsedHeader : DEFAULT_HEADER_LINKS),
            exploreTitle: val.exploreTitle || "Explore",
            policyTitle: val.policyTitle || "Policies",
            studioTitle: val.studioTitle || "Studio Info & Social",
            exploreLinks: val.linksCustomized ? toArray(val.exploreLinks) : (toArray(val.exploreLinks).length > 0 ? toArray(val.exploreLinks) : DEFAULT_FOOTER_EXPLORE_LINKS),
            policyLinks: val.linksCustomized ? toArray(val.policyLinks) : (toArray(val.policyLinks).length > 0 ? toArray(val.policyLinks) : DEFAULT_FOOTER_POLICY_LINKS),
            socialLinks: val.linksCustomized ? toArray(val.socialLinks) : (toArray(val.socialLinks).length > 0 ? toArray(val.socialLinks) : DEFAULT_FOOTER_SOCIAL_LINKS),
          }));
        }
        setLoading(false);
      })
    );

    // 8. Live Page Builder pages, Categories, and Services for Navbar & Footer Page Picker
    unsubs.push(
      onValue(ref(db, "cms_pages"), (snap) => {
        const val = snap.val();
        if (val && typeof val === "object") {
          setCustomBuilderPages(
            Object.entries(val).map(([slug, page]) => ({
              label: page?.title || slug,
              url: `/${slug}`,
            }))
          );
        } else {
          setCustomBuilderPages([]);
        }
      })
    );

    unsubs.push(
      onValue(ref(db, "categories"), (snap) => {
        const val = snap.val();
        if (val && typeof val === "object") {
          setCatalogCategories(
            Object.values(val)
              .filter((c) => c?.name)
              .map((c) => ({
                label: `${c.name} Collection`,
                url: `/catalog/${getCategoryRouteSlug(c.name)}`,
              }))
          );
        } else {
          setCatalogCategories([]);
        }
      })
    );

    unsubs.push(
      onValue(ref(db, "cms_services"), (snap) => {
        const val = snap.val();
        if (val) {
          const arr = Array.isArray(val) ? val : Object.values(val);
          setCmsServicesList(
            arr
              .filter((s) => s && (s.slug || s.id))
              .map((s) => ({
                label: s.title || s.slug,
                url: `/services/${String(s.slug || s.id).replace(/^\//, "")}`,
              }))
          );
        } else {
          setCmsServicesList([]);
        }
      })
    );

    return () => unsubs.forEach((u) => typeof u === "function" && u());
  }, []);

  const handleSaveSection = async (dbPath, payloadData, successMsg) => {
    setSaving(true);
    setMessage("");
    try {
      await set(ref(db, dbPath), payloadData);
      setMessage(`✅ ${successMsg} saved successfully!`);
      setTimeout(() => setMessage(""), 4000);
    } catch (e) {
      console.error(e);
      setMessage(`❌ Failed to save ${successMsg}.`);
    } finally {
      setSaving(false);
    }
  };

  // ----- Google Reviews list helpers -----
  const addReview = () => {
    setHomeGoogleReviews((prev) => ({
      ...prev,
      reviews: [
        ...(prev.reviews || []),
        {
          id: `rev_${Date.now().toString(36)}`,
          authorName: "",
          initials: "",
          meta: "📍 Lahore • Just now",
          rating: 5,
          text: "",
          link: "",
        },
      ],
    }));
  };

  const updateReview = (idx, field, value) => {
    setHomeGoogleReviews((prev) => {
      const next = [...(prev.reviews || [])];
      if (!next[idx]) return prev;
      next[idx] = { ...next[idx], [field]: value };
      return { ...prev, reviews: next };
    });
  };

  const removeReview = (idx) => {
    setHomeGoogleReviews((prev) => ({
      ...prev,
      reviews: (prev.reviews || []).filter((_, i) => i !== idx),
    }));
  };

  const moveReview = (idx, dir) => {
    setHomeGoogleReviews((prev) => {
      const next = [...(prev.reviews || [])];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, reviews: next };
    });
  };

  // ----- Written in Time typography helper -----
  const updateWrittenTypo = (field, value) => {
    setHomeWrittenInTime((prev) => ({
      ...prev,
      typography: {
        ...DEFAULT_WRITTEN_TYPOGRAPHY,
        ...(prev.typography || {}),
        [field]: value,
      },
    }));
  };

  if (loading) {
    return <FrameLoader variant="page" label="Loading site content" />;
  }

  const wt = { ...DEFAULT_WRITTEN_TYPOGRAPHY, ...(homeWrittenInTime.typography || {}) };

  return (
    <div style={{ maxWidth: 1120, margin: "0 auto", padding: "10px 0 60px" }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: "var(--font-serif)", fontSize: 28, color: "var(--text)" }}>
          Site Content <span>&amp; Policy Manager</span>
        </h1>
        <p style={{ color: "var(--text2)", fontSize: 14, marginTop: 4 }}>
          Edit all text, audio, reviews, typography, frames, photos, Instagram reels, buttons, links, and policies across the website.
        </p>
      </div>

      {message && (
        <div style={{ background: "rgba(201, 168, 76, 0.15)", border: "1px solid var(--accent)", color: "var(--accent)", padding: 14, borderRadius: 8, marginBottom: 24 }}>
          {message}
        </div>
      )}

      {/* Primary Page Tabs */}
      <div style={{ display: "flex", gap: 8, borderBottom: "1px solid var(--border)", paddingBottom: 12, marginBottom: 24, flexWrap: "wrap" }}>
        {[
          { id: "homepage", label: "🏠 Homepage Sections" },
          { id: "catalog", label: "🛍️ Catalog Page" },
          { id: "services", label: "🛠️ Services Page" },
          { id: "track", label: "📦 Track Order Page" },
          { id: "contact", label: "📞 Contact Page" },
          { id: "privacy", label: "🔒 Privacy Policy" },
          { id: "refund", label: "🔄 Refund Policy" },
          { id: "terms", label: "📜 Terms & Conditions" },
          { id: "footer", label: "🧭 Header & Footer" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              background: activeTab === tab.id ? "var(--accent)" : "var(--surface)",
              color: activeTab === tab.id ? "#000" : "var(--text2)",
              border: activeTab === tab.id ? "none" : "1px solid var(--border2)",
              borderRadius: 8,
              padding: "10px 18px",
              fontWeight: 600,
              fontSize: 13,
              cursor: "pointer",
              transition: "all 0.2s ease",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: HOMEPAGE SECTIONS */}
      {activeTab === "homepage" && (
        <div>
          {/* Sub-tabs for ALL 7 Homepage Sections */}
          <div className="sc-subtabs" style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
            {[
              { id: "hero", label: "Hero & Audio" },
              { id: "featured", label: "Featured Products" },
              { id: "memories", label: "Memories & Daylight" },
              { id: "reviews", label: "Google Reviews" },
              { id: "written", label: "Written in Time" },
              { id: "services", label: "Services Overview" },
              { id: "social", label: "Instagram & Social" },
            ].map((st) => (
              <button
                key={st.id}
                onClick={() => setHomeSubTab(st.id)}
                style={{
                  background: homeSubTab === st.id ? "var(--surface2)" : "transparent",
                  color: homeSubTab === st.id ? "var(--accent)" : "var(--text2)",
                  border: "1px solid " + (homeSubTab === st.id ? "var(--accent)" : "var(--border)"),
                  borderRadius: 6,
                  padding: "7px 14px",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {st.label}
              </button>
            ))}
          </div>

          {/* Sub-Tab 1: Hero Banner & Background Audio */}
          {homeSubTab === "hero" && (
            <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 24 }}>
              <h3 style={{ fontSize: 18, color: "var(--accent)", marginBottom: 20 }}>Homepage Hero Banner &amp; Audio Settings</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
                  <div>
                    <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Title Line 1</label>
                    <input type="text" value={homeHero.titleLine1 || ""} onChange={(e) => setHomeHero({ ...homeHero, titleLine1: e.target.value })} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Title Line 2</label>
                    <input type="text" value={homeHero.titleLine2 || ""} onChange={(e) => setHomeHero({ ...homeHero, titleLine2: e.target.value })} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Highlighted Text (Gold)</label>
                    <input type="text" value={homeHero.titleHighlight || ""} onChange={(e) => setHomeHero({ ...homeHero, titleHighlight: e.target.value })} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
                  </div>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Hero Subtitle / Description</label>
                  <textarea value={homeHero.subtitle || ""} onChange={(e) => setHomeHero({ ...homeHero, subtitle: e.target.value })} rows={3} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
                </div>

                {/* Background Video Upload */}
                <div style={{ background: "var(--surface2)", border: "1px dashed var(--border2)", borderRadius: 8, padding: 16 }}>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "var(--accent)", marginBottom: 6 }}>
                    🎬 Background Video (Uploaded to Cloudinary CDN)
                  </label>
                  <input
                    type="file"
                    accept="video/mp4,video/webm,video/ogg"
                    disabled={heroVideoUploading}
                    onChange={handleHeroVideoUpload}
                    style={{ width: "100%", color: "var(--text2)", fontSize: 12 }}
                  />
                  {heroVideoUploading && <p style={{ fontSize: 11, color: "var(--accent)", marginTop: 6 }}>Uploading video to Cloudinary...</p>}

                  <div style={{ marginTop: 12 }}>
                    <label style={{ display: "block", fontSize: 11, color: "var(--text2)", marginBottom: 4 }}>or Video File URL / Relative Path:</label>
                    <input
                      type="text"
                      value={homeHero.backgroundVideoUrl && homeHero.backgroundVideoUrl.length > 140 && homeHero.backgroundVideoUrl.startsWith("data:") ? `${homeHero.backgroundVideoUrl.substring(0, 75)}... (Local Base64 Video)` : (homeHero.backgroundVideoUrl || "")}
                      onChange={(e) => setHomeHero({ ...homeHero, backgroundVideoUrl: e.target.value })}
                      placeholder="/videos/yaadein.mp4 or https://..."
                      style={{ width: "100%", background: "var(--surface3)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6, fontSize: 12 }}
                    />
                  </div>
                </div>

                {/* Background Audio Upload (NEW — Item #1) */}
                <div style={{ background: "rgba(201, 168, 76, 0.06)", border: "1px solid rgba(201, 168, 76, 0.3)", borderRadius: 8, padding: 16 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 6 }}>
                    <label style={{ fontSize: 13, fontWeight: 700, color: "var(--accent)" }}>
                      🎵 Background Audio Track (Overrides Video Sound)
                    </label>
                    {homeHero.backgroundAudioUrl && (
                      <button
                        type="button"
                        onClick={() => setHomeHero({ ...homeHero, backgroundAudioUrl: "" })}
                        style={{ background: "rgba(255,62,108,0.18)", border: "1px solid rgba(255,62,108,0.4)", color: "#ff6b8b", padding: "4px 10px", borderRadius: 6, fontSize: 11, fontWeight: 600, cursor: "pointer" }}
                      >
                        ✕ Remove Custom Audio
                      </button>
                    )}
                  </div>
                  <p style={{ fontSize: 11, color: "var(--text2)", margin: "0 0 10px 0", lineHeight: 1.5 }}>
                    Upload an MP3, WAV, M4A, or OGG track to play when visitors unmute the Hero banner. Leave blank to use the Hero video&apos;s own built-in audio track.
                  </p>
                  <input
                    type="file"
                    accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/mp4,audio/*"
                    disabled={heroAudioUploading}
                    onChange={handleHeroAudioUpload}
                    style={{ width: "100%", color: "var(--text2)", fontSize: 12 }}
                  />
                  {heroAudioUploading && <p style={{ fontSize: 11, color: "var(--accent)", marginTop: 6 }}>Uploading audio track to Cloudinary...</p>}

                  <div style={{ marginTop: 10 }}>
                    <label style={{ display: "block", fontSize: 11, color: "var(--text2)", marginBottom: 4 }}>or Direct Audio URL:</label>
                    <input
                      type="text"
                      value={homeHero.backgroundAudioUrl || ""}
                      onChange={(e) => setHomeHero({ ...homeHero, backgroundAudioUrl: e.target.value })}
                      placeholder="https://res.cloudinary.com/.../ambient.mp3 (leave empty for video audio)"
                      style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6, fontSize: 12, fontFamily: "monospace" }}
                    />
                  </div>

                  {homeHero.backgroundAudioUrl && (
                    <div style={{ marginTop: 12 }}>
                      <audio src={homeHero.backgroundAudioUrl} controls style={{ width: "100%", height: 36 }} />
                    </div>
                  )}
                </div>

                {/* Hero Buttons & Links */}
                <SectionButtonsEditor
                  title="Hero Banner Buttons & Links (Optional)"
                  buttons={homeHero.buttons}
                  onChangeButtons={(btns) => setHomeHero({ ...homeHero, buttons: btns, buttonsCustomized: true })}
                  align={homeHero.buttonAlign || "center"}
                  onChangeAlign={(align) => setHomeHero({ ...homeHero, buttonAlign: align })}
                />

                <div style={{ marginTop: 6 }}>
                  <button
                    onClick={() => handleSaveSection("site_content/home-page/hero", { ...homeHero, buttonsCustomized: true }, "Homepage Hero & Audio")}
                    disabled={saving}
                    style={{ background: "var(--accent)", color: "#000", border: "none", padding: "12px 28px", borderRadius: 8, fontWeight: 700, cursor: "pointer" }}
                  >
                    {saving ? "Saving..." : "Save Hero Section"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Sub-Tab 2: Featured Products */}
          {homeSubTab === "featured" && (
            <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 24 }}>
              <h3 style={{ fontSize: 18, color: "var(--accent)", marginBottom: 20 }}>Featured Products Section Settings</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div>
                  <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Section Title</label>
                  <input type="text" value={homeFeaturedProducts.title || ""} onChange={(e) => setHomeFeaturedProducts({ ...homeFeaturedProducts, title: e.target.value })} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Section Subtitle</label>
                  <textarea value={homeFeaturedProducts.subtitle || ""} onChange={(e) => setHomeFeaturedProducts({ ...homeFeaturedProducts, subtitle: e.target.value })} rows={2} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
                </div>

                <SectionButtonsEditor
                  title="Featured Products Buttons & Links (Optional)"
                  buttons={homeFeaturedProducts.buttons}
                  onChangeButtons={(btns) => setHomeFeaturedProducts({ ...homeFeaturedProducts, buttons: btns, buttonsCustomized: true })}
                  align={homeFeaturedProducts.buttonAlign || "center"}
                  onChangeAlign={(align) => setHomeFeaturedProducts({ ...homeFeaturedProducts, buttonAlign: align })}
                  placement={homeFeaturedProducts.buttonPlacement || "bottom"}
                  onChangePlacement={(p) => setHomeFeaturedProducts({ ...homeFeaturedProducts, buttonPlacement: p })}
                  placementOptions={[
                    { value: "bottom", label: "Below Carousel" },
                    { value: "top", label: "Below Heading" },
                  ]}
                />

                <div style={{ marginTop: 10 }}>
                  <button
                    onClick={() => handleSaveSection("site_content/home-page/featuredProducts", { ...homeFeaturedProducts, buttonsCustomized: true }, "Featured Products Section")}
                    disabled={saving}
                    style={{ background: "var(--accent)", color: "#000", border: "none", padding: "12px 28px", borderRadius: 8, fontWeight: 700, cursor: "pointer" }}
                  >
                    {saving ? "Saving..." : "Save Featured Products Section"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Sub-Tab 3: Memories & Daylight */}
          {homeSubTab === "memories" && (
            <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 24 }}>
              <h3 style={{ fontSize: 18, color: "var(--accent)", marginBottom: 20 }}>Where Memories Meet Nature&apos;s Light Settings</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 16 }}>
                  <div>
                    <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Section Title</label>
                    <input type="text" value={homeMemories.title || ""} onChange={(e) => setHomeMemories({ ...homeMemories, title: e.target.value })} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Light Switch Label Text</label>
                    <input type="text" value={homeMemories.lightSwitchText || ""} onChange={(e) => setHomeMemories({ ...homeMemories, lightSwitchText: e.target.value })} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
                  </div>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Section Body Narrative</label>
                  <textarea value={homeMemories.body || ""} onChange={(e) => setHomeMemories({ ...homeMemories, body: e.target.value })} rows={4} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
                </div>

                {/* Frame & Photo Picker */}
                <FramePhotoPicker
                  sectionLabel="Memories Showcase"
                  frames={catalogFrames}
                  frameImageUrl={homeMemories.frameImageUrl}
                  photoUrl={homeMemories.photoUrl}
                  onChangeFrame={(url) => setHomeMemories((prev) => ({ ...prev, frameImageUrl: url }))}
                  onChangePhoto={(url) => setHomeMemories((prev) => ({ ...prev, photoUrl: url }))}
                />

                {/* Section Buttons & Links */}
                <SectionButtonsEditor
                  title="Memories Section Buttons & Links"
                  buttons={homeMemories.buttons}
                  onChangeButtons={(btns) => setHomeMemories({ ...homeMemories, buttons: btns, buttonsCustomized: true })}
                  align={homeMemories.buttonAlign || "left"}
                  onChangeAlign={(align) => setHomeMemories({ ...homeMemories, buttonAlign: align })}
                  placement={homeMemories.buttonPlacement || "bottom"}
                  onChangePlacement={(p) => setHomeMemories({ ...homeMemories, buttonPlacement: p })}
                  placementOptions={[
                    { value: "bottom", label: "Below Paragraph" },
                    { value: "above-body", label: "Above Paragraph" },
                  ]}
                />

                <div style={{ marginTop: 10 }}>
                  <button
                    onClick={() => {
                      const first = (homeMemories.buttons || [])[0];
                      handleSaveSection(
                        "site_content/home-page/memoriesSection",
                        {
                          ...homeMemories,
                          browseButtonText: first?.label || homeMemories.browseButtonText || "",
                          browseButtonLink: first?.url || homeMemories.browseButtonLink || "",
                          buttonsCustomized: true,
                        },
                        "Memories Section"
                      );
                    }}
                    disabled={saving}
                    style={{ background: "var(--accent)", color: "#000", border: "none", padding: "12px 28px", borderRadius: 8, fontWeight: 700, cursor: "pointer" }}
                  >
                    {saving ? "Saving..." : "Save Memories Section"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Sub-Tab 4: Google Reviews (NEW — Item #2) */}
          {homeSubTab === "reviews" && (
            <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 18, flexWrap: "wrap" }}>
                <div>
                  <h3 style={{ fontSize: 18, color: "var(--accent)", margin: 0 }}>Google Reviews Section Settings</h3>
                  <p style={{ fontSize: 12, color: "var(--text2)", margin: "4px 0 0" }}>
                    Manage the Reviews carousel on the Home Page (also available as the reusable &ldquo;Google Reviews Section&rdquo; component in Page Builder).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setHomeGoogleReviews((prev) => ({ ...prev, reviews: DEFAULT_REVIEWS }))}
                  style={{ background: "rgba(255,255,255,0.06)", border: "1px solid var(--border)", color: "#fff", padding: "6px 12px", borderRadius: 6, fontSize: 11, cursor: "pointer" }}
                >
                  ↺ Restore Sample Reviews
                </button>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: 16 }}>
                  <div>
                    <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Eyebrow / Tagline (Optional)</label>
                    <input type="text" value={homeGoogleReviews.tagline || ""} onChange={(e) => setHomeGoogleReviews({ ...homeGoogleReviews, tagline: e.target.value })} placeholder="e.g. VERIFIED CUSTOMER REVIEWS" style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Section Title</label>
                    <input type="text" value={homeGoogleReviews.title || ""} onChange={(e) => setHomeGoogleReviews({ ...homeGoogleReviews, title: e.target.value })} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
                  </div>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Section Subtitle</label>
                  <textarea value={homeGoogleReviews.subtitle || ""} onChange={(e) => setHomeGoogleReviews({ ...homeGoogleReviews, subtitle: e.target.value })} rows={2} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "130px 1fr 1.2fr auto", gap: 14, alignItems: "end" }}>
                  <div>
                    <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Average Score</label>
                    <input type="text" value={homeGoogleReviews.averageScore || ""} onChange={(e) => setHomeGoogleReviews({ ...homeGoogleReviews, averageScore: e.target.value })} placeholder="4.9" style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Review Count Label</label>
                    <input type="text" value={homeGoogleReviews.totalReviewsText || ""} onChange={(e) => setHomeGoogleReviews({ ...homeGoogleReviews, totalReviewsText: e.target.value })} placeholder="Based on 127 Google Reviews" style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Default Google Profile URL</label>
                    <input type="text" value={homeGoogleReviews.googleReviewUrl || ""} onChange={(e) => setHomeGoogleReviews({ ...homeGoogleReviews, googleReviewUrl: e.target.value })} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6, fontSize: 12, fontFamily: "monospace" }} />
                  </div>
                  <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "#fff", background: "var(--surface2)", border: "1px solid var(--border)", padding: "10px 12px", borderRadius: 6, cursor: "pointer", whiteSpace: "nowrap" }}>
                    <input type="checkbox" checked={homeGoogleReviews.showSummaryBar !== false} onChange={(e) => setHomeGoogleReviews({ ...homeGoogleReviews, showSummaryBar: e.target.checked })} />
                    Show Rating Bar
                  </label>
                </div>

                {/* Reviews Cards Manager */}
                <div style={{ background: "rgba(201, 168, 76, 0.05)", border: "1px solid rgba(201, 168, 76, 0.25)", borderRadius: 10, padding: 16 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                    <label style={{ fontSize: 13, fontWeight: 700, color: "var(--accent)" }}>
                      Customer Reviews ({(homeGoogleReviews.reviews || []).length})
                    </label>
                    <button
                      type="button"
                      onClick={addReview}
                      style={{ background: "rgba(201,168,76,0.18)", border: "1px dashed var(--accent)", color: "var(--accent)", padding: "6px 14px", borderRadius: 6, fontSize: 12, fontWeight: 700, cursor: "pointer" }}
                    >
                      + Add Review
                    </button>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    {(homeGoogleReviews.reviews || []).length === 0 && (
                      <div style={{ fontSize: 12, color: "var(--text2)", fontStyle: "italic" }}>
                        No reviews added yet. Click &ldquo;+ Add Review&rdquo; to add customer testimonials.
                      </div>
                    )}

                    {(homeGoogleReviews.reviews || []).map((rev, rIdx) => (
                      <div key={rev.id || rIdx} style={{ background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 8, padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <span style={{ fontSize: 11, fontWeight: 800, color: "#000", background: "var(--accent)", padding: "2px 8px", borderRadius: 4 }}>
                            Review #{rIdx + 1}
                          </span>
                          <div style={{ display: "flex", gap: 4 }}>
                            <button type="button" onClick={() => moveReview(rIdx, -1)} disabled={rIdx === 0} style={{ background: "none", border: "1px solid var(--border)", color: "#fff", padding: "3px 8px", borderRadius: 4, fontSize: 10, cursor: rIdx === 0 ? "not-allowed" : "pointer", opacity: rIdx === 0 ? 0.35 : 1 }}>▲</button>
                            <button type="button" onClick={() => moveReview(rIdx, 1)} disabled={rIdx === (homeGoogleReviews.reviews || []).length - 1} style={{ background: "none", border: "1px solid var(--border)", color: "#fff", padding: "3px 8px", borderRadius: 4, fontSize: 10, cursor: rIdx === (homeGoogleReviews.reviews || []).length - 1 ? "not-allowed" : "pointer", opacity: rIdx === (homeGoogleReviews.reviews || []).length - 1 ? 0.35 : 1 }}>▼</button>
                            <button type="button" onClick={() => removeReview(rIdx)} style={{ background: "rgba(255,62,108,0.18)", border: "1px solid rgba(255,62,108,0.4)", color: "#ff6b8b", padding: "3px 9px", borderRadius: 4, fontSize: 10, cursor: "pointer" }}>✕ Remove</button>
                          </div>
                        </div>

                        <div style={{ display: "grid", gridTemplateColumns: "1.2fr 80px 1.2fr 100px", gap: 8 }}>
                          <div>
                            <label style={{ display: "block", fontSize: 10, color: "var(--text2)", marginBottom: 3 }}>Customer Name</label>
                            <input type="text" value={rev.authorName || ""} onChange={(e) => updateReview(rIdx, "authorName", e.target.value)} placeholder="e.g. Ayesha Khan" style={{ width: "100%", background: "#14100B", border: "1px solid var(--border)", color: "#fff", padding: 7, borderRadius: 5, fontSize: 12, boxSizing: "border-box" }} />
                          </div>
                          <div>
                            <label style={{ display: "block", fontSize: 10, color: "var(--text2)", marginBottom: 3 }}>Initials</label>
                            <input type="text" maxLength={3} value={rev.initials || ""} onChange={(e) => updateReview(rIdx, "initials", e.target.value)} placeholder="AK" style={{ width: "100%", background: "#14100B", border: "1px solid var(--border)", color: "#fff", padding: 7, borderRadius: 5, fontSize: 12, boxSizing: "border-box" }} />
                          </div>
                          <div>
                            <label style={{ display: "block", fontSize: 10, color: "var(--text2)", marginBottom: 3 }}>City &amp; Date Meta</label>
                            <input type="text" value={rev.meta || ""} onChange={(e) => updateReview(rIdx, "meta", e.target.value)} placeholder="📍 Lahore • 2 weeks ago" style={{ width: "100%", background: "#14100B", border: "1px solid var(--border)", color: "#fff", padding: 7, borderRadius: 5, fontSize: 12, boxSizing: "border-box" }} />
                          </div>
                          <div>
                            <label style={{ display: "block", fontSize: 10, color: "var(--text2)", marginBottom: 3 }}>Rating</label>
                            <select value={rev.rating || 5} onChange={(e) => updateReview(rIdx, "rating", Number(e.target.value))} style={{ width: "100%", background: "#14100B", border: "1px solid var(--border)", color: "#FBBF24", padding: 7, borderRadius: 5, fontSize: 12, boxSizing: "border-box" }}>
                              {[5, 4, 3, 2, 1].map((n) => (
                                <option key={n} value={n}>{"★".repeat(n)}</option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div>
                          <label style={{ display: "block", fontSize: 10, color: "var(--text2)", marginBottom: 3 }}>Review Text</label>
                          <textarea rows={2} value={rev.text || ""} onChange={(e) => updateReview(rIdx, "text", e.target.value)} placeholder="Write customer review..." style={{ width: "100%", background: "#14100B", border: "1px solid var(--border)", color: "#fff", padding: 8, borderRadius: 5, fontSize: 12, boxSizing: "border-box" }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Reviews Section Buttons & Links */}
                <SectionButtonsEditor
                  title="Reviews Section Buttons & Links"
                  buttons={homeGoogleReviews.buttons}
                  onChangeButtons={(btns) => setHomeGoogleReviews({ ...homeGoogleReviews, buttons: btns, buttonsCustomized: true })}
                  align={homeGoogleReviews.buttonAlign || "center"}
                  onChangeAlign={(align) => setHomeGoogleReviews({ ...homeGoogleReviews, buttonAlign: align })}
                />

                <div style={{ marginTop: 10 }}>
                  <button
                    onClick={() => {
                      const cleanReviews = (homeGoogleReviews.reviews || [])
                        .filter((r) => String(r.authorName || "").trim() || String(r.text || "").trim())
                        .map((r, i) => ({
                          id: r.id || `rev_${i}`,
                          authorName: String(r.authorName || "Verified Customer").trim(),
                          initials: String(r.initials || "").trim(),
                          meta: String(r.meta || "").trim(),
                          rating: Number(r.rating) || 5,
                          text: String(r.text || "").trim(),
                          link: String(r.link || "").trim(),
                        }));
                      handleSaveSection(
                        "site_content/home-page/googleReviewsSection",
                        {
                          ...homeGoogleReviews,
                          reviews: cleanReviews,
                          isCustomInitialized: true,
                          buttonsCustomized: true,
                        },
                        "Google Reviews Section"
                      );
                    }}
                    disabled={saving}
                    style={{ background: "var(--accent)", color: "#000", border: "none", padding: "12px 28px", borderRadius: 8, fontWeight: 700, cursor: "pointer" }}
                  >
                    {saving ? "Saving..." : "Save Google Reviews Section"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Sub-Tab 5: Written in Time + Typography Controls (Item #3) */}
          {homeSubTab === "written" && (
            <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 24 }}>
              <h3 style={{ fontSize: 18, color: "var(--accent)", marginBottom: 20 }}>Written in Time (Pen Story) &amp; Typography Settings</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                  <div>
                    <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Eyebrow Tagline</label>
                    <input type="text" value={homeWrittenInTime.eyebrow || ""} onChange={(e) => setHomeWrittenInTime({ ...homeWrittenInTime, eyebrow: e.target.value })} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Heading Title</label>
                    <input type="text" value={homeWrittenInTime.title || ""} onChange={(e) => setHomeWrittenInTime({ ...homeWrittenInTime, title: e.target.value })} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
                  </div>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Story Body Text</label>
                  <textarea value={homeWrittenInTime.body || ""} onChange={(e) => setHomeWrittenInTime({ ...homeWrittenInTime, body: e.target.value })} rows={4} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Signature Text</label>
                  <input type="text" value={homeWrittenInTime.signature || ""} onChange={(e) => setHomeWrittenInTime({ ...homeWrittenInTime, signature: e.target.value })} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
                </div>

                {/* TYPOGRAPHY CONTROLS (NEW — Item #3) */}
                <div style={{ background: "rgba(201, 168, 76, 0.06)", border: "1px solid rgba(201, 168, 76, 0.28)", borderRadius: 10, padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                    <div>
                      <label style={{ fontSize: 13, fontWeight: 700, color: "var(--accent)", display: "block" }}>
                        ✒️ Typography Controls
                      </label>
                      <span style={{ fontSize: 11, color: "var(--text2)" }}>
                        Customize fonts, sizes, weights, colors, and alignment for each part of the Written in Time section.
                      </span>
                    </div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <div style={{ display: "inline-flex", background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 6, overflow: "hidden" }}>
                        {["left", "center", "right"].map((al) => (
                          <button
                            key={al}
                            type="button"
                            onClick={() => updateWrittenTypo("textAlign", al)}
                            style={{
                              background: wt.textAlign === al ? "var(--accent)" : "transparent",
                              color: wt.textAlign === al ? "#000" : "var(--text2)",
                              border: "none",
                              padding: "5px 10px",
                              fontSize: 11,
                              fontWeight: 700,
                              cursor: "pointer",
                              textTransform: "capitalize",
                            }}
                          >
                            {al}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => setHomeWrittenInTime((prev) => ({ ...prev, typography: { ...DEFAULT_WRITTEN_TYPOGRAPHY } }))}
                        style={{ background: "rgba(255,255,255,0.06)", border: "1px solid var(--border)", color: "#fff", padding: "5px 10px", borderRadius: 6, fontSize: 11, cursor: "pointer" }}
                      >
                        ↺ Reset Typography
                      </button>
                    </div>
                  </div>

                  {/* Row 1: Eyebrow */}
                  <div style={{ background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 8, padding: 12 }}>
                    <span style={{ display: "block", fontSize: 11, fontWeight: 700, color: "#fff", marginBottom: 8 }}>Eyebrow Tagline</span>
                    <div style={{ display: "grid", gridTemplateColumns: "1.4fr 100px 100px 110px", gap: 10 }}>
                      <div>
                        <label style={{ display: "block", fontSize: 10, color: "var(--text2)", marginBottom: 3 }}>Font Family</label>
                        <select value={wt.eyebrowFont} onChange={(e) => updateWrittenTypo("eyebrowFont", e.target.value)} style={{ width: "100%", background: "#14100B", border: "1px solid var(--border)", color: "#fff", padding: 7, borderRadius: 5, fontSize: 12 }}>
                          {WRITTEN_FONT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                        </select>
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: 10, color: "var(--text2)", marginBottom: 3 }}>Size (px)</label>
                        <input type="number" min="9" max="32" value={wt.eyebrowSize} onChange={(e) => updateWrittenTypo("eyebrowSize", Number(e.target.value) || 12)} style={{ width: "100%", background: "#14100B", border: "1px solid var(--border)", color: "#fff", padding: 7, borderRadius: 5, fontSize: 12 }} />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: 10, color: "var(--text2)", marginBottom: 3 }}>Tracking</label>
                        <input type="text" value={wt.eyebrowLetterSpacing} onChange={(e) => updateWrittenTypo("eyebrowLetterSpacing", e.target.value)} placeholder="0.15em" style={{ width: "100%", background: "#14100B", border: "1px solid var(--border)", color: "#fff", padding: 7, borderRadius: 5, fontSize: 12 }} />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: 10, color: "var(--text2)", marginBottom: 3 }}>Color</label>
                        <input type="color" value={wt.eyebrowColor || "#B58B5C"} onChange={(e) => updateWrittenTypo("eyebrowColor", e.target.value)} style={{ width: "100%", height: 32, background: "#14100B", border: "1px solid var(--border)", borderRadius: 5, cursor: "pointer" }} />
                      </div>
                    </div>
                  </div>

                  {/* Row 2: Heading Title */}
                  <div style={{ background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 8, padding: 12 }}>
                    <span style={{ display: "block", fontSize: 11, fontWeight: 700, color: "#fff", marginBottom: 8 }}>Main Heading Title</span>
                    <div style={{ display: "grid", gridTemplateColumns: "1.4fr 90px 110px 90px 80px", gap: 10, alignItems: "end" }}>
                      <div>
                        <label style={{ display: "block", fontSize: 10, color: "var(--text2)", marginBottom: 3 }}>Font Family</label>
                        <select value={wt.titleFont} onChange={(e) => updateWrittenTypo("titleFont", e.target.value)} style={{ width: "100%", background: "#14100B", border: "1px solid var(--border)", color: "#fff", padding: 7, borderRadius: 5, fontSize: 12 }}>
                          {WRITTEN_FONT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                        </select>
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: 10, color: "var(--text2)", marginBottom: 3 }}>Size (px)</label>
                        <input type="number" min="24" max="110" value={wt.titleSize} onChange={(e) => updateWrittenTypo("titleSize", Number(e.target.value) || 64)} style={{ width: "100%", background: "#14100B", border: "1px solid var(--border)", color: "#fff", padding: 7, borderRadius: 5, fontSize: 12 }} />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: 10, color: "var(--text2)", marginBottom: 3 }}>Weight</label>
                        <select value={wt.titleWeight || "400"} onChange={(e) => updateWrittenTypo("titleWeight", e.target.value)} style={{ width: "100%", background: "#14100B", border: "1px solid var(--border)", color: "#fff", padding: 7, borderRadius: 5, fontSize: 12 }}>
                          <option value="400">Regular (400)</option>
                          <option value="500">Medium (500)</option>
                          <option value="600">SemiBold (600)</option>
                          <option value="700">Bold (700)</option>
                          <option value="800">ExtraBold (800)</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: 10, color: "var(--text2)", marginBottom: 3 }}>Color</label>
                        <input type="color" value={wt.titleColor || "#B58B5C"} onChange={(e) => updateWrittenTypo("titleColor", e.target.value)} style={{ width: "100%", height: 32, background: "#14100B", border: "1px solid var(--border)", borderRadius: 5, cursor: "pointer" }} />
                      </div>
                      <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "#fff", paddingBottom: 6, cursor: "pointer" }}>
                        <input type="checkbox" checked={!!wt.titleItalic} onChange={(e) => updateWrittenTypo("titleItalic", e.target.checked)} />
                        Italic
                      </label>
                    </div>
                  </div>

                  {/* Row 3: Body Text */}
                  <div style={{ background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 8, padding: 12 }}>
                    <span style={{ display: "block", fontSize: 11, fontWeight: 700, color: "#fff", marginBottom: 8 }}>Story Body Paragraph</span>
                    <div style={{ display: "grid", gridTemplateColumns: "1.4fr 85px 95px 85px 90px 75px", gap: 10, alignItems: "end" }}>
                      <div>
                        <label style={{ display: "block", fontSize: 10, color: "var(--text2)", marginBottom: 3 }}>Font Family</label>
                        <select value={wt.bodyFont} onChange={(e) => updateWrittenTypo("bodyFont", e.target.value)} style={{ width: "100%", background: "#14100B", border: "1px solid var(--border)", color: "#fff", padding: 7, borderRadius: 5, fontSize: 12 }}>
                          {WRITTEN_FONT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                        </select>
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: 10, color: "var(--text2)", marginBottom: 3 }}>Size (px)</label>
                        <input type="number" min="12" max="36" value={wt.bodySize} onChange={(e) => updateWrittenTypo("bodySize", Number(e.target.value) || 19)} style={{ width: "100%", background: "#14100B", border: "1px solid var(--border)", color: "#fff", padding: 7, borderRadius: 5, fontSize: 12 }} />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: 10, color: "var(--text2)", marginBottom: 3 }}>Line Height</label>
                        <input type="number" step="0.1" min="1.1" max="2.6" value={wt.bodyLineHeight} onChange={(e) => updateWrittenTypo("bodyLineHeight", Number(e.target.value) || 1.8)} style={{ width: "100%", background: "#14100B", border: "1px solid var(--border)", color: "#fff", padding: 7, borderRadius: 5, fontSize: 12 }} />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: 10, color: "var(--text2)", marginBottom: 3 }}>Weight</label>
                        <select value={wt.bodyWeight || "400"} onChange={(e) => updateWrittenTypo("bodyWeight", e.target.value)} style={{ width: "100%", background: "#14100B", border: "1px solid var(--border)", color: "#fff", padding: 7, borderRadius: 5, fontSize: 12 }}>
                          <option value="300">Light</option>
                          <option value="400">Regular</option>
                          <option value="500">Medium</option>
                          <option value="600">SemiBold</option>
                          <option value="700">Bold</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: 10, color: "var(--text2)", marginBottom: 3 }}>Color</label>
                        <input type="color" value={wt.bodyColor || "#dfd0c0"} onChange={(e) => updateWrittenTypo("bodyColor", e.target.value)} style={{ width: "100%", height: 32, background: "#14100B", border: "1px solid var(--border)", borderRadius: 5, cursor: "pointer" }} />
                      </div>
                      <label style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "#fff", paddingBottom: 6, cursor: "pointer" }}>
                        <input type="checkbox" checked={!!wt.bodyItalic} onChange={(e) => updateWrittenTypo("bodyItalic", e.target.checked)} />
                        Italic
                      </label>
                    </div>
                  </div>

                  {/* Row 4: Signature */}
                  <div style={{ background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 8, padding: 12 }}>
                    <span style={{ display: "block", fontSize: 11, fontWeight: 700, color: "#fff", marginBottom: 8 }}>Signature</span>
                    <div style={{ display: "grid", gridTemplateColumns: "1.4fr 100px 110px", gap: 10 }}>
                      <div>
                        <label style={{ display: "block", fontSize: 10, color: "var(--text2)", marginBottom: 3 }}>Font Family</label>
                        <select value={wt.signatureFont} onChange={(e) => updateWrittenTypo("signatureFont", e.target.value)} style={{ width: "100%", background: "#14100B", border: "1px solid var(--border)", color: "#fff", padding: 7, borderRadius: 5, fontSize: 12 }}>
                          {WRITTEN_FONT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                        </select>
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: 10, color: "var(--text2)", marginBottom: 3 }}>Size (px)</label>
                        <input type="number" min="16" max="72" value={wt.signatureSize} onChange={(e) => updateWrittenTypo("signatureSize", Number(e.target.value) || 32)} style={{ width: "100%", background: "#14100B", border: "1px solid var(--border)", color: "#fff", padding: 7, borderRadius: 5, fontSize: 12 }} />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: 10, color: "var(--text2)", marginBottom: 3 }}>Color</label>
                        <input type="color" value={wt.signatureColor || "#b58b5c"} onChange={(e) => updateWrittenTypo("signatureColor", e.target.value)} style={{ width: "100%", height: 32, background: "#14100B", border: "1px solid var(--border)", borderRadius: 5, cursor: "pointer" }} />
                      </div>
                    </div>
                  </div>

                  {/* Live Typography Preview */}
                  <div
                    style={{
                      background: "linear-gradient(135deg, #1b150f 0%, #0e0b08 100%)",
                      border: "1px solid rgba(201,168,76,0.25)",
                      borderRadius: 10,
                      padding: "22px 24px",
                      textAlign: wt.textAlign || "left",
                    }}
                  >
                    <div style={{ fontSize: 10, textTransform: "uppercase", color: "var(--text2)", marginBottom: 10, opacity: 0.7 }}>
                      Live Typography Preview
                    </div>
                    <div
                      style={{
                        fontFamily: wt.eyebrowFont,
                        fontSize: `${wt.eyebrowSize}px`,
                        color: wt.eyebrowColor,
                        letterSpacing: wt.eyebrowLetterSpacing,
                        textTransform: "uppercase",
                        marginBottom: 8,
                      }}
                    >
                      {homeWrittenInTime.eyebrow || "Preserving Memories"}
                    </div>
                    <div
                      style={{
                        fontFamily: wt.titleFont,
                        fontSize: `${Math.min(wt.titleSize, 56)}px`,
                        fontWeight: wt.titleWeight,
                        fontStyle: wt.titleItalic ? "italic" : "normal",
                        color: wt.titleColor,
                        lineHeight: 1.2,
                        marginBottom: 10,
                      }}
                    >
                      {homeWrittenInTime.title || "Written in Time"}
                    </div>
                    <p
                      style={{
                        fontFamily: wt.bodyFont,
                        fontSize: `${wt.bodySize}px`,
                        fontWeight: wt.bodyWeight,
                        fontStyle: wt.bodyItalic ? "italic" : "normal",
                        lineHeight: wt.bodyLineHeight,
                        color: wt.bodyColor,
                        margin: "0 0 12px 0",
                      }}
                    >
                      {homeWrittenInTime.body}
                    </p>
                    <div
                      style={{
                        fontFamily: wt.signatureFont,
                        fontSize: `${wt.signatureSize}px`,
                        color: wt.signatureColor,
                      }}
                    >
                      {homeWrittenInTime.signature || "Yaadein Art Studio"}
                    </div>
                  </div>
                </div>

                {/* Written in Time Buttons & Links */}
                <SectionButtonsEditor
                  title="Written in Time Buttons & Links (Optional)"
                  buttons={homeWrittenInTime.buttons}
                  onChangeButtons={(btns) => setHomeWrittenInTime({ ...homeWrittenInTime, buttons: btns, buttonsCustomized: true })}
                  align={homeWrittenInTime.buttonAlign || "left"}
                  onChangeAlign={(align) => setHomeWrittenInTime({ ...homeWrittenInTime, buttonAlign: align })}
                />

                <div style={{ marginTop: 6 }}>
                  <button
                    onClick={() => handleSaveSection("site_content/home-page/writtenInTimeSection", { ...homeWrittenInTime, buttonsCustomized: true }, "Written in Time Section")}
                    disabled={saving}
                    style={{ background: "var(--accent)", color: "#000", border: "none", padding: "12px 28px", borderRadius: 8, fontWeight: 700, cursor: "pointer" }}
                  >
                    {saving ? "Saving..." : "Save Written in Time Section"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Sub-Tab 6: Services Overview + Frame/Photo Picker + Consistent Light Switch (Item #4 & #6) */}
          {homeSubTab === "services" && (
            <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 24 }}>
              <h3 style={{ fontSize: 18, color: "var(--accent)", marginBottom: 20 }}>Homepage Services Overview Section Settings</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr 1fr", gap: 16 }}>
                  <div>
                    <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Section Eyebrow</label>
                    <input type="text" value={homeServicesSection.eyebrow || ""} onChange={(e) => setHomeServicesSection({ ...homeServicesSection, eyebrow: e.target.value })} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Section Title</label>
                    <input type="text" value={homeServicesSection.title || ""} onChange={(e) => setHomeServicesSection({ ...homeServicesSection, title: e.target.value })} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Light Switch Label Text</label>
                    <input type="text" value={homeServicesSection.lightSwitchText || ""} onChange={(e) => setHomeServicesSection({ ...homeServicesSection, lightSwitchText: e.target.value })} placeholder="Light Switch" style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
                  </div>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Section Body</label>
                  <textarea value={homeServicesSection.body || ""} onChange={(e) => setHomeServicesSection({ ...homeServicesSection, body: e.target.value })} rows={3} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
                </div>

                {/* Frame & Inner Photo Picker (NEW — Item #4) */}
                <FramePhotoPicker
                  sectionLabel="Services Section Visual"
                  frames={catalogFrames}
                  frameImageUrl={homeServicesSection.frameImageUrl}
                  photoUrl={homeServicesSection.photoUrl}
                  onChangeFrame={(url) => setHomeServicesSection((prev) => ({ ...prev, frameImageUrl: url }))}
                  onChangePhoto={(url) => setHomeServicesSection((prev) => ({ ...prev, photoUrl: url }))}
                />

                {/* 3 Bullet Features */}
                <div style={{ background: "var(--surface2)", padding: 16, borderRadius: 8 }}>
                  <h4 style={{ fontSize: 14, color: "#fff", marginBottom: 12 }}>Feature Bullet 1</h4>
                  <input type="text" placeholder="Title" value={homeServicesSection.feature1Title || ""} onChange={(e) => setHomeServicesSection({ ...homeServicesSection, feature1Title: e.target.value })} style={{ width: "100%", background: "var(--surface3)", border: "1px solid var(--border)", color: "#fff", padding: 8, borderRadius: 4, marginBottom: 8 }} />
                  <input type="text" placeholder="Description" value={homeServicesSection.feature1Desc || ""} onChange={(e) => setHomeServicesSection({ ...homeServicesSection, feature1Desc: e.target.value })} style={{ width: "100%", background: "var(--surface3)", border: "1px solid var(--border)", color: "#fff", padding: 8, borderRadius: 4 }} />
                </div>

                <div style={{ background: "var(--surface2)", padding: 16, borderRadius: 8 }}>
                  <h4 style={{ fontSize: 14, color: "#fff", marginBottom: 12 }}>Feature Bullet 2</h4>
                  <input type="text" placeholder="Title" value={homeServicesSection.feature2Title || ""} onChange={(e) => setHomeServicesSection({ ...homeServicesSection, feature2Title: e.target.value })} style={{ width: "100%", background: "var(--surface3)", border: "1px solid var(--border)", color: "#fff", padding: 8, borderRadius: 4, marginBottom: 8 }} />
                  <input type="text" placeholder="Description" value={homeServicesSection.feature2Desc || ""} onChange={(e) => setHomeServicesSection({ ...homeServicesSection, feature2Desc: e.target.value })} style={{ width: "100%", background: "var(--surface3)", border: "1px solid var(--border)", color: "#fff", padding: 8, borderRadius: 4 }} />
                </div>

                <div style={{ background: "var(--surface2)", padding: 16, borderRadius: 8 }}>
                  <h4 style={{ fontSize: 14, color: "#fff", marginBottom: 12 }}>Feature Bullet 3</h4>
                  <input type="text" placeholder="Title" value={homeServicesSection.feature3Title || ""} onChange={(e) => setHomeServicesSection({ ...homeServicesSection, feature3Title: e.target.value })} style={{ width: "100%", background: "var(--surface3)", border: "1px solid var(--border)", color: "#fff", padding: 8, borderRadius: 4, marginBottom: 8 }} />
                  <input type="text" placeholder="Description" value={homeServicesSection.feature3Desc || ""} onChange={(e) => setHomeServicesSection({ ...homeServicesSection, feature3Desc: e.target.value })} style={{ width: "100%", background: "var(--surface3)", border: "1px solid var(--border)", color: "#fff", padding: 8, borderRadius: 4 }} />
                </div>

                {/* Section Buttons & Links */}
                <SectionButtonsEditor
                  title="Services Overview Buttons & Links"
                  buttons={homeServicesSection.buttons}
                  onChangeButtons={(btns) => setHomeServicesSection({ ...homeServicesSection, buttons: btns, buttonsCustomized: true })}
                  align={homeServicesSection.buttonAlign || "left"}
                  onChangeAlign={(align) => setHomeServicesSection({ ...homeServicesSection, buttonAlign: align })}
                  placement={homeServicesSection.buttonPlacement || "bottom"}
                  onChangePlacement={(p) => setHomeServicesSection({ ...homeServicesSection, buttonPlacement: p })}
                  placementOptions={[
                    { value: "bottom", label: "Below Feature Bullets" },
                    { value: "above-bullets", label: "Above Feature Bullets" },
                  ]}
                />

                <div style={{ marginTop: 10 }}>
                  <button
                    onClick={() => {
                      const first = (homeServicesSection.buttons || [])[0];
                      handleSaveSection(
                        "site_content/home-page/servicesSection",
                        {
                          ...homeServicesSection,
                          buttonText: first?.label || homeServicesSection.buttonText || "",
                          buttonLink: first?.url || homeServicesSection.buttonLink || "",
                          buttonsCustomized: true,
                        },
                        "Services Overview Section"
                      );
                    }}
                    disabled={saving}
                    style={{ background: "var(--accent)", color: "#000", border: "none", padding: "12px 28px", borderRadius: 8, fontWeight: 700, cursor: "pointer" }}
                  >
                    {saving ? "Saving..." : "Save Services Overview Section"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Sub-Tab 7: Instagram & Social Feed (NEW — Item #5, synced with /admin/dashboard/reels) */}
          {homeSubTab === "social" && (
            <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 24 }}>
              <SocialFeedEditor embedded={true} />
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CATALOG PAGE */}
      {activeTab === "catalog" && (
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 24 }}>
          <h3 style={{ fontSize: 18, color: "var(--accent)", marginBottom: 20 }}>Catalog Page Title &amp; Subtitle Settings</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Banner Title</label>
              <input type="text" value={catalogPage.bannerTitle || ""} onChange={(e) => setCatalogPage({ ...catalogPage, bannerTitle: e.target.value })} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
            </div>

            <div>
              <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Banner Subtitle Description</label>
              <textarea value={catalogPage.bannerSubtitle || ""} onChange={(e) => setCatalogPage({ ...catalogPage, bannerSubtitle: e.target.value })} rows={3} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
            </div>

            <div style={{ marginTop: 10 }}>
              <button onClick={() => handleSaveSection("site_content/catalog-page", catalogPage, "Catalog Page Content")} disabled={saving} style={{ background: "var(--accent)", color: "#000", border: "none", padding: "12px 28px", borderRadius: 8, fontWeight: 700, cursor: "pointer" }}>
                {saving ? "Saving..." : "Save Catalog Page Content"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: SERVICES PAGE */}
      {activeTab === "services" && (
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 24 }}>
          <h3 style={{ fontSize: 18, color: "var(--accent)", marginBottom: 20 }}>Main Services Page (/services) Header Settings</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Hero Title</label>
              <input type="text" value={servicesPage.heroTitle || ""} onChange={(e) => setServicesPage({ ...servicesPage, heroTitle: e.target.value })} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
            </div>

            <div>
              <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Hero Subtitle</label>
              <textarea value={servicesPage.heroSubtitle || ""} onChange={(e) => setServicesPage({ ...servicesPage, heroSubtitle: e.target.value })} rows={2} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
            </div>

            <div style={{ marginTop: 10 }}>
              <button onClick={() => handleSaveSection("site_content/services-page", servicesPage, "Services Page Content")} disabled={saving} style={{ background: "var(--accent)", color: "#000", border: "none", padding: "12px 28px", borderRadius: 8, fontWeight: 700, cursor: "pointer" }}>
                {saving ? "Saving..." : "Save Services Page Content"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: TRACK ORDER PAGE */}
      {activeTab === "track" && (
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 24 }}>
          <h3 style={{ fontSize: 18, color: "var(--accent)", marginBottom: 20 }}>Track Order Page (/track-order) Settings</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Main Heading</label>
              <input type="text" value={trackPage.title || ""} onChange={(e) => setTrackPage({ ...trackPage, title: e.target.value })} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
            </div>

            <div>
              <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Instruction Subtitle</label>
              <textarea value={trackPage.subtitle || ""} onChange={(e) => setTrackPage({ ...trackPage, subtitle: e.target.value })} rows={2} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Search Box Placeholder</label>
                <input type="text" value={trackPage.inputPlaceholder || ""} onChange={(e) => setTrackPage({ ...trackPage, inputPlaceholder: e.target.value })} placeholder="Enter Reference ID (e.g. YAADEIN-XXXXXX)" style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Search Button Label</label>
                <input type="text" value={trackPage.buttonText || ""} onChange={(e) => setTrackPage({ ...trackPage, buttonText: e.target.value })} placeholder="Track Status" style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
              </div>
            </div>

            <div style={{ marginTop: 10 }}>
              <button onClick={() => handleSaveSection("site_content/track-page", trackPage, "Track Order Page Settings")} disabled={saving} style={{ background: "var(--accent)", color: "#000", border: "none", padding: "12px 28px", borderRadius: 8, fontWeight: 700, cursor: "pointer" }}>
                {saving ? "Saving..." : "Save Track Order Settings"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: CONTACT PAGE */}
      {activeTab === "contact" && (
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 24 }}>
          <h3 style={{ fontSize: 18, color: "var(--accent)", marginBottom: 20 }}>Contact Page (/contact) Settings</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Heading Title</label>
              <input type="text" value={contactPage.title || ""} onChange={(e) => setContactPage({ ...contactPage, title: e.target.value })} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
            </div>

            <div>
              <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Subtitle Description</label>
              <textarea value={contactPage.subtitle || ""} onChange={(e) => setContactPage({ ...contactPage, subtitle: e.target.value })} rows={2} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Address Line 1</label>
                <input type="text" value={contactPage.addressLine1 || ""} onChange={(e) => setContactPage({ ...contactPage, addressLine1: e.target.value })} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Address Line 2 (City / Country)</label>
                <input type="text" value={contactPage.addressLine2 || ""} onChange={(e) => setContactPage({ ...contactPage, addressLine2: e.target.value })} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Phone (leave empty to hide)</label>
                <input type="text" value={contactPage.phone1 || ""} onChange={(e) => setContactPage({ ...contactPage, phone1: e.target.value })} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Email</label>
                <input type="text" value={contactPage.email || ""} onChange={(e) => setContactPage({ ...contactPage, email: e.target.value })} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 120px", gap: 16 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Map Latitude</label>
                <input type="text" value={contactPage.mapLat || ""} onChange={(e) => setContactPage({ ...contactPage, mapLat: e.target.value })} placeholder="e.g. 24.9204" style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Map Longitude</label>
                <input type="text" value={contactPage.mapLng || ""} onChange={(e) => setContactPage({ ...contactPage, mapLng: e.target.value })} placeholder="e.g. 67.1300" style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Zoom</label>
                <input type="text" value={contactPage.mapZoom || ""} onChange={(e) => setContactPage({ ...contactPage, mapZoom: e.target.value })} placeholder="15" style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
              </div>
            </div>

            <div>
              <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Google Maps Embed URL (optional override)</label>
              <input
                type="text"
                value={contactPage.mapEmbedUrl || ""}
                onChange={(e) => setContactPage({ ...contactPage, mapEmbedUrl: e.target.value })}
                placeholder="Paste Google Maps Embed HTML (<iframe>), Embed URL, full Maps URL, coordinates, or address"
                style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }}
              />
              <p style={{ fontSize: 11, color: "var(--text2)", opacity: 0.78, marginTop: 6, lineHeight: 1.5 }}>
                Supports: Google Maps <strong>Share → Embed a map</strong> HTML (<code>&lt;iframe ...&gt;</code>), direct embed URLs, standard browser Google Maps URLs, <code>lat, lng</code> coordinates, or a street address. Leave blank to use the Latitude &amp; Longitude above.
              </p>

              {(() => {
                const resolvedMap = resolveGoogleMapsEmbed(
                  contactPage.mapEmbedUrl,
                  contactPage.mapLat,
                  contactPage.mapLng,
                  contactPage.mapZoom
                );
                return (
                  <div style={{ marginTop: 12 }}>
                    {resolvedMap.warning && (
                      <div style={{ background: "rgba(255, 175, 56, 0.12)", border: "1px solid rgba(255, 175, 56, 0.4)", color: "#FFAF38", padding: "10px 12px", borderRadius: 8, fontSize: 12, lineHeight: 1.5, marginBottom: 10 }}>
                        ⚠️ {resolvedMap.warning}
                      </div>
                    )}
                    <div style={{ fontSize: 10.5, color: "var(--text2)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>
                      Live Map Preview
                    </div>
                    <div style={{ width: "100%", height: 220, borderRadius: 10, overflow: "hidden", border: "1px solid var(--border)", background: "#0A0806" }}>
                      <iframe
                        src={resolvedMap.src}
                        title="Google Maps Preview"
                        style={{ width: "100%", height: "100%", border: 0 }}
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                      />
                    </div>
                  </div>
                );
              })()}
            </div>

            <div>
              <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Working Hours String</label>
              <input type="text" value={contactPage.workingHours || ""} onChange={(e) => setContactPage({ ...contactPage, workingHours: e.target.value })} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
            </div>

            <div style={{ marginTop: 10 }}>
              <button onClick={() => handleSaveSection("site_content/contact-page", contactPage, "Contact Page Settings")} disabled={saving} style={{ background: "var(--accent)", color: "#000", border: "none", padding: "12px 28px", borderRadius: 8, fontWeight: 700, cursor: "pointer" }}>
                {saving ? "Saving..." : "Save Contact Page Settings"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: PRIVACY POLICY */}
      {activeTab === "privacy" && (
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 24 }}>
          <h3 style={{ fontSize: 18, color: "var(--accent)", marginBottom: 14 }}>Privacy Policy Editor (/privacy-policy)</h3>
          <div style={{ marginBottom: 14, maxWidth: 360 }}>
            <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Last Updated Label</label>
            <input
              type="text"
              value={privacyLastUpdated}
              onChange={(e) => setPrivacyLastUpdated(e.target.value)}
              placeholder="Last updated: December 2026"
              style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 9, borderRadius: 6, fontSize: 13 }}
            />
          </div>
          <RichTextEditor
            key="privacy-policy-editor"
            value={privacyContent}
            onChange={setPrivacyContent}
            placeholder="Write your Privacy Policy with headings, font sizes, lists, links..."
            defaultTemplate={DEFAULT_PRIVACY_TEMPLATE}
          />
          <div style={{ marginTop: 16 }}>
            <button
              onClick={() => handleSaveSection("site_content/privacy-policy-page", { title: "Privacy Policy", lastUpdated: privacyLastUpdated, content: privacyContent }, "Privacy Policy")}
              disabled={saving}
              style={{ background: "var(--accent)", color: "#000", border: "none", padding: "12px 28px", borderRadius: 8, fontWeight: 700, cursor: "pointer" }}
            >
              {saving ? "Saving..." : "Save Privacy Policy"}
            </button>
          </div>
        </div>
      )}

      {/* TAB 7: REFUND POLICY */}
      {activeTab === "refund" && (
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 24 }}>
          <h3 style={{ fontSize: 18, color: "var(--accent)", marginBottom: 14 }}>Refund Policy Editor (/refund-policy)</h3>
          <div style={{ marginBottom: 14, maxWidth: 360 }}>
            <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Last Updated Label</label>
            <input
              type="text"
              value={refundLastUpdated}
              onChange={(e) => setRefundLastUpdated(e.target.value)}
              placeholder="Last updated: December 2026"
              style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 9, borderRadius: 6, fontSize: 13 }}
            />
          </div>
          <RichTextEditor
            key="refund-policy-editor"
            value={refundContent}
            onChange={setRefundContent}
            placeholder="Write your Refund Policy with headings, font sizes, lists, links..."
            defaultTemplate={DEFAULT_REFUND_TEMPLATE}
          />
          <div style={{ marginTop: 16 }}>
            <button
              onClick={() => handleSaveSection("site_content/refund-policy-page", { title: "Refund Policy", lastUpdated: refundLastUpdated, content: refundContent }, "Refund Policy")}
              disabled={saving}
              style={{ background: "var(--accent)", color: "#000", border: "none", padding: "12px 28px", borderRadius: 8, fontWeight: 700, cursor: "pointer" }}
            >
              {saving ? "Saving..." : "Save Refund Policy"}
            </button>
          </div>
        </div>
      )}

      {/* TAB 8: TERMS & CONDITIONS */}
      {activeTab === "terms" && (
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 24 }}>
          <h3 style={{ fontSize: 18, color: "var(--accent)", marginBottom: 14 }}>Terms &amp; Conditions Editor (/terms-and-conditions)</h3>
          <div style={{ marginBottom: 14, maxWidth: 360 }}>
            <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Last Updated Label</label>
            <input
              type="text"
              value={termsLastUpdated}
              onChange={(e) => setTermsLastUpdated(e.target.value)}
              placeholder="Last updated: December 2026"
              style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 9, borderRadius: 6, fontSize: 13 }}
            />
          </div>
          <RichTextEditor
            key="terms-policy-editor"
            value={termsContent}
            onChange={setTermsContent}
            placeholder="Write your Terms & Conditions with headings, font sizes, lists, links..."
            defaultTemplate={DEFAULT_TERMS_TEMPLATE}
          />
          <div style={{ marginTop: 16 }}>
            <button
              onClick={() => handleSaveSection("site_content/terms-page", { title: "Terms & Conditions", lastUpdated: termsLastUpdated, content: termsContent }, "Terms & Conditions")}
              disabled={saving}
              style={{ background: "var(--accent)", color: "#000", border: "none", padding: "12px 28px", borderRadius: 8, fontWeight: 700, cursor: "pointer" }}
            >
              {saving ? "Saving..." : "Save Terms & Conditions"}
            </button>
          </div>
        </div>
      )}

      {/* TAB 9: HEADER & FOOTER */}
      {activeTab === "footer" && (() => {
        const navPageGroups = [
          { group: "Page Builder Pages", items: customBuilderPages },
          { group: "Catalog Collections", items: catalogCategories },
          { group: "Services", items: cmsServicesList },
          { group: "Built-in Pages", items: BUILTIN_PAGE_OPTIONS },
        ];
        return (
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 24 }}>
          <h3 style={{ fontSize: 18, color: "var(--accent)", marginBottom: 20 }}>Navigation Bar &amp; Footer Manager</h3>

          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <BrandLogoEditor
              navigation={navigation}
              onChange={(patch) => setNavigation((prev) => ({ ...prev, ...patch }))}
            />

            <div style={{ height: 1, background: "var(--border)" }} />

            {/* Top Navigation Bar + Nested Tabs */}
            <NavMenuEditor
              links={navigation.headerLinks}
              pageGroups={navPageGroups}
              onChange={(headerLinks) => setNavigation({ ...navigation, headerLinks, headerLinksCustomized: true })}
            />

            <div style={{ height: 1, background: "var(--border)" }} />

            <h4 style={{ fontSize: 15, color: "var(--accent)", margin: 0 }}>Footer Brand Info &amp; Link Columns</h4>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Support Email</label>
                <input type="text" value={navigation.supportEmail || ""} onChange={(e) => setNavigation({ ...navigation, supportEmail: e.target.value })} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Copyright Line</label>
                <input type="text" value={navigation.copyrightText || ""} onChange={(e) => setNavigation({ ...navigation, copyrightText: e.target.value })} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
              </div>
            </div>

            <div>
              <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Footer Tagline Text</label>
              <textarea value={navigation.tagline || ""} onChange={(e) => setNavigation({ ...navigation, tagline: e.target.value })} rows={2} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Studio Working Hours</label>
                <input type="text" value={navigation.studioHours || ""} onChange={(e) => setNavigation({ ...navigation, studioHours: e.target.value })} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Workshop Location</label>
                <input type="text" value={navigation.location || ""} onChange={(e) => setNavigation({ ...navigation, location: e.target.value })} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Developer LinkedIn URL</label>
                <input type="text" value={navigation.developerLink || ""} onChange={(e) => setNavigation({ ...navigation, developerLink: e.target.value })} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", color: "#fff", padding: 10, borderRadius: 6 }} />
              </div>
            </div>

            <FooterLinksListEditor
              title="Footer Column 1 — Heading & Links"
              columnTitle={navigation.exploreTitle || "Explore"}
              onColumnTitleChange={(val) => setNavigation({ ...navigation, exploreTitle: val })}
              links={navigation.exploreLinks}
              pageGroups={navPageGroups}
              onChange={(links) => setNavigation({ ...navigation, exploreLinks: links, linksCustomized: true })}
            />

            <FooterLinksListEditor
              title="Footer Column 2 — Heading & Links"
              columnTitle={navigation.policyTitle || "Policies"}
              onColumnTitleChange={(val) => setNavigation({ ...navigation, policyTitle: val })}
              links={navigation.policyLinks}
              pageGroups={navPageGroups}
              onChange={(links) => setNavigation({ ...navigation, policyLinks: links, linksCustomized: true })}
            />

            <FooterLinksListEditor
              title="Footer Column 3 — Social Heading & Links"
              columnTitle={navigation.studioTitle || "Studio Info & Social"}
              onColumnTitleChange={(val) => setNavigation({ ...navigation, studioTitle: val })}
              links={navigation.socialLinks}
              pageGroups={navPageGroups}
              onChange={(links) => setNavigation({ ...navigation, socialLinks: links, linksCustomized: true })}
            />

            <div style={{ marginTop: 10 }}>
              <button
                onClick={() => handleSaveSection("site_content/navigation", { ...navigation, headerLinksCustomized: true, linksCustomized: true }, "Navigation Bar & Footer")}
                disabled={saving}
                style={{ background: "var(--accent)", color: "#000", border: "none", padding: "12px 28px", borderRadius: 8, fontWeight: 700, cursor: "pointer" }}
              >
                {saving ? "Saving..." : "Save Navigation Bar & Footer"}
              </button>
            </div>
          </div>
        </div>
        );
      })()}
    </div>
  );
}
