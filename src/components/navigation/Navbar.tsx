"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ShoppingBag,
  Menu,
  X,
  User,
  LogOut,
  ShieldCheck,
  Briefcase,
  Sun,
  Moon,
  ArrowUpRight,
  Search,
} from "lucide-react";
import { LevaniaLogo } from "@/components/brand/LevaniaLogo";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { useLanguage } from "@/context/LanguageContext";
import { Locale } from "@/lib/i18n/translations";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { SearchOverlay } from "@/components/navigation/SearchOverlay";
import { cn } from "@/lib/utils";

const LOCALES: Array<{ code: Locale; label: string }> = [
  { code: "fr", label: "FR" },
  { code: "ar", label: "عر" },
  { code: "en", label: "EN" },
];

export function Navbar() {
  const pathname = usePathname();
  const { totalItemsCount, setIsCartOpen } = useCart();
  const { role, user, isAuthenticated, signOut } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const { t, locale, setLocale } = useLanguage();

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const isDashboardRoute =
    pathname?.startsWith("/admin") || pathname?.startsWith("/reseller");
  const isDarkCinematicRoute = pathname?.startsWith("/products/");

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 36);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  const primaryLinks = [
    { href: "/shop", label: t("nav.shop", "Boutique") },
    { href: "/collections", label: t("nav.collections", "Collections") },
    { href: "/discover", label: t("nav.discover", "Diagnostic") },
    { href: "/compose-box", label: t("nav.compose", "Coffrets") },
    { href: "/account/luck", label: t("wheel.nav_short", "La Roue") },
  ];

  const secondaryLinks = [
    { href: "/promotions", label: t("nav.promotions", "Offres du mois") },
    { href: "/mystery-box", label: t("nav.mystery_box", "Mystery Box") },
    { href: "/p/cert-2026-or", label: t("footer.authenticity_qr", "Certificat QR") },
    { href: "/account/loyalty", label: t("footer.loyalty_program", "Fidélité") },
  ];

  return (
    <>
      <header
        style={{ top: "var(--banner-offset, 0px)" }}
        className={cn(
          "fixed left-0 right-0 z-40 transition-all duration-300 border-b",
          isDarkCinematicRoute && "dark",
          isScrolled || isDashboardRoute
            ? "atelier-nav-scrolled py-3.5"
            : "atelier-nav-top py-4 sm:py-5"
        )}
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 flex items-center justify-between gap-4">
          {/* Left: Mobile Trigger + Logo */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-[var(--ink-primary)] hover:text-[var(--accent-brass)] transition-colors cursor-pointer"
              aria-label={t("nav.main_menu", "Menu principal")}
            >
              <Menu className="w-5 h-5" strokeWidth={1.5} />
            </button>
            <LevaniaLogo size="md" />
          </div>

          {/* Center: Minimal Editorial Links */}
          <nav
            aria-label="Navigation principale"
            className="hidden lg:flex items-center gap-8 xl:gap-10"
          >
            {primaryLinks.map((link) => {
              const isActive =
                pathname === link.href ||
                (link.href !== "/" && pathname?.startsWith(`${link.href}/`));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative py-1 text-[13px] tracking-[0.04em] transition-colors duration-300",
                    isActive
                      ? "text-[var(--ink-primary)] font-medium"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                  )}
                >
                  {link.label}
                  <span
                    className={cn(
                      "absolute left-0 right-0 -bottom-0.5 h-[1px] bg-[#C4A46A] transition-transform duration-300 origin-left",
                      isActive ? "scale-x-100" : "scale-x-0"
                    )}
                  />
                </Link>
              );
            })}
          </nav>

          {/* Right: Quiet Utility Controls */}
          <div className="flex items-center gap-0.5 sm:gap-3 shrink-0">
            {/* Global Search Overlay Trigger (⌘K) */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="p-1.5 sm:p-2 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
              aria-label={t("search.open", "Rechercher un parfum (Ctrl+K)")}
              title={t("search.open", "Rechercher (Ctrl+K)")}
            >
              <Search className="w-[17px] h-[17px]" strokeWidth={1.5} />
            </button>

            {/* Compact Locale Switch */}
            <div
              className="hidden sm:flex items-center text-[11px] tracking-[0.08em] text-[var(--ink-muted)]"
              role="group"
              aria-label="Langue"
            >
              {LOCALES.map((l, idx) => (
                <React.Fragment key={l.code}>
                  <button
                    type="button"
                    onClick={() => setLocale(l.code)}
                    className={cn(
                      "px-1.5 py-1 transition-colors cursor-pointer",
                      locale === l.code
                        ? "text-[var(--ink-primary)] font-semibold"
                        : "hover:text-[var(--ink-primary)]"
                    )}
                    aria-pressed={locale === l.code}
                  >
                    {l.label}
                  </button>
                  {idx < LOCALES.length - 1 && (
                    <span className="opacity-30 select-none">/</span>
                  )}
                </React.Fragment>
              ))}
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="p-1.5 sm:p-2 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
              aria-label={
                resolvedTheme === "dark"
                  ? "Activer le mode clair"
                  : "Activer le mode sombre"
              }
            >
              {resolvedTheme === "dark" ? (
                <Sun className="w-[17px] h-[17px]" strokeWidth={1.5} />
              ) : (
                <Moon className="w-[17px] h-[17px]" strokeWidth={1.5} />
              )}
            </button>

            {/* User Menu / Login */}
            {isAuthenticated && user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((prev) => !prev)}
                  className="p-2 flex items-center gap-1.5 text-[var(--ink-primary)] hover:text-[var(--accent-brass)] transition-colors cursor-pointer"
                  aria-label="Menu compte"
                  aria-expanded={userMenuOpen}
                >
                  <User className="w-[17px] h-[17px]" strokeWidth={1.5} />
                  <span className="hidden xl:inline text-[12px] font-medium">
                    {user.name.split(" ")[0]}
                  </span>
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 rtl:right-auto rtl:left-0 mt-3 w-60 bg-[var(--bg-elevated)] border border-[var(--border-hairline)] shadow-2xl p-2 z-50">
                    <div className="px-3 py-2.5 border-b border-[var(--border-hairline)]">
                      <p className="text-[13px] font-medium text-[var(--ink-primary)] truncate">
                        {user.name}
                      </p>
                      <p className="text-[11px] text-[var(--ink-muted)] truncate">
                        {user.email}
                      </p>
                    </div>
                    <div className="py-1.5 space-y-0.5 text-[13px]">
                      {role === "admin" && (
                        <Link
                          href="/admin"
                          className="flex items-center gap-2.5 px-3 py-2 text-[var(--accent-brass)] hover:bg-[var(--bg-muted)] transition-colors"
                        >
                          <ShieldCheck className="w-4 h-4" strokeWidth={1.5} />
                          <span>Administration</span>
                        </Link>
                      )}
                      {role === "reseller" && (
                        <Link
                          href="/reseller"
                          className="flex items-center gap-2.5 px-3 py-2 text-[var(--ink-primary)] hover:bg-[var(--bg-muted)] transition-colors"
                        >
                          <Briefcase className="w-4 h-4" strokeWidth={1.5} />
                          <span>Portail Revendeur</span>
                        </Link>
                      )}
                      <Link
                        href="/account"
                        className="flex items-center gap-2.5 px-3 py-2 text-[var(--ink-primary)] hover:bg-[var(--bg-muted)] transition-colors"
                      >
                        <User className="w-4 h-4" strokeWidth={1.5} />
                        <span>{t("nav.account", "Mon espace")}</span>
                      </Link>
                      <Link
                        href="/account/loyalty"
                        className="flex items-center gap-2.5 px-3 py-2 text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)] transition-colors"
                      >
                        <span>{t("footer.loyalty_program", "Fidélité & Parrainage")}</span>
                      </Link>
                    </div>
                    <div className="pt-1.5 border-t border-[var(--border-hairline)]">
                      <button
                        type="button"
                        onClick={() => {
                          signOut();
                          setUserMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" strokeWidth={1.5} />
                        <span>{t("nav.logout", "Déconnexion")}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="p-1.5 sm:p-2 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors"
                aria-label={t("nav.login", "Connexion")}
              >
                <User className="w-[17px] h-[17px]" strokeWidth={1.5} />
              </Link>
            )}

            {/* Shopping Bag */}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative p-1.5 sm:p-2 flex items-center gap-1 text-[var(--ink-primary)] hover:text-[var(--accent-brass)] transition-colors cursor-pointer"
              aria-label={t("cart.open_cart", "Ouvrir le panier")}
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.5} />
              <span
                className={cn(
                  "text-[11px] font-medium tabular-nums min-w-[14px] text-center",
                  totalItemsCount > 0 ? "text-[var(--accent-brass)]" : "text-[var(--ink-muted)]"
                )}
              >
                {totalItemsCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Slide-out Cart Drawer */}
      <CartDrawer />

      {/* Instant Command Search Overlay (⌘K) */}
      <SearchOverlay isOpen={searchOpen} onClose={() => setSearchOpen(false)} />

      {/* Full-Screen Editorial Mobile Navigation */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-[var(--bg-canvas)] text-[var(--ink-primary)] flex flex-col justify-between px-6 py-6 overflow-y-auto animate-in fade-in duration-300"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
        >
          <div>
            <div className="flex items-center justify-between pb-6 border-b border-[var(--border-hairline)]">
              <LevaniaLogo size="sm" />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 text-[var(--ink-primary)] hover:text-[var(--accent-brass)] cursor-pointer"
                aria-label={t("common.close", "Fermer")}
              >
                <X className="w-6 h-6" strokeWidth={1.5} />
              </button>
            </div>

            <nav className="mt-8 space-y-1">
              {primaryLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center justify-between py-3.5 font-display text-3xl font-normal border-b border-[var(--border-hairline)] text-[var(--ink-primary)] hover:text-[var(--accent-brass)] transition-colors"
                >
                  <span>{link.label}</span>
                  <ArrowUpRight className="w-5 h-5 opacity-40" strokeWidth={1.5} />
                </Link>
              ))}
            </nav>

            <div className="mt-8 grid grid-cols-2 gap-y-3 gap-x-4 text-sm text-[var(--ink-secondary)]">
              {secondaryLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="hover:text-[var(--accent-brass)] transition-colors"
                >
                  {link.label}
                </Link>
              ))}
              {isAuthenticated && role === "admin" && (
                <Link href="/admin" className="text-[var(--accent-brass)] font-medium">
                  Administration
                </Link>
              )}
              {isAuthenticated && role === "reseller" && (
                <Link href="/reseller" className="text-[var(--accent-brass)] font-medium">
                  Portail Revendeur
                </Link>
              )}
            </div>
          </div>

          <div className="pt-8 mt-8 border-t border-[var(--border-hairline)] flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 text-xs tracking-[0.12em]">
                {LOCALES.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => setLocale(l.code)}
                    className={cn(
                      "pb-0.5 cursor-pointer",
                      locale === l.code
                        ? "text-[var(--ink-primary)] border-b border-[#C4A46A] font-semibold"
                        : "text-[var(--ink-muted)]"
                    )}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={toggleTheme}
                className="flex items-center gap-2 text-xs text-[var(--ink-secondary)] cursor-pointer"
              >
                {resolvedTheme === "dark" ? (
                  <>
                    <Sun className="w-4 h-4" strokeWidth={1.5} />
                    <span>Clair</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4" strokeWidth={1.5} />
                    <span>Sombre</span>
                  </>
                )}
              </button>
            </div>

            {isAuthenticated && user ? (
              <div className="flex items-center justify-between gap-4">
                <Link
                  href="/account"
                  className="flex-1 py-3 text-center border border-[var(--border-strong)] text-xs font-medium"
                >
                  {user.name}
                </Link>
                <button
                  type="button"
                  onClick={() => signOut()}
                  className="px-4 py-3 text-xs text-rose-500 border border-rose-500/30 cursor-pointer"
                >
                  {t("nav.logout", "Quitter")}
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="w-full py-3.5 text-center luxury-btn-primary"
              >
                {t("nav.login", "Connexion / Inscription")}
              </Link>
            )}
          </div>
        </div>
      )}
    </>
  );
}
