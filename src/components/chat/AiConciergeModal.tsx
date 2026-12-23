"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X, Send, ArrowRight, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";
import { resolveEditorialProductImage } from "@/lib/editorialMedia";

interface RecommendedProductInfo {
  id?: string;
  name: string;
  slug: string;
  image?: string;
  priceTND?: number;
  fragranceFamily?: string;
  subtitle?: string;
}

interface Message {
  id: string;
  sender: "ai" | "user";
  text: string;
  recommendedSlug?: string;
  recommendedProduct?: RecommendedProductInfo;
  timestamp: string;
}

export function AiConciergeModal() {
  const pathname = usePathname();
  const { t, locale } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const isHiddenRoute =
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/reseller") ||
    pathname?.startsWith("/login") ||
    pathname?.startsWith("/cart") ||
    pathname?.startsWith("/checkout") ||
    pathname?.startsWith("/p/");
  const isProductRoute = pathname?.startsWith("/products/");

  useEffect(() => {
    setMessages([
      {
        id: "welcome-1",
        sender: "ai",
        text: t(
          "concierge.welcome",
          "Bienvenue à l'Atelier Lévania. Décrivez une émotion, une note ou une occasion — je vous orienterai vers nos créations."
        ),
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
  }, [locale, t]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isTyping) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    const currentHistory = [...messages];
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: currentHistory.map((m) => ({
            id: m.id,
            sender: m.sender,
            text: m.text,
          })),
          locale,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error ${response.status}`);
      }

      const data = await response.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: "ai",
          text:
            data.reply ||
            "Je reste à votre disposition pour vous guider dans la collection Lévania.",
          recommendedSlug: data.recommendedSlug,
          recommendedProduct: data.recommendedProduct,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: "ai",
          text:
            locale === "ar"
              ? "تعذر الاتصال بالمستشار العطري حالياً. يرجى المحاولة مجدداً."
              : locale === "en"
              ? "Unable to reach the fragrance concierge right now. Please try again shortly."
              : "Le concierge olfactif est momentanément indisponible. Veuillez réessayer dans un instant.",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const suggestions = [
    {
      label: locale === "ar" ? "عطر حلو" : locale === "en" ? "Sweet" : "Sucré",
      query:
        locale === "ar"
          ? "أبحث عن عطر سكري أو حلو"
          : locale === "en"
          ? "I am looking for a sweet perfume"
          : "Je cherche un parfum sucré et gourmand",
    },
    {
      label: locale === "ar" ? "منعش" : locale === "en" ? "Fresh" : "Frais",
      query:
        locale === "ar"
          ? "أبحث عن عطر منعش"
          : locale === "en"
          ? "I am looking for a fresh perfume"
          : "Avez-vous un parfum frais ?",
    },
    {
      label: locale === "ar" ? "خشبي" : locale === "en" ? "Woody" : "Boisé intense",
      query:
        locale === "ar"
          ? "أبحث عن عطر خشبي قوي"
          : locale === "en"
          ? "I am looking for a woody intense perfume"
          : "Quel parfum boisé intense me conseillez-vous ?",
    },
    {
      label: locale === "ar" ? "التوصيل" : locale === "en" ? "Delivery" : "Livraison",
      query:
        locale === "ar"
          ? "ما هي تكلفة التوصيل؟"
          : locale === "en"
          ? "What are delivery terms?"
          : "Quels sont les délais et frais de livraison ?",
    },
  ];

  if (isHiddenRoute) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className={cn(
          "fixed z-40 rounded-full bg-[#110F0D]/92 hover:bg-[#1E1A16] text-[#F4F0E8] border border-[rgba(196,164,106,0.5)] backdrop-blur-xl shadow-2xl transition-all duration-300 flex items-center justify-center cursor-pointer",
          isProductRoute
            ? "right-3 sm:right-2.5 rtl:right-auto rtl:left-3 sm:rtl:left-2.5 bottom-20 sm:bottom-22 w-9 h-9 sm:w-9 sm:h-9 opacity-90 hover:opacity-100"
            : "right-5 sm:right-6 rtl:right-auto rtl:left-5 bottom-5 sm:bottom-6 w-11 h-11"
        )}
        aria-label={t("concierge.open_aria", "Ouvrir le concierge olfactif")}
        title={t("concierge.btn", "Concierge olfactif")}
      >
        {isOpen ? (
          <X className="w-4 h-4 text-[#C4A46A]" strokeWidth={1.5} />
        ) : (
          <MessageSquare className="w-4 h-4 text-[#C4A46A]" strokeWidth={1.5} />
        )}
      </button>

      {isOpen && (
        <div
          className={cn(
            "fixed right-5 sm:right-6 rtl:right-auto rtl:left-5 z-50 w-[360px] max-w-[calc(100vw-2.5rem)] h-[480px] max-h-[calc(100vh-12rem)] bg-[var(--bg-canvas)] border border-[var(--border-brass)] shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300 rounded-[2px]",
            isProductRoute ? "bottom-36 sm:bottom-34" : "bottom-20 sm:bottom-20"
          )}
          role="dialog"
          aria-label="Concierge olfactif"
        >
          <div className="px-5 py-4 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full overflow-hidden border border-[var(--border-brass)] bg-[#F4F0E8]">
                <Image
                  src="/brand/logo-emblem.jpg"
                  alt="Lévania"
                  width={32}
                  height={32}
                  className="object-cover"
                />
              </div>
              <div>
                <h3 className="font-display text-base text-[var(--ink-primary)] leading-none">
                  {t("concierge.title", "Concierge Olfactif")}
                </h3>
                <p className="text-[11px] text-[var(--ink-muted)] mt-1">
                  Atelier Lévania
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1.5 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
              aria-label="Fermer"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>

          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto px-5 py-5 space-y-4 text-[13px]"
          >
            {messages.map((m) => (
              <div
                key={m.id}
                className={cn(
                  "flex flex-col max-w-[88%]",
                  m.sender === "user"
                    ? "ml-auto rtl:ml-0 rtl:mr-auto items-end"
                    : "mr-auto rtl:mr-0 rtl:ml-auto items-start"
                )}
              >
                <div
                  className={cn(
                    "px-4 py-3 leading-relaxed border",
                    m.sender === "user"
                      ? "bg-[#6A1D2E] text-[#F4F0E8] border-[#6A1D2E]"
                      : "bg-[var(--bg-surface)] text-[var(--ink-primary)] border-[var(--border-hairline)]"
                  )}
                >
                  <p className="whitespace-pre-line">{m.text}</p>

                  {m.recommendedProduct && (
                    <Link
                      href={`/products/${m.recommendedProduct.slug}`}
                      onClick={() => setIsOpen(false)}
                      className="mt-3 pt-3 border-t border-[var(--border-hairline)] flex items-center gap-3 group"
                    >
                      <div className="relative w-12 h-14 overflow-hidden bg-[var(--bg-elevated)] shrink-0">
                        <Image
                          src={resolveEditorialProductImage(m.recommendedProduct.image)}
                          alt={m.recommendedProduct.name}
                          fill
                          unoptimized={(m.recommendedProduct.image || "").startsWith("data:")}
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-display text-sm text-[var(--ink-primary)] truncate group-hover:text-[var(--accent-brass)] transition-colors">
                          {m.recommendedProduct.name}
                        </p>
                        <p className="text-[11px] text-[var(--ink-muted)] truncate">
                          {m.recommendedProduct.priceTND
                            ? `${m.recommendedProduct.priceTND} TND`
                            : m.recommendedProduct.fragranceFamily}
                        </p>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-[var(--accent-brass)] shrink-0 rtl:rotate-180" />
                    </Link>
                  )}
                </div>
                <span className="text-[10px] text-[var(--ink-muted)] mt-1 tabular-nums">
                  {m.timestamp}
                </span>
              </div>
            ))}

            {isTyping && (
              <p className="text-xs text-[var(--ink-muted)] italic">
                {t("concierge.typing", "Sélection en cours...")}
              </p>
            )}
          </div>

          <div className="px-4 py-2.5 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] flex gap-2 overflow-x-auto no-scrollbar">
            {suggestions.map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => sendMessage(s.query)}
                className="px-3 py-1.5 text-[11px] border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:border-[#C4A46A] hover:text-[var(--ink-primary)] whitespace-nowrap transition-colors cursor-pointer"
              >
                {s.label}
              </button>
            ))}
          </div>

          <form
            onSubmit={handleSend}
            className="px-4 py-3 border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] flex items-center gap-2"
          >
            <input
              type="text"
              placeholder={t("concierge.input_placeholder", "Décrivez une note ou un souhait...")}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 bg-transparent py-1.5 text-[13px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className="p-2 text-[var(--accent-brass)] hover:text-[var(--ink-primary)] disabled:opacity-35 transition-colors cursor-pointer"
              aria-label="Envoyer"
            >
              <Send className="w-4 h-4 rtl:rotate-180" strokeWidth={1.5} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
