"use client";

import React, { useState, Suspense } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/navigation/Footer";
import { useAuth } from "@/context/AuthContext";
import { useNotification } from "@/context/NotificationContext";
import { CAMPAIGN_MEDIA } from "@/lib/editorialMedia";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect");

  const { signIn, signUp } = useAuth();
  const { showToast } = useNotification();

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleRedirectAfterLogin = (userRole: string) => {
    if (redirectUrl) {
      router.push(redirectUrl);
      return;
    }
    if (userRole === "admin") router.push("/admin");
    else if (userRole === "reseller") router.push("/reseller");
    else router.push("/account");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      if (mode === "signin") {
        const res = await signIn(email, password);
        if (res.success && res.role) {
          showToast("Connexion réussie", "Bienvenue chez Lévania.", "luxury");
          handleRedirectAfterLogin(res.role);
        } else {
          setErrorMessage(res.message || "E-mail ou mot de passe incorrect.");
        }
      } else {
        const res = await signUp(email, password, fullName, phone);
        if (res.success) {
          showToast("Compte créé", "Bienvenue à l'Atelier Lévania.", "luxury");
          router.push("/account");
        } else {
          setErrorMessage(res.message || "Impossible de créer le compte.");
        }
      }
    } catch {
      setErrorMessage("Une erreur est survenue.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <Navbar />

      <main className="flex-1 pt-24 grid grid-cols-1 lg:grid-cols-12">
        {/* Left Editorial Still-Life */}
        <div className="hidden lg:block lg:col-span-6 relative min-h-[calc(100vh-6rem)] bg-[#0B0A09]">
          <Image
            src={CAMPAIGN_MEDIA.heroBottle}
            alt="Flacon Lévania sur basalte"
            fill
            priority
            sizes="50vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0A09]/80 via-transparent to-transparent" />
          <div className="absolute bottom-14 left-12 right-12 text-[#F4F0E8] space-y-2 max-w-md">
            <p className="text-xs tracking-[0.14em] text-[#C4A46A]">Maison Lévania</p>
            <p className="font-display italic text-3xl leading-snug">
              Votre espace privé — commandes, favoris, fidélité et certificats nominatifs.
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-6 flex items-center justify-center px-6 sm:px-14 py-20">
          <div className="w-full max-w-md space-y-10">
            <div className="space-y-3">
              <p className="text-xs tracking-[0.14em] text-[var(--accent-brass)]">
                Portail unifié
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-normal">
                {mode === "signin" ? "Connexion" : "Créer un compte"}
              </h1>
              <p className="text-sm text-[var(--ink-muted)]">
                Client, revendeur agréé ou direction générale.
              </p>
            </div>

            {errorMessage && (
              <p className="text-xs text-rose-500 border-l-2 border-rose-500 pl-3 py-1">
                {errorMessage}
              </p>
            )}

            <form onSubmit={handleSubmit} className="space-y-7">
              {mode === "signup" && (
                <>
                  <div>
                    <label htmlFor="auth-name" className="block text-xs text-[var(--ink-muted)] mb-1">
                      Nom et prénom
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Yasmine Mansour"
                      className="atelier-input"
                    />
                  </div>
                  <div>
                    <label htmlFor="auth-phone" className="block text-xs text-[var(--ink-muted)] mb-1">
                      Téléphone
                    </label>
                    <input
                      id="auth-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+216 XX XXX XXX"
                      className="atelier-input"
                    />
                  </div>
                </>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-xs text-[var(--ink-muted)] mb-1">
                  Adresse e-mail
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="vous@exemple.com"
                  className="atelier-input"
                />
              </div>

              <div>
                <label htmlFor="auth-pass" className="block text-xs text-[var(--ink-muted)] mb-1">
                  Mot de passe
                </label>
                <input
                  id="auth-pass"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="atelier-input"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 luxury-btn-primary cursor-pointer"
              >
                <span>
                  {isSubmitting
                    ? "Vérification…"
                    : mode === "signin"
                    ? "Accéder à mon espace"
                    : "Créer mon compte"}
                </span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" strokeWidth={1.5} />
              </button>
            </form>

            <div className="pt-6 border-t border-[var(--border-hairline)] text-sm text-[var(--ink-muted)]">
              {mode === "signin" ? (
                <>
                  Nouveau chez Lévania ?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setMode("signup");
                      setErrorMessage(null);
                    }}
                    className="text-[var(--ink-primary)] underline underline-offset-4 cursor-pointer"
                  >
                    Créer un compte
                  </button>
                </>
              ) : (
                <>
                  Déjà inscrit ?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setMode("signin");
                      setErrorMessage(null);
                    }}
                    className="text-[var(--ink-primary)] underline underline-offset-4 cursor-pointer"
                  >
                    Se connecter
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#0B0A09]">
          <div className="w-8 h-8 border border-[#C4A46A] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
