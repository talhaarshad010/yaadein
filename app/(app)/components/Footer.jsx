"use client";

import { useNavigationContent } from "../../lib/cms";

export default function Footer() {
  const { data: navigation } = useNavigationContent();

  const tagline = navigation?.tagline || navigation?.footerBrand?.tagline || "Masterpiece picture framing handcrafted for your unique memories. Designed digitally by you, hand-finished by master craftspeople in Pakistan.";
  const logoSrc = navigation?.footerLogoUrl || navigation?.footerBrand?.footerLogo?.url || "/images/logo-white-orig.png";
  const workingHours = navigation?.studioHours || navigation?.studioInfo?.workingHours || "Mon - Fri: 9:00 AM - 6:00 PM";
  const supportEmail = navigation?.supportEmail || navigation?.studioInfo?.supportEmail || "team@yaadein.com";
  const locationText = navigation?.location || navigation?.studioInfo?.locationText || "Designed in Pakistan";
  const devLinkText = navigation?.studioInfo?.developerLinkText || "Developer LinkedIn";
  const devLinkUrl = navigation?.developerLink || navigation?.studioInfo?.developerLinkUrl || "https://www.linkedin.com/in/talharshad/";
  const copyrightText = navigation?.copyrightText || navigation?.footerBottom?.copyrightText || `© ${new Date().getFullYear()} Yaadein. All rights reserved.`;
  const craftedText = navigation?.footerBottom?.craftedText || "Crafted with ♥ for timeless memories.";
  const exploreTitle = navigation?.exploreTitle || "Explore";
  const policyTitle = navigation?.policyTitle || "Policies";
  const studioTitle = navigation?.studioTitle || "Studio Info & Social";

  const toLinks = (raw, fallback) => {
    if (navigation?.linksCustomized) {
      const list = raw ? (Array.isArray(raw) ? raw : Object.values(raw)) : [];
      return list.filter((l) => l && String(l.label || "").trim());
    }
    const list = raw ? (Array.isArray(raw) ? raw : Object.values(raw)) : [];
    return list.length > 0 ? list.filter((l) => l && String(l.label || "").trim()) : fallback;
  };

  const exploreLinks = toLinks(navigation?.exploreLinks, [
    { label: "Home", url: "/" },
    { label: "Catalog", url: "/catalog" },
    { label: "Services", url: "/services" },
    { label: "Contact", url: "/contact" },
  ]);

  const policyLinks = toLinks(navigation?.policyLinks, [
    { label: "Terms & Conditions", url: "/terms-and-conditions" },
    { label: "Refund Policy", url: "/refund-policy" },
    { label: "Privacy Policy", url: "/privacy-policy" },
  ]);

  const socialLinks = toLinks(navigation?.socialLinks, [
    { label: "Instagram: @yaadein.pk", url: "https://www.instagram.com/yaadein.pk/", openInNewTab: true },
    { label: "Facebook: yaadein.pk", url: "https://www.facebook.com/yaadein.pk", openInNewTab: true },
    { label: "TikTok: @yaadein.pk.official", url: "https://www.tiktok.com/@yaadein.pk.official", openInNewTab: true },
  ]);


  return (
    <footer className="global-footer">
      <style dangerouslySetInnerHTML={{
        __html: `
        .global-footer {
          background: #080605;
          border-top: 2px solid #1C0F07;
          padding: 80px 40px 40px;
          position: relative;
          z-index: 10;
        }
        .footer-grid {
          max-width: 1300px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1.5fr 1fr 1fr 1fr;
          gap: 60px;
          padding-bottom: 60px;
          border-bottom: 1px solid var(--border);
        }
        .footer-brand-col {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .footer-brand {
          display: flex;
          align-items: center;
          transition: transform 0.2s ease;
          text-decoration: none;
        }
        .footer-brand:hover {
          transform: scale(1.03);
        }
        .footer-logo-img {
          height: 100px;
          width: auto;
          display: block;
        }
        .footer-tagline {
          font-family: var(--font-serif);
          font-size: 15px;
          line-height: 1.7;
          color: var(--text2);
          max-width: 320px;
        }
        .footer-title {
          font-family: var(--font-display);
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--accent);
          margin-bottom: 24px;
        }
        .footer-links {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .footer-link {
          color: var(--text2);
          text-decoration: none;
          font-size: 14px;
          transition: color 0.15s ease;
          cursor: pointer;
        }
        .footer-link:hover {
          color: var(--accent);
        }
        .footer-bottom {
          max-width: 1300px;
          margin: 40px auto 0;
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-family: var(--font-typewriter);
          font-size: 12px;
          color: var(--text2);
          letter-spacing: 0.05em;
        }
        .footer-bottom span {
          color: var(--accent);
        }

        @media (max-width: 768px) {
          .global-footer { padding: 60px 20px 20px; }
          .footer-grid { grid-template-columns: 1fr; gap: 40px; }
          .footer-bottom { flex-direction: column; gap: 16px; text-align: center; }
        }
      ` }} />

      <div className="footer-grid">
        <div className="footer-brand-col">
          <a href="/" className="footer-brand">
            <img src={logoSrc} alt="Yaadein Logo" className="footer-logo-img" />
          </a>
          <p className="footer-tagline">
            {tagline}
          </p>
        </div>

        <div>
          <h4 className="footer-title">{exploreTitle}</h4>
          <div className="footer-links">
            {exploreLinks.map((lnk, idx) => (
              <a
                key={lnk.id || idx}
                href={lnk.url || "#"}
                {...(lnk.openInNewTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="footer-link"
              >
                {lnk.label}
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="footer-title">{policyTitle}</h4>
          <div className="footer-links">
            {policyLinks.map((lnk, idx) => (
              <a
                key={lnk.id || idx}
                href={lnk.url || "#"}
                {...(lnk.openInNewTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="footer-link"
              >
                {lnk.label}
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="footer-title">{studioTitle}</h4>
          <div className="footer-links">
            <span className="footer-link" style={{ cursor: "default" }}>{workingHours}</span>
            <span className="footer-link" style={{ cursor: "default" }}>
              {supportEmail.includes(":") ? supportEmail : `Support: ${supportEmail}`}
            </span>
            <span className="footer-link" style={{ cursor: "default" }}>{locationText}</span>
            {socialLinks.map((lnk, idx) => (
              <a
                key={lnk.id || idx}
                href={lnk.url || "#"}
                target={lnk.openInNewTab !== false ? "_blank" : undefined}
                rel={lnk.openInNewTab !== false ? "noopener noreferrer" : undefined}
                className="footer-link"
              >
                {lnk.label}
              </a>
            ))}
            {devLinkUrl && (
              <a href={devLinkUrl} target="_blank" rel="noopener noreferrer" className="footer-link">{devLinkText}</a>
            )}
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>{copyrightText}</p>
        <p>{craftedText}</p>
      </div>
    </footer>
  );
}
