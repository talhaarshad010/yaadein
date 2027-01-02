// "use client";

// import { useState, useEffect } from "react";
// import { usePathname, useRouter } from "next/navigation";

// const getCart = () => {
//   if (typeof window === "undefined") return [];
//   try {
//     return JSON.parse(localStorage.getItem("fs_cart") || "[]");
//   } catch (e) {
//     return [];
//   }
// };

// export default function Navbar({ onCartOpen, onSearchChange, initialSearchValue = "" }) {
//   const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
//   const [cartCount, setCartCount] = useState(0);
//   const [searchVal, setSearchVal] = useState(initialSearchValue);
//   const [scrolled, setScrolled] = useState(false);
//   const pathname = usePathname();
//   const router = useRouter();

//   // Dynamic scroll listener for transparent navbar on homepage
//   useEffect(() => {
//     if (pathname !== "/") {
//       setScrolled(false);
//       return;
//     }
//     const handleScroll = () => {
//       if (window.scrollY > 50) {
//         setScrolled(true);
//       } else {
//         setScrolled(false);
//       }
//     };
//     handleScroll();
//     window.addEventListener("scroll", handleScroll);
//     return () => window.removeEventListener("scroll", handleScroll);
//   }, [pathname]);

//   // Load and sync cart count
//   useEffect(() => {
//     const updateCount = () => {
//       const cart = getCart();
//       const count = cart.reduce((acc, item) => acc + item.quantity, 0);
//       setCartCount(count);
//     };
//     updateCount();
//     window.addEventListener("fs-cart-updated", updateCount);
//     return () => window.removeEventListener("fs-cart-updated", updateCount);
//   }, []);

//   // Update local search state if initialSearchValue changes
//   useEffect(() => {
//     setSearchVal(initialSearchValue);
//   }, [initialSearchValue]);

//   const handleSearchSubmit = (e) => {
//     e.preventDefault();
//     if (pathname === "/") {
//       if (onSearchChange) {
//         onSearchChange(searchVal);
//       }
//     } else {
//       router.push(`/?search=${encodeURIComponent(searchVal)}`);
//     }
//   };

//   const handleSearchInputChange = (e) => {
//     const val = e.target.value;
//     setSearchVal(val);
//     if (pathname === "/" && onSearchChange) {
//       onSearchChange(val);
//     }
//   };

//   const handleNavClick = (e, path) => {
//     if (path.startsWith("/#") && pathname === "/") {
//       e.preventDefault();
//       const id = path.substring(2);
//       const el = document.getElementById(id);
//       if (el) {
//         el.scrollIntoView({ behavior: "smooth" });
//       }
//       setMobileMenuOpen(false);
//     } else {
//       setMobileMenuOpen(false);
//     }
//   };

//   return (
//     <>
//       <style dangerouslySetInnerHTML={{
//         __html: `
//         .global-navbar {
//           position: sticky;
//           top: 0;
//           left: 0;
//           right: 0;
//           height: 80px;
//           background: rgba(0, 0, 0, 0.95);
//           backdrop-filter: blur(12px);
//           -webkit-backdrop-filter: blur(12px);

//           display: grid;
//           grid-template-columns: 1fr auto 1fr;
//           align-items: center;
//           padding: 0 40px;
//           z-index: 1000;
//           box-shadow: 0 4px 20px rgba(0,0,0,0.5);
//           transition: background 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
//         }
//         .global-navbar.transparent {
//           position: absolute;
//           background: transparent !important;
//           box-shadow: none;
//           backdrop-filter: none;
//           -webkit-backdrop-filter: none;
//         }
//         .nav-brand {
//           display: flex;
//           align-items: center;
//           transition: transform 0.2s ease;
//           text-decoration: none;
//           justify-self: start;
//         }
//         .nav-brand:hover {
//           transform: scale(1.03);
//         }
//         .nav-logo-img {
//           height: 38px;
//           width: auto;
//           display: block;
//         }
//         .nav-links-center {
//           display: flex;
//           align-items: center;
//           gap: 28px;
//           justify-self: center;
//         }
//         .nav-link-item {
//           color: var(--text2) !important;
//           text-decoration: none;
//           font-family: var(--font-display);
//           font-weight: 600;
//           font-size: 13px !important;
//           letter-spacing: 0.08em;
//           text-transform: uppercase;
//           transition: color 0.2s ease;
//           cursor: pointer;
//         }
//         .nav-link-item:hover, .nav-link-item.active {
//           color: var(--accent) !important;
//         }

//         .nav-actions-right {
//           display: flex;
//           align-items: center;
//           gap: 20px;
//           justify-self: end;
//         }

//         /* SEARCH CONTAINER */
//         .search-container {
//           position: relative;
//           display: flex;
//           align-items: center;
//           background: rgba(30, 30, 30, 0.7);
//           border: 1px solid var(--border2);
//           border-radius: var(--radius);
//           padding: 6px 12px;
//           transition: all 0.3s ease;
//         }
//         .search-container:focus-within {
//           border-color: var(--accent);
//           box-shadow: 0 0 8px rgba(181, 139, 92, 0.25);
//         }
//         .search-input {
//           background: transparent;
//           border: none;
//           outline: none;
//           color: var(--text);
//           font-family: var(--font-serif);
//           font-size: 13px;
//           width: 130px;
//           transition: width 0.3s ease;
//         }
//         .search-input:focus {
//           width: 180px;
//         }
//         .search-input::placeholder {
//           color: var(--text2);
//           opacity: 0.6;
//         }
//         .search-btn-icon {
//           background: none;
//           border: none;
//           color: var(--text2);
//           cursor: pointer;
//           font-size: 14px;
//           padding: 0;
//           margin-left: 6px;
//           display: flex;
//           align-items: center;
//           justify-content: center;
//         }
//         .search-btn-icon:hover {
//           color: var(--accent);
//         }

//         .btn-nav-cart {
//           background: none;
//           border: none;
//           cursor: pointer;
//           position: relative;
//           display: flex;
//           align-items: center;
//           justify-content: center;
//           padding: 8px;
//           transition: transform 0.2s ease;
//           color: var(--text);
//         }
//         .btn-nav-cart:hover {
//           transform: scale(1.1);
//         }
//         .cart-icon-svg {
//           width: 22px;
//           height: 22px;
//           color: #FFF;
//           fill: currentColor;
//           display: block;
//         }
//         .cart-badge {
//           position: absolute;
//           top: -2px;
//           right: -4px;
//           background: #FFFFFF;
//           border: 1px solid #000000;
//           color: #000000;
//           font-family: var(--font-typewriter);
//           font-size: 10px;
//           font-weight: 700;
//           min-width: 16px;
//           height: 16px;
//           border-radius: 50%;
//           display: flex;
//           align-items: center;
//           justify-content: center;
//           box-shadow: 0 2px 5px rgba(0,0,0,0.5);
//         }

//         .menu-btn {
//           display: none;
//           background: none;
//           border: none;
//           color: var(--text);
//           font-size: 24px;
//           cursor: pointer;
//         }

//         /* MOBILE MENU DRAWER */
//         .mobile-menu-drawer {
//           position: fixed;
//           top: 80px;
//           left: 0;
//           right: 0;
//           background: #000000;
//           border-bottom: 3px solid #1a1a1a;
//           box-shadow: 0 10px 30px rgba(0,0,0,0.8);
//           z-index: 999;
//           display: flex;
//           flex-direction: column;
//           padding: 24px 40px;
//           gap: 20px;
//           transform: translateY(-120%);
//           transition: transform 0.3s ease-in-out;
//         }
//         .mobile-menu-drawer.open {
//           transform: translateY(0);
//         }
//         .mobile-nav-link {
//           color: var(--text2) !important;
//           text-decoration: none;
//           font-family: var(--font-display);
//           font-weight: 600;
//           font-size: 15px;
//           letter-spacing: 0.1em;
//           text-transform: uppercase;
//           padding: 8px 0;
//           border-bottom: 1px solid rgba(181, 139, 92, 0.08);
//         }
//         .mobile-nav-link:hover {
//           color: var(--accent) !important;
//         }

//         @media (max-width: 900px) {
//           .global-navbar {
//             padding: 0 24px;
//           }
//           .nav-links-center {
//             display: none;
//           }
//           .menu-btn {
//             display: block;
//           }
//         }

//         @media (max-width: 580px) {
//           .search-input {
//             width: 80px;
//           }
//           .search-input:focus {
//             width: 110px;
//           }
//           .global-navbar {
//             padding: 0 16px;
//             height: 70px;
//           }
//           .mobile-menu-drawer {
//             top: 70px;
//             padding: 20px 24px;
//           }
//         }
//       ` }} />

//     <nav className={`global-navbar ${pathname === "/" && !scrolled ? "transparent" : ""}`}>
//       {/* Actual nav content start */}
//       <a href="/" className="nav-brand">
//         <img src="/images/logo-white.png" alt="Yaadein Logo" className="nav-logo-img" />
//       </a>

//       <div className="nav-links-center">
//         <a href="/" onClick={(e) => handleNavClick(e, "/")} className={`nav-link-item ${pathname === "/" && !searchVal ? "active" : ""}`}>Home</a>
//         <a href="/catalog" className={`nav-link-item ${pathname === "/catalog" ? "active" : ""}`}>Catalog</a>
//         <a href="/new-arrivals" className={`nav-link-item ${pathname === "/new-arrivals" ? "active" : ""}`}>New Arrivals</a>
//         <a href="/services" className={`nav-link-item ${pathname === "/services" ? "active" : ""}`}>Services</a>
//         <a href="/track-order" className={`nav-link-item ${pathname === "/track-order" ? "active" : ""}`}>Track</a>
//         <a href="/contact" className={`nav-link-item ${pathname === "/contact" ? "active" : ""}`}>Contact</a>
//       </div>

//       <div className="nav-actions-right">
//         <form onSubmit={handleSearchSubmit} className="search-container">
//           <input
//             type="text"
//             placeholder="Search"
//             value={searchVal}
//             onChange={handleSearchInputChange}
//             className="search-input"
//           />
//           <button type="submit" className="search-btn-icon" title="Search">
//             <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ width: "15px", height: "15px" }}>
//               <circle cx="11" cy="11" r="8"></circle>
//               <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
//             </svg>
//           </button>
//         </form>

//         <button className="btn-nav-cart" onClick={onCartOpen} title="View Cart">
//           <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="cart-icon-svg">
//             <path fillRule="evenodd" d="M7.5 6v.75H5.513c-.96 0-1.764.724-1.865 1.679l-1.263 12A1.875 1.875 0 0 0 4.25 22.5h15.5a1.875 1.875 0 0 0 1.865-2.071l-1.263-12a1.875 1.875 0 0 0-1.865-1.679H16.5V6a4.5 4.5 0 1 0-9 0ZM12 3a3 3 0 0 0-3 3v.75h6V6a3 3 0 0 0-3-3Zm-3 8.25a.75.75 0 1 0 0-1.5.75 0 0 0 0 1.5Zm6 0a.75.75 0 1 0 0-1.5.75 0 0 0 0 1.5Z" clipRule="evenodd" />
//           </svg>
//           <span className="cart-badge">{cartCount}</span>
//         </button>

//         <button className="menu-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
//           {mobileMenuOpen ? "✕" : "☰"}
//         </button>
//       </div>

//       <div className={`mobile-menu-drawer ${mobileMenuOpen ? "open" : ""}`}>
//         <a href="/" onClick={(e) => handleNavClick(e, "/")} className="mobile-nav-link">Home</a>
//         <a href="/catalog" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>Catalog</a>
//         <a href="/new-arrivals" className="mobile-nav-link">New Arrivals</a>
//         <a href="/services" className="mobile-nav-link">Services</a>
//         <a href="/track-order" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>Track</a>
//         <a href="/contact" className="mobile-nav-link">Contact</a>
//       </div>
//     </nav>
//     </>
//   );
// }


"use client";

import { useState, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useNavigationContent } from "../../lib/cms";
import { resolveHeaderLinks } from "@/lib/navigationDefaults";

const getCart = () => {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem("fs_cart") || "[]");
  } catch (e) {
    return [];
  }
};

export default function Navbar({ onCartOpen, onSearchChange, initialSearchValue = "" }) {
  const { data: navigation } = useNavigationContent();
  const navLinks = resolveHeaderLinks(navigation);
  const logoHeight = Math.min(52, Math.max(24, Number(navigation?.headerLogoHeight) || 38));

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState(null);
  const [openSubmenuId, setOpenSubmenuId] = useState(null);
  const [mobileExpandedIds, setMobileExpandedIds] = useState({});
  const [cartCount, setCartCount] = useState(0);
  const [searchVal, setSearchVal] = useState(initialSearchValue);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef(null);
  const pathname = usePathname();
  const router = useRouter();

  // Close open desktop dropdowns on route change, Escape, or outside click
  useEffect(() => {
    setOpenDropdownId(null);
    setOpenSubmenuId(null);
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenDropdownId(null);
        setOpenSubmenuId(null);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setOpenDropdownId(null);
        setOpenSubmenuId(null);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const isUrlActive = (url) => {
    if (!url || url === "#") return false;
    if (url === "/") return pathname === "/" && !searchVal;
    return pathname === url || (url.startsWith("/") && pathname.startsWith(`${url}/`));
  };

  const isBranchActive = (item) => {
    if (isUrlActive(item.url)) return true;
    return (item.children || []).some((ch) => isBranchActive(ch));
  };

  const toggleMobileExpand = (id) => {
    setMobileExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Dynamic scroll listener for transparent navbar on homepage
  useEffect(() => {
    if (pathname !== "/") {
      setScrolled(true); // non-home pages always use the solid navbar look
      return;
    }
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [pathname]);

  // Load and sync cart count
  useEffect(() => {
    const updateCount = () => {
      const cart = getCart();
      const count = cart.reduce((acc, item) => acc + item.quantity, 0);
      setCartCount(count);
    };
    updateCount();
    window.addEventListener("fs-cart-updated", updateCount);
    return () => window.removeEventListener("fs-cart-updated", updateCount);
  }, []);

  // Update local search state if initialSearchValue changes
  useEffect(() => {
    setSearchVal(initialSearchValue);
  }, [initialSearchValue]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (pathname === "/") {
      if (onSearchChange) {
        onSearchChange(searchVal);
      }
    } else {
      router.push(`/?search=${encodeURIComponent(searchVal)}`);
    }
  };

  const handleSearchInputChange = (e) => {
    const val = e.target.value;
    setSearchVal(val);
    if (pathname === "/" && onSearchChange) {
      onSearchChange(val);
    }
  };

  const handleNavClick = (e, path) => {
    if (!path || path === "#") {
      e.preventDefault();
      return;
    }
    if (path.startsWith("/#") && pathname === "/") {
      e.preventDefault();
      const id = path.substring(2);
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
      setMobileMenuOpen(false);
      setOpenDropdownId(null);
      setOpenSubmenuId(null);
    } else {
      setMobileMenuOpen(false);
      setOpenDropdownId(null);
      setOpenSubmenuId(null);
    }
  };

  // Only the homepage renders its own fullscreen hero that the transparent
  // navbar should overlay. Every other page needs a spacer so its content
  // doesn't get hidden under the now-permanently-fixed navbar.
  const isHome = pathname === "/";

  return (
    <>
      <style dangerouslySetInnerHTML={{
        __html: `
        .global-navbar {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          width: 100%;
          margin: 0;
          padding-top: 0;
          border: none !important;
          outline: none !important;
          height: 70px;
          background: rgba(0, 0, 0, 0.95);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);

          display: grid;
          grid-template-columns: 1fr auto 1fr;
          align-items: center;
          padding-left: 40px;
          padding-right: 40px;
          z-index: 1000;
          box-shadow: 0 4px 20px rgba(0,0,0,0.5);
          transition: background 0.3s ease, box-shadow 0.3s ease, backdrop-filter 0.3s ease;
        }
        .global-navbar.transparent {
          background: transparent !important;
          box-shadow: none !important;
          backdrop-filter: none !important;
          -webkit-backdrop-filter: none !important;
          border: none !important;
          outline: none !important;
        }
        .nav-spacer {
          height: 70px;
        }
        .nav-brand {
          display: flex;
          align-items: center;
          transition: transform 0.2s ease;
          text-decoration: none;
          justify-self: start;
        }
        .nav-brand:hover {
          transform: scale(1.03);
        }
        .nav-logo-img {
          height: ${logoHeight}px;
          width: auto;
          display: block;
        }
        .nav-links-center {
          display: flex;
          align-items: center;
          gap: 28px;
          justify-self: center;
        }
        .nav-link-item {
          color: var(--text2) !important;
          text-decoration: none;
          font-family: var(--font-display);
          font-weight: 600;
          font-size: 13px !important;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          transition: color 0.2s ease;
          cursor: pointer;
        }
        .nav-link-item:hover, .nav-link-item.active {
          color: var(--accent) !important;
        }

        /* NESTED DROPDOWN TABS (DESKTOP) */
        .nav-item-wrap {
          position: relative;
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }
        .nav-dropdown-trigger {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          background: none;
          border: none;
          padding: 6px 0;
        }
        .nav-chevron-btn {
          background: none;
          border: none;
          color: var(--text2);
          cursor: pointer;
          padding: 4px 2px;
          font-size: 10px;
          line-height: 1;
          display: inline-flex;
          align-items: center;
          transition: color 0.2s ease, transform 0.2s ease;
        }
        .nav-item-wrap.open .nav-chevron-btn,
        .nav-item-wrap:hover .nav-chevron-btn {
          color: var(--accent);
        }
        .nav-item-wrap.open .nav-chevron-btn {
          transform: rotate(180deg);
        }
        .nav-dropdown-menu {
          position: absolute;
          top: calc(100% + 10px);
          left: 50%;
          transform: translateX(-50%) translateY(-6px);
          min-width: 210px;
          background: rgba(14, 11, 8, 0.97);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          border: 1px solid rgba(201, 168, 76, 0.28);
          border-radius: 10px;
          padding: 8px 6px;
          box-shadow: 0 18px 40px rgba(0, 0, 0, 0.85);
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
          transition: opacity 0.18s ease, transform 0.18s ease, visibility 0.18s ease;
          z-index: 1200;
        }
        /* Invisible bridge so cursor moving from nav item down into dropdown does not close it */
        .nav-dropdown-menu::before {
          content: '';
          position: absolute;
          top: -12px;
          left: 0;
          right: 0;
          height: 12px;
        }
        .nav-item-wrap.open > .nav-dropdown-menu,
        .nav-item-wrap:hover > .nav-dropdown-menu {
          opacity: 1;
          visibility: visible;
          pointer-events: auto;
          transform: translateX(-50%) translateY(0);
        }
        .nav-dropdown-entry {
          position: relative;
        }
        .nav-dropdown-link {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          width: 100%;
          padding: 9px 14px;
          border-radius: 7px;
          color: var(--text2) !important;
          text-decoration: none;
          font-family: var(--font-display);
          font-size: 12px !important;
          font-weight: 600;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          background: transparent;
          border: none;
          text-align: left;
          cursor: pointer;
          transition: background 0.15s ease, color 0.15s ease;
          white-space: nowrap;
        }
        .nav-dropdown-link:hover,
        .nav-dropdown-link.active {
          background: rgba(201, 168, 76, 0.12);
          color: var(--accent) !important;
        }
        .nav-submenu {
          position: absolute;
          top: -6px;
          left: calc(100% + 6px);
          min-width: 195px;
          background: rgba(14, 11, 8, 0.98);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          border: 1px solid rgba(201, 168, 76, 0.28);
          border-radius: 10px;
          padding: 8px 6px;
          box-shadow: 0 18px 40px rgba(0, 0, 0, 0.85);
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
          transform: translateX(-6px);
          transition: opacity 0.18s ease, transform 0.18s ease, visibility 0.18s ease;
          z-index: 1210;
        }
        .nav-submenu::before {
          content: '';
          position: absolute;
          top: 0;
          bottom: 0;
          left: -10px;
          width: 10px;
        }
        .nav-dropdown-entry:hover > .nav-submenu,
        .nav-dropdown-entry.sub-open > .nav-submenu {
          opacity: 1;
          visibility: visible;
          pointer-events: auto;
          transform: translateX(0);
        }

        .nav-actions-right {
          display: flex;
          align-items: center;
          gap: 20px;
          justify-self: end;
        }

        /* SEARCH CONTAINER */
        .search-container {
          position: relative;
          display: flex;
          align-items: center;
          background: rgba(30, 30, 30, 0.7);
          border: 1px solid var(--border2);
          border-radius: var(--radius);
          padding: 6px 12px;
          transition: all 0.3s ease;
        }
        .search-container:focus-within {
          border-color: var(--accent);
          box-shadow: 0 0 8px rgba(181, 139, 92, 0.25);
        }
        .search-input {
          background: transparent;
          border: none;
          outline: none;
          color: var(--text);
          font-family: var(--font-serif);
          font-size: 13px;
          width: 130px;
          transition: width 0.3s ease;
        }
        .search-input:focus {
          width: 180px;
        }
        .search-input::placeholder {
          color: var(--text2);
          opacity: 0.6;
        }
        .search-btn-icon {
          background: none;
          border: none;
          color: var(--text2);
          cursor: pointer;
          font-size: 14px;
          padding: 0;
          margin-left: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .search-btn-icon:hover {
          color: var(--accent);
        }

        .btn-nav-cart {
          background: none;
          border: none;
          cursor: pointer;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 8px;
          transition: transform 0.2s ease;
          color: var(--text);
        }
        .btn-nav-cart:hover {
          transform: scale(1.1);
        }
        .cart-icon-svg {
          width: 22px;
          height: 22px;
          color: #FFF;
          fill: currentColor;
          display: block;
        }
        .cart-badge {
          position: absolute;
          top: -2px;
          right: -4px;
          background: #FFFFFF;
          color: #000000;
          font-family: var(--font-typewriter);
          font-size: 10px;
          font-weight: 700;
          min-width: 16px;
          height: 16px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 5px rgba(0,0,0,0.5);
        }

        .menu-btn {
          display: none;
          background: none;
          border: none;
          color: var(--text);
          font-size: 24px;
          cursor: pointer;
        }

        /* MOBILE MENU DRAWER */
        .mobile-menu-drawer {
          position: fixed;
          top: 70px;
          left: 0;
          right: 0;
          max-height: calc(100vh - 70px);
          overflow-y: auto;
          background: #000000;
          border-bottom: 3px solid #1a1a1a;
          box-shadow: 0 10px 30px rgba(0,0,0,0.8);
          z-index: 999;
          display: flex;
          flex-direction: column;
          padding: 20px 32px 28px;
          gap: 6px;
          transform: translateY(-120%);
          transition: transform 0.3s ease-in-out;
        }
        .mobile-menu-drawer.open {
          transform: translateY(0);
        }
        .mobile-nav-group {
          display: flex;
          flex-direction: column;
          border-bottom: 1px solid rgba(181, 139, 92, 0.1);
        }
        .mobile-nav-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }
        .mobile-nav-link {
          flex: 1;
          color: var(--text2) !important;
          text-decoration: none;
          font-family: var(--font-display);
          font-weight: 600;
          font-size: 15px;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          padding: 12px 0;
          background: none;
          border: none;
          text-align: left;
          cursor: pointer;
        }
        .mobile-nav-link:hover, .mobile-nav-link.active {
          color: var(--accent) !important;
        }
        .mobile-expand-btn {
          background: rgba(201, 168, 76, 0.1);
          border: 1px solid rgba(201, 168, 76, 0.25);
          color: var(--accent);
          border-radius: 6px;
          width: 32px;
          height: 32px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-size: 11px;
          flex-shrink: 0;
        }
        .mobile-nested-list {
          display: flex;
          flex-direction: column;
          padding: 0 0 10px 14px;
          margin-left: 6px;
          border-left: 1.5px solid rgba(201, 168, 76, 0.28);
          gap: 2px;
        }
        .mobile-nested-link {
          color: var(--text2) !important;
          text-decoration: none;
          font-family: var(--font-display);
          font-size: 13px;
          font-weight: 500;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          padding: 8px 6px;
          display: block;
        }
        .mobile-nested-link:hover, .mobile-nested-link.active {
          color: var(--accent) !important;
        }

        @media (max-width: 1024px), (max-height: 700px) {
          .global-navbar {
            padding: 0 24px;
            height: 60px;
          }
          .nav-spacer {
            height: 60px;
          }
          .mobile-menu-drawer {
            top: 60px;
            padding: 20px 24px;
          }
          .nav-logo-img {
            height: ${Math.round(logoHeight * 0.84)}px;
          }
          .nav-links-center {
            gap: 18px;
          }
        }

        @media (max-width: 900px) {
          .nav-links-center {
            display: none;
          }
          .menu-btn {
            display: block;
          }
        }

        @media (max-width: 580px) {
          .search-input {
            width: 80px;
          }
          .search-input:focus {
            width: 110px;
          }
          .global-navbar {
            padding: 0 16px;
            height: 54px;
          }
          .nav-spacer {
            height: 54px;
          }
          .mobile-menu-drawer {
            top: 54px;
            padding: 16px 20px;
          }
          .nav-logo-img {
            height: ${Math.round(logoHeight * 0.74)}px;
          }
        }
      ` }} />

      <nav ref={navRef} className={`global-navbar ${isHome && !scrolled ? "transparent" : ""}`}>
        {/* Actual nav content start */}
        <a href="/" className="nav-brand">
          <img src={navigation?.headerLogoUrl || "/images/logo-white.png"} alt="Yaadein Logo" className="nav-logo-img" />
        </a>

        <div className="nav-links-center">
          {navLinks.map((item) => {
            const children = (item.children || []).filter((c) => c && c.label && c.label.trim());
            const hasChildren = children.length > 0;
            const hasRealUrl = Boolean(item.url && item.url.trim() && item.url.trim() !== "#");
            const active = isBranchActive(item);
            const isOpen = openDropdownId === item.id;

            if (!hasChildren) {
              return (
                <a
                  key={item.id}
                  href={item.url || "#"}
                  target={item.openInNewTab ? "_blank" : undefined}
                  rel={item.openInNewTab ? "noopener noreferrer" : undefined}
                  onClick={(e) => handleNavClick(e, item.url || "#")}
                  className={`nav-link-item ${active ? "active" : ""}`}
                >
                  {item.label}
                </a>
              );
            }

            return (
              <div
                key={item.id}
                className={`nav-item-wrap ${isOpen ? "open" : ""}`}
                onMouseEnter={() => setOpenDropdownId(item.id)}
                onMouseLeave={() => {
                  setOpenDropdownId((cur) => (cur === item.id ? null : cur));
                  setOpenSubmenuId(null);
                }}
              >
                {hasRealUrl ? (
                  <a
                    href={item.url}
                    target={item.openInNewTab ? "_blank" : undefined}
                    rel={item.openInNewTab ? "noopener noreferrer" : undefined}
                    onClick={(e) => handleNavClick(e, item.url)}
                    className={`nav-link-item ${active ? "active" : ""}`}
                  >
                    {item.label}
                  </a>
                ) : (
                  <button
                    type="button"
                    className={`nav-link-item nav-dropdown-trigger ${active ? "active" : ""}`}
                    onClick={() => setOpenDropdownId(isOpen ? null : item.id)}
                    aria-expanded={isOpen}
                  >
                    {item.label}
                  </button>
                )}
                <button
                  type="button"
                  className="nav-chevron-btn"
                  onClick={() => setOpenDropdownId(isOpen ? null : item.id)}
                  aria-label={`Toggle ${item.label} menu`}
                  aria-expanded={isOpen}
                >
                  ▾
                </button>

                <div className="nav-dropdown-menu" role="menu">
                  {children.map((child) => {
                    const grandChildren = (child.children || []).filter((g) => g && g.label && g.label.trim());
                    const hasGrand = grandChildren.length > 0;
                    const childRealUrl = Boolean(child.url && child.url.trim() && child.url.trim() !== "#");
                    const childActive = isBranchActive(child);
                    const subOpen = openSubmenuId === child.id;

                    return (
                      <div
                        key={child.id}
                        className={`nav-dropdown-entry ${subOpen ? "sub-open" : ""}`}
                        onMouseEnter={() => hasGrand && setOpenSubmenuId(child.id)}
                        onMouseLeave={() => hasGrand && setOpenSubmenuId((cur) => (cur === child.id ? null : cur))}
                      >
                        {childRealUrl ? (
                          <a
                            href={child.url}
                            target={child.openInNewTab ? "_blank" : undefined}
                            rel={child.openInNewTab ? "noopener noreferrer" : undefined}
                            onClick={(e) => handleNavClick(e, child.url)}
                            className={`nav-dropdown-link ${childActive ? "active" : ""}`}
                            role="menuitem"
                          >
                            <span>{child.label}</span>
                            {hasGrand && <span style={{ fontSize: 10, opacity: 0.7 }}>›</span>}
                          </a>
                        ) : (
                          <button
                            type="button"
                            className={`nav-dropdown-link ${childActive ? "active" : ""}`}
                            onClick={() => hasGrand && setOpenSubmenuId(subOpen ? null : child.id)}
                            role="menuitem"
                          >
                            <span>{child.label}</span>
                            {hasGrand && <span style={{ fontSize: 10, opacity: 0.7 }}>›</span>}
                          </button>
                        )}

                        {hasGrand && (
                          <div className="nav-submenu" role="menu">
                            {grandChildren.map((gc) => (
                              <a
                                key={gc.id}
                                href={gc.url || "#"}
                                target={gc.openInNewTab ? "_blank" : undefined}
                                rel={gc.openInNewTab ? "noopener noreferrer" : undefined}
                                onClick={(e) => handleNavClick(e, gc.url || "#")}
                                className={`nav-dropdown-link ${isUrlActive(gc.url) ? "active" : ""}`}
                                role="menuitem"
                              >
                                {gc.label}
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className="nav-actions-right">
          <form onSubmit={handleSearchSubmit} className="search-container">
            <input
              type="text"
              placeholder="Search"
              value={searchVal}
              onChange={handleSearchInputChange}
              className="search-input"
            />
            <button type="submit" className="search-btn-icon" title="Search">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ width: "15px", height: "15px" }}>
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
            </button>
          </form>

          <button className="btn-nav-cart" onClick={onCartOpen} title="View Cart">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="cart-icon-svg">
              <path fillRule="evenodd" d="M7.5 6v.75H5.513c-.96 0-1.764.724-1.865 1.679l-1.263 12A1.875 1.875 0 0 0 4.25 22.5h15.5a1.875 1.875 0 0 0 1.865-2.071l-1.263-12a1.875 1.875 0 0 0-1.865-1.679H16.5V6a4.5 4.5 0 1 0-9 0ZM12 3a3 3 0 0 0-3 3v.75h6V6a3 3 0 0 0-3-3Zm-3 8.25a0.75 0.75 0 1 0 0-1.5 0.75 0.75 0 0 0 0 1.5Zm6 0a0.75 0.75 0 1 0 0-1.5 0.75 0.75 0 0 0 0 1.5Z" clipRule="evenodd" />
            </svg>
            <span className="cart-badge">{cartCount}</span>
          </button>

          <button className="menu-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? "✕" : "☰"}
          </button>
        </div>

        <div className={`mobile-menu-drawer ${mobileMenuOpen ? "open" : ""}`}>
          {navLinks.map((item) => {
            const children = (item.children || []).filter((c) => c && c.label && c.label.trim());
            const hasChildren = children.length > 0;
            const hasRealUrl = Boolean(item.url && item.url.trim() && item.url.trim() !== "#");
            const isExpanded = !!mobileExpandedIds[item.id];
            const active = isBranchActive(item);

            return (
              <div key={item.id} className="mobile-nav-group">
                <div className="mobile-nav-row">
                  {hasRealUrl ? (
                    <a
                      href={item.url}
                      target={item.openInNewTab ? "_blank" : undefined}
                      rel={item.openInNewTab ? "noopener noreferrer" : undefined}
                      onClick={(e) => handleNavClick(e, item.url)}
                      className={`mobile-nav-link ${active ? "active" : ""}`}
                    >
                      {item.label}
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => hasChildren && toggleMobileExpand(item.id)}
                      className={`mobile-nav-link ${active ? "active" : ""}`}
                    >
                      {item.label}
                    </button>
                  )}
                  {hasChildren && (
                    <button
                      type="button"
                      className="mobile-expand-btn"
                      onClick={() => toggleMobileExpand(item.id)}
                      aria-label={`Expand ${item.label}`}
                    >
                      {isExpanded ? "▴" : "▾"}
                    </button>
                  )}
                </div>

                {hasChildren && isExpanded && (
                  <div className="mobile-nested-list">
                    {children.map((child) => {
                      const grandChildren = (child.children || []).filter((g) => g && g.label && g.label.trim());
                      const hasGrand = grandChildren.length > 0;
                      const childRealUrl = Boolean(child.url && child.url.trim() && child.url.trim() !== "#");
                      return (
                        <div key={child.id}>
                          {childRealUrl ? (
                            <a
                              href={child.url}
                              target={child.openInNewTab ? "_blank" : undefined}
                              rel={child.openInNewTab ? "noopener noreferrer" : undefined}
                              onClick={(e) => handleNavClick(e, child.url)}
                              className={`mobile-nested-link ${isBranchActive(child) ? "active" : ""}`}
                            >
                              {child.label}
                            </a>
                          ) : (
                            <span className="mobile-nested-link" style={{ opacity: 0.85, cursor: "default" }}>
                              {child.label}
                            </span>
                          )}
                          {hasGrand && (
                            <div className="mobile-nested-list" style={{ paddingBottom: 4 }}>
                              {grandChildren.map((gc) => (
                                <a
                                  key={gc.id}
                                  href={gc.url || "#"}
                                  target={gc.openInNewTab ? "_blank" : undefined}
                                  rel={gc.openInNewTab ? "noopener noreferrer" : undefined}
                                  onClick={(e) => handleNavClick(e, gc.url || "#")}
                                  className={`mobile-nested-link ${isUrlActive(gc.url) ? "active" : ""}`}
                                  style={{ fontSize: 12 }}
                                >
                                  {gc.label}
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </nav>

      {/* Spacer: reserves the navbar's height in normal document flow so
        page content isn't hidden behind the now-fixed navbar. Skipped on
        the homepage because the hero section is fullscreen and meant to
        sit behind the transparent navbar. */}
      {!isHome && <div className="nav-spacer" />}
    </>
  );
}