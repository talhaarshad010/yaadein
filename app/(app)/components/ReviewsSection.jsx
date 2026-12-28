"use client";

import { useState, useEffect, useMemo } from "react";
import SectionButtons, { normalizeButtons } from "./SectionButtons";

export const DEFAULT_REVIEWS = [
  {
    id: "rev_1",
    authorName: "Ayesha Khan",
    initials: "AK",
    meta: "📍 Lahore • 2 weeks ago",
    rating: 5,
    text: "Mashallah bohot hi pyari framing hui hai! Wood quality and finishing bilkul premium hai. Museum glass ki waja se reflection bilkul nahi aati. Delivery bhi bohot safe packing mein mili. Highly recommended!",
  },
  {
    id: "rev_2",
    authorName: "Hassan Ali",
    initials: "HA",
    meta: "📍 Islamabad • 1 month ago",
    rating: 5,
    text: "Bhai Nikkah Nama frame karwaya tha Yaadein se, subah order dia aur exact timing pe deliver hua. Frame ki finishing aur border detail dekh kar ghar wale bohot khush hue. JazakAllah!",
  },
  {
    id: "rev_3",
    authorName: "Sara Malik",
    initials: "SM",
    meta: "📍 Karachi • 3 weeks ago",
    rating: 5,
    text: "Honestly image quality and frame texture expectation se bhi zyada ache nikle. Canvas print ka color reproduction aur gold leaf finishing zabardast hai. Must try service!",
  },
  {
    id: "rev_4",
    authorName: "Omar Ahmed",
    initials: "OA",
    meta: "📍 Rawalpindi • 5 days ago",
    rating: 5,
    text: "Packing bohot secure thi, bubble wrap aur wooden corners k sath frames aye bilkul safe. Wall pe lagane k baad lounge ka look hi change ho gaya hai. Keep it up!",
  },
  {
    id: "rev_5",
    authorName: "Fatima Zahra",
    initials: "FZ",
    meta: "📍 Faisalabad • 2 months ago",
    rating: 5,
    text: "Custom size frame ka order dia tha, exact dimensions aur high quality museum glass k sath mila. Customer service bhi bohot cooperative thi. Thanks Yaadein team!",
  },
  {
    id: "rev_6",
    authorName: "Bilal Iqbal",
    initials: "BI",
    meta: "📍 Multan • 1 week ago",
    rating: 5,
    text: "Family portrait frame karwaya tha, solid wood frame ka weight aur feel bohot solid hai. Finishing super clean hai. Inshallah dobara bhi zaroor order karunga.",
  },
];

export const DEFAULT_GOOGLE_REVIEWS_DATA = {
  tagline: "",
  title: "What Our Clients Say",
  subtitle: "Real reviews from our verified customers on Google. Every frame tells a story — here's what they have to say.",
  averageScore: "4.9",
  totalReviewsText: "Based on 127 Google Reviews",
  googleReviewUrl: "https://g.page/r/yaadein-art-studio/review",
  showSummaryBar: true,
  ctaText: "⭐ View All Reviews on Google Profile ↗",
  ctaLink: "https://g.page/r/yaadein-art-studio/review",
  buttonAlign: "center",
  buttons: [
    {
      id: "btn_google_reviews",
      label: "⭐ View All Reviews on Google Profile ↗",
      url: "https://g.page/r/yaadein-art-studio/review",
      style: "outline",
      openInNewTab: true,
    },
  ],
  reviews: DEFAULT_REVIEWS,
  isCustomInitialized: false,
};

export function normalizeReviewsList(raw, isCustomInitialized = false) {
  if (raw !== undefined && raw !== null) {
    const arr = Array.isArray(raw) ? raw : Object.values(raw);
    const cleaned = arr
      .filter((r) => r && typeof r === "object" && (r.authorName || r.text))
      .map((r, i) => {
        const name = String(r.authorName || "Verified Customer").trim();
        const derivedInitials = name
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 2)
          .map((w) => w[0].toUpperCase())
          .join("") || "Y";
        return {
          id: r.id || `rev_${i}`,
          authorName: name,
          initials: String(r.initials || derivedInitials).trim().slice(0, 3),
          meta: String(r.meta || "Verified Customer").trim(),
          rating: Math.min(5, Math.max(1, parseInt(r.rating, 10) || 5)),
          text: String(r.text || "").trim(),
          link: String(r.link || "").trim(),
        };
      });
    if (cleaned.length > 0 || isCustomInitialized) return cleaned;
  }
  return isCustomInitialized ? [] : DEFAULT_REVIEWS;
}

export default function ReviewsSection({
  data = null,
  fallbackReviewUrl = "https://g.page/r/yaadein-art-studio/review",
  showBackdrop = true,
  embedded = false,
}) {
  const cfg = data || {};
  const title = cfg.title || DEFAULT_GOOGLE_REVIEWS_DATA.title;
  const tagline = cfg.tagline || "";
  const subtitle = cfg.subtitle || DEFAULT_GOOGLE_REVIEWS_DATA.subtitle;
  const averageScore = cfg.averageScore || DEFAULT_GOOGLE_REVIEWS_DATA.averageScore;
  const totalReviewsText = cfg.totalReviewsText || DEFAULT_GOOGLE_REVIEWS_DATA.totalReviewsText;
  const showSummaryBar = cfg.showSummaryBar !== false;
  const profileUrl = cfg.googleReviewUrl || cfg.ctaLink || fallbackReviewUrl || DEFAULT_GOOGLE_REVIEWS_DATA.googleReviewUrl;

  const reviews = useMemo(
    () => normalizeReviewsList(cfg.reviews, !!cfg.isCustomInitialized),
    [cfg.reviews, cfg.isCustomInitialized]
  );

  // Group into desktop slides of 3
  const desktopSlides = useMemo(() => {
    const chunks = [];
    for (let i = 0; i < reviews.length; i += 3) {
      chunks.push(reviews.slice(i, i + 3));
    }
    return chunks;
  }, [reviews]);

  const [currentReviewSlide, setCurrentReviewSlide] = useState(0);
  const [mobileReviewIndex, setMobileReviewIndex] = useState(0);

  const desktopSlideCount = Math.max(1, desktopSlides.length);
  const mobileSlideCount = Math.max(1, reviews.length);

  // Keep indices in bounds if reviews count changes
  useEffect(() => {
    setCurrentReviewSlide((prev) => (prev >= desktopSlideCount ? 0 : prev));
  }, [desktopSlideCount]);

  useEffect(() => {
    setMobileReviewIndex((prev) => (prev >= mobileSlideCount ? 0 : prev));
  }, [mobileSlideCount]);

  // Auto-play desktop carousel
  useEffect(() => {
    if (embedded || desktopSlideCount < 2) return;
    const timer = setInterval(() => {
      setCurrentReviewSlide((prev) => (prev + 1) % desktopSlideCount);
    }, 7000);
    return () => clearInterval(timer);
  }, [desktopSlideCount, embedded]);

  // Auto-play mobile carousel
  useEffect(() => {
    if (embedded || mobileSlideCount < 2) return;
    const timer = setInterval(() => {
      setMobileReviewIndex((prev) => (prev + 1) % mobileSlideCount);
    }, 7000);
    return () => clearInterval(timer);
  }, [mobileSlideCount, embedded]);

  // Resolve configurable CTA buttons
  const resolvedButtons = useMemo(() => {
    if (cfg.buttonsCustomized) {
      return normalizeButtons(cfg.buttons, []);
    }
    const explicit = normalizeButtons(cfg.buttons, []);
    if (explicit.length > 0) return explicit;
    return [
      {
        id: "btn_google_reviews",
        label: cfg.ctaText || DEFAULT_GOOGLE_REVIEWS_DATA.ctaText,
        url: cfg.ctaLink || profileUrl,
        style: "outline",
        openInNewTab: true,
      },
    ];
  }, [cfg.buttons, cfg.buttonsCustomized, cfg.ctaText, cfg.ctaLink, profileUrl]);

  const buttonAlign = cfg.buttonAlign || "center";

  const renderCard = (rev, key) => {
    const href = rev.link || profileUrl;
    const stars = "★".repeat(rev.rating) + "☆".repeat(5 - rev.rating);
    return (
      <a
        key={key}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="rv-card"
      >
        <div>
          <div className="rv-card-header">
            <div className="rv-avatar">{rev.initials}</div>
            <div className="rv-author-info">
              <span className="rv-author-name">{rev.authorName}</span>
              <span className="rv-author-meta">{rev.meta}</span>
            </div>
          </div>
          <div className="rv-stars-row" style={{ marginTop: 6 }}>{stars}</div>
          <p className="rv-text" style={{ marginTop: 6 }}>{rev.text}</p>
        </div>
      </a>
    );
  };

  return (
    <section className="rv-section" id="reviews">
      <style dangerouslySetInnerHTML={{
        __html: `
        .rv-section {
          padding: 100px 40px;
          background: #090706;
          border-top: 2px solid #1C0F07;
          position: relative;
          overflow: hidden;
        }
        .rv-container {
          max-width: 1200px;
          margin: 0 auto;
          position: relative;
          z-index: 3;
        }
        .rv-header {
          text-align: center;
          margin-bottom: 16px;
        }
        .rv-tagline {
          font-family: var(--font-typewriter, monospace);
          font-size: 12px;
          color: var(--accent, #B58B5C);
          letter-spacing: 0.15em;
          text-transform: uppercase;
          margin-bottom: 10px;
        }
        .rv-title {
          font-family: var(--font-display, inherit);
          font-size: clamp(32px, 4.5vw, 48px);
          font-weight: 800;
          color: var(--text, #F4EFE6);
          letter-spacing: -0.01em;
          line-height: 1.2;
          margin: 0;
        }
        .rv-subtitle {
          font-family: var(--font-serif, inherit);
          font-size: 15px;
          color: var(--text2, #C5B6A5);
          line-height: 1.6;
          max-width: 540px;
          margin: 14px auto 0;
        }
        .rv-summary-bar {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 20px;
          margin: 32px auto 48px;
          padding: 20px 32px;
          background: rgba(20, 17, 14, 0.6);
          border: 1.5px solid rgba(212, 175, 55, 0.2);
          border-radius: var(--radius, 20px);
          max-width: 520px;
        }
        .rv-google-icon { font-size: 32px; }
        .rv-avg-score {
          font-family: var(--font-display, inherit);
          font-size: 42px;
          font-weight: 700;
          color: var(--accent, #B58B5C);
          line-height: 1;
        }
        .rv-avg-detail {
          display: flex;
          flex-direction: column;
          gap: 4px;
          text-align: left;
        }
        .rv-stars {
          font-size: 18px;
          letter-spacing: 2px;
          color: #FBBF24;
        }
        .rv-count {
          font-family: var(--font-typewriter, monospace);
          font-size: 11px;
          color: var(--text2, #C5B6A5);
        }
        .rv-carousel-wrapper {
          position: relative;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .rv-carousel-viewport {
          overflow: hidden;
          width: 100%;
          max-width: 1200px;
          margin: 0 40px;
        }
        .rv-carousel-track {
          display: flex;
          transition: transform 0.6s cubic-bezier(0.25, 1, 0.5, 1);
        }
        .rv-carousel-slide {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
          flex-shrink: 0;
          padding: 10px 0;
          box-sizing: border-box;
        }
        .rv-carousel-arrow {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: rgba(20, 17, 14, 0.85);
          border: 1.5px solid rgba(212, 175, 55, 0.35);
          color: var(--accent, #B58B5C);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          z-index: 10;
          transition: all 0.2s ease;
        }
        .rv-carousel-arrow:hover {
          background: var(--accent, #B58B5C);
          color: #0C0A08;
        }
        .rv-carousel-arrow.prev { left: -10px; }
        .rv-carousel-arrow.next { right: -10px; }
        .rv-card {
          background: linear-gradient(135deg, rgba(20, 17, 14, 0.85) 0%, rgba(16, 13, 11, 0.92) 100%);
          border: 1.5px solid rgba(212, 175, 55, 0.14);
          border-radius: var(--radius, 20px);
          padding: 24px 20px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          min-height: 240px;
          box-sizing: border-box;
          gap: 10px;
          transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
          position: relative;
          overflow: hidden;
          text-decoration: none !important;
          text-align: left;
        }
        .rv-card::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 2px;
          background: linear-gradient(90deg, transparent, rgba(201, 168, 76, 0.35), transparent);
        }
        .rv-card:hover {
          border-color: rgba(212, 175, 55, 0.35);
          transform: translateY(-4px);
          box-shadow: 0 12px 32px rgba(0, 0, 0, 0.5);
        }
        .rv-card-header {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .rv-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--accent, #B58B5C), #8B6914);
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: var(--font-display, inherit);
          font-size: 14px;
          font-weight: 700;
          color: #0C0A08;
          flex-shrink: 0;
        }
        .rv-author-info {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .rv-author-name {
          font-family: var(--font-display, inherit);
          font-size: 14px;
          font-weight: 700;
          color: var(--text, #F4EFE6);
        }
        .rv-author-meta {
          font-family: var(--font-typewriter, monospace);
          font-size: 10px;
          color: var(--text2, #C5B6A5);
        }
        .rv-stars-row {
          font-size: 13px;
          letter-spacing: 2px;
          color: #FBBF24;
        }
        .rv-text {
          font-family: var(--font-serif, inherit);
          font-size: 13.5px;
          line-height: 1.6;
          color: var(--text2, #C5B6A5);
          display: -webkit-box;
          -webkit-line-clamp: 4;
          -webkit-box-orient: vertical;
          overflow: hidden;
          margin: 0;
        }
        .rv-indicators {
          display: flex;
          justify-content: center;
          gap: 10px;
          margin-top: 28px;
        }
        .rv-dot {
          width: 9px;
          height: 9px;
          border-radius: 50%;
          border: none;
          padding: 0;
          background: rgba(255, 255, 255, 0.22);
          cursor: pointer;
          transition: all 0.25s ease;
        }
        .rv-dot.active {
          background: var(--accent, #B58B5C);
          transform: scale(1.25);
        }
        .rv-mobile-only { display: none; }
        .rv-desktop-only { display: block; }
        .rv-desktop-flex { display: flex; }
        .rv-mobile-slide {
          padding: 0 4px;
          box-sizing: border-box;
          flex-shrink: 0;
        }
        @media (max-width: 900px) {
          .rv-section { padding: 64px 20px; }
          .rv-summary-bar { flex-direction: column; gap: 10px; padding: 16px 20px; text-align: center; }
          .rv-avg-detail { text-align: center; align-items: center; }
          .rv-desktop-only, .rv-desktop-flex { display: none !important; }
          .rv-mobile-only { display: block; }
          .rv-carousel-viewport { margin: 0; }
        }
      ` }} />

      {showBackdrop && (
        <>
          <div className="catalog-glass-bg">
            <div className="liquid-blob-1" />
            <div className="liquid-blob-2" />
            <div className="catalog-glow" />
          </div>
          <div className="catalog-glass-pane" />
        </>
      )}

      <div className="rv-container">
        <div className="rv-header">
          {tagline && <p className="rv-tagline">{tagline}</p>}
          <h2 className="rv-title">{title}</h2>
          {subtitle && <p className="rv-subtitle">{subtitle}</p>}
        </div>

        {showSummaryBar && (
          <div className="rv-summary-bar">
            <span className="rv-google-icon">🇬</span>
            <span className="rv-avg-score">{averageScore}</span>
            <div className="rv-avg-detail">
              <span className="rv-stars">★★★★★</span>
              <span className="rv-count">{totalReviewsText}</span>
            </div>
          </div>
        )}

        {reviews.length > 0 && (
          <>
            <div className="rv-carousel-wrapper">
              {desktopSlideCount > 1 && (
                <button
                  type="button"
                  className="rv-carousel-arrow prev rv-desktop-flex"
                  onClick={() => setCurrentReviewSlide((prev) => (prev - 1 + desktopSlideCount) % desktopSlideCount)}
                  aria-label="Previous Reviews"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="15 18 9 12 15 6" />
                  </svg>
                </button>
              )}

              {/* Desktop Carousel (3 per slide) */}
              <div className="rv-carousel-viewport rv-desktop-only">
                <div
                  className="rv-carousel-track"
                  style={{
                    width: `${desktopSlideCount * 100}%`,
                    transform: `translateX(-${currentReviewSlide * (100 / desktopSlideCount)}%)`,
                  }}
                >
                  {desktopSlides.map((slideItems, sIdx) => (
                    <div
                      key={sIdx}
                      className="rv-carousel-slide"
                      style={{
                        width: `${100 / desktopSlideCount}%`,
                        gridTemplateColumns: `repeat(${Math.min(3, Math.max(1, slideItems.length))}, 1fr)`,
                      }}
                    >
                      {slideItems.map((rev, rIdx) => renderCard(rev, rev.id || `${sIdx}-${rIdx}`))}
                    </div>
                  ))}
                </div>
              </div>

              {desktopSlideCount > 1 && (
                <button
                  type="button"
                  className="rv-carousel-arrow next rv-desktop-flex"
                  onClick={() => setCurrentReviewSlide((prev) => (prev + 1) % desktopSlideCount)}
                  aria-label="Next Reviews"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>
              )}

              {/* Mobile Carousel (1 per slide) */}
              <div className="rv-carousel-viewport rv-mobile-only">
                <div
                  className="rv-carousel-track"
                  style={{
                    width: `${mobileSlideCount * 100}%`,
                    transform: `translateX(-${mobileReviewIndex * (100 / mobileSlideCount)}%)`,
                  }}
                >
                  {reviews.map((rev, rIdx) => (
                    <div
                      key={rev.id || rIdx}
                      className="rv-mobile-slide"
                      style={{ width: `${100 / mobileSlideCount}%` }}
                    >
                      {renderCard(rev, `mob-${rev.id || rIdx}`)}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {desktopSlideCount > 1 && (
              <div className="rv-indicators rv-desktop-flex">
                {desktopSlides.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`rv-dot ${currentReviewSlide === idx ? "active" : ""}`}
                    onClick={() => setCurrentReviewSlide(idx)}
                    aria-label={`Go to review slide ${idx + 1}`}
                  />
                ))}
              </div>
            )}

            {mobileSlideCount > 1 && (
              <div className="rv-indicators rv-mobile-only" style={{ display: undefined }}>
                <div style={{ display: "flex", justifyContent: "center", gap: 8 }}>
                  {reviews.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className={`rv-dot ${mobileReviewIndex === idx ? "active" : ""}`}
                      onClick={() => setMobileReviewIndex(idx)}
                      aria-label={`Go to review ${idx + 1}`}
                    />
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        <SectionButtons buttons={resolvedButtons} align={buttonAlign} marginTop={34} />
      </div>
    </section>
  );
}
