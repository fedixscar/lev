"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/navigation/Footer";
import { useAuth } from "@/context/AuthContext";
import { useNotification } from "@/context/NotificationContext";
import { getAllProducts } from "@/lib/catalogue";
import { formatTND, cn } from "@/lib/utils";
import {
  Briefcase,
  Target,
  DollarSign,
  TrendingUp,
  MessageSquare,
  Send,
  Plus,
} from "lucide-react";

interface ResellerSale {
  id: string;
  resellerName?: string;
  orderRef: string;
  product: string;
  amountTND?: number;
  commissionTND: number;
  status: string;
  date: string;
}

const RANK_RATES: Record<string, number> = {
  Iron: 5.0,
  Bronze: 6.0,
  Gold: 7.5,
  Platinum: 8.5,
  Diamond: 9.0,
  Master: 10.0,
};

const RANKS = [
  { name: "Iron", commission: "5 TND / vente" },
  { name: "Bronze", commission: "6 TND / vente" },
  { name: "Gold", commission: "7.5 TND / vente" },
  { name: "Platinum", commission: "8.5 TND / vente" },
  { name: "Diamond", commission: "9 TND / vente" },
  { name: "Master", commission: "10 TND / vente" },
];

export default function ResellerDashboardPage() {
  const { user, isLoading } = useAuth();
  const { showToast } = useNotification();

  const [activeTab, setActiveTab] = useState<
    "overview" | "submit" | "sales" | "objectives" | "chat"
  >("overview");

  const currentRank = user?.resellerRank || "Bronze";
  const commissionPerSale = RANK_RATES[currentRank] || 6.0;

  const [productOptions, setProductOptions] = useState<string[]>([
    "Onde d'Or (100ml)",
    "Onde d'Or (50ml)",
    "Sillage d'Olivier (100ml)",
    "Néroli Flottant (50ml)",
    "Oud Impérial (100ml)",
    "Coffret Sur-Mesure",
  ]);

  const [orderRef, setOrderRef] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [productSold, setProductSold] = useState("Onde d'Or (100ml)");
  const [evidenceNotes, setEvidenceNotes] = useState("");

  const [salesList, setSalesList] = useState<ResellerSale[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("levania_reseller_sales");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) setSalesList(parsed);
      }
    } catch {
      // ignore
    }

    const live = getAllProducts();
    if (live.length > 0) {
      const opts = live.flatMap((p) => [
        `${p.name} (50ml)`,
        `${p.name} (100ml)`,
      ]);
      opts.push("Coffret Sur-Mesure");
      setProductOptions(opts);
      setProductSold(opts[0]);
    }
  }, []);

  const pendingSales = salesList.filter(
    (s) => s.status === "En Attente" || s.status === "En Attente de Revue"
  );
  const pendingCommissionTND = pendingSales.reduce(
    (sum, s) => sum + (Number(s.commissionTND) || 0),
    0
  );
  const approvedCommissionTND = salesList
    .filter((s) => s.status === "Approuvée")
    .reduce((sum, s) => sum + (Number(s.commissionTND) || 0), 0);
  const paidCommissionTND = salesList
    .filter((s) => s.status === "Payée")
    .reduce((sum, s) => sum + (Number(s.commissionTND) || 0), 0);

  const [chatMessages, setChatMessages] = useState([
    {
      id: "c1",
      sender: "Direction Lévania",
      role: "admin",
      text: "Bienvenue sur le canal officiel du réseau partenaires Lévania. Cet espace vous permet d'échanger avec l'administration et de suivre vos réapprovisionnements.",
      time: "09:00",
    },
  ]);
  const [newMessage, setNewMessage] = useState("");

  const handleSubmitSale = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderRef.trim()) return;

    const newSale = {
      id: `sub-${Date.now()}`,
      resellerName: user?.name || "Revendeur Officiel",
      rank: currentRank,
      orderRef: orderRef.trim().toUpperCase(),
      product: productSold,
      amountTND: 295.0,
      commissionTND: commissionPerSale,
      status: "En Attente de Revue",
      date: new Date().toLocaleDateString("fr-FR"),
    };

    const updated = [newSale, ...salesList];
    setSalesList(updated);
    try {
      localStorage.setItem("levania_reseller_sales", JSON.stringify(updated));
    } catch {
      // ignore
    }

    setOrderRef("");
    setCustomerPhone("");
    setEvidenceNotes("");
    setActiveTab("sales");

    showToast(
      "Vente soumise",
      `Réf. ${newSale.orderRef} — Commission : ${commissionPerSale} TND`,
      "luxury"
    );
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    setChatMessages((prev) => [
      ...prev,
      {
        id: `c-${Date.now()}`,
        sender: user?.name || "Revendeur Partenaire",
        role: "reseller",
        text: newMessage,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
    setNewMessage("");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
        <div className="text-center space-y-4">
          <div className="w-8 h-8 border border-[#C4A46A] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs uppercase tracking-[0.16em] text-[var(--ink-muted)]">
            Vérification de l&apos;accréditation…
          </p>
        </div>
      </div>
    );
  }

  if (!user || (user.role !== "reseller" && user.role !== "admin")) {
    return (
      <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
        <Navbar />
        <main className="flex-1 flex items-center justify-center px-4 py-32">
          <div className="max-w-md w-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-10 text-center space-y-6">
            <Briefcase className="w-8 h-8 text-[var(--accent-brass)] mx-auto" strokeWidth={1.3} />
            <div className="space-y-2">
              <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--accent-brass)]">
                Portail partenaires
              </p>
              <h1 className="font-display text-3xl font-normal">
                Espace revendeurs agréés
              </h1>
              <p className="text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
                Cet espace est réservé aux partenaires accrédités de Lévania. Connectez-vous pour suivre vos ventes et commissions.
              </p>
            </div>
            <div className="space-y-3 pt-2">
              <Link href="/login?redirect=/reseller" className="w-full py-3.5 luxury-btn-primary">
                S&apos;identifier
              </Link>
              <Link
                href="/"
                className="block text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              >
                Retourner à la boutique
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const tabs = [
    { id: "overview", label: "Synthèse", icon: TrendingUp },
    { id: "submit", label: "Déclarer", icon: Plus },
    { id: "sales", label: "Commissions", icon: DollarSign },
    { id: "objectives", label: "Objectifs", icon: Target },
    { id: "chat", label: "Canal réseau", icon: MessageSquare },
  ] as const;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <Navbar />

      <main className="flex-1 pt-28 sm:pt-32 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
          {/* Header */}
          <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[var(--border-hairline)]">
            <div className="space-y-1.5">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[var(--accent-brass)]">
                Réseau revendeurs officiel
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-normal">
                {user.name}
              </h1>
              <p className="text-xs text-[var(--ink-muted)]">
                Rang actuel : <strong className="text-[var(--ink-primary)] font-medium">{currentRank}</strong> ({formatTND(commissionPerSale)} / flacon)
              </p>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab("submit")}
              className="px-6 py-3 luxury-btn-primary text-[11px] w-fit cursor-pointer"
            >
              <Plus className="w-4 h-4" strokeWidth={1.5} />
              <span>Déclarer une vente</span>
            </button>
          </header>

          {/* Underline Tab Bar */}
          <nav
            aria-label="Sections revendeur"
            className="flex gap-6 overflow-x-auto border-b border-[var(--border-hairline)]"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "relative pb-3.5 text-xs uppercase tracking-[0.14em] flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer",
                    isActive
                      ? "text-[var(--ink-primary)] font-medium"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                  )}
                >
                  <Icon className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>{tab.label}</span>
                  {isActive && (
                    <span className="absolute bottom-0 inset-x-0 h-[1.5px] bg-[#C4A46A]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Overview */}
          {activeTab === "overview" && (
            <div className="space-y-10">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[var(--border-hairline)] border border-[var(--border-hairline)]">
                <div className="bg-[var(--bg-canvas)] p-6 space-y-2">
                  <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)] block">
                    Commissions payées
                  </span>
                  <p className="font-display text-3xl font-normal tabular-nums">
                    {formatTND(paidCommissionTND)}
                  </p>
                  <span className="text-xs text-[var(--ink-muted)] block">Versées par virement</span>
                </div>
                <div className="bg-[var(--bg-canvas)] p-6 space-y-2">
                  <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)] block">
                    Validées (payables)
                  </span>
                  <p className="font-display text-3xl font-normal tabular-nums text-[var(--accent-brass)]">
                    {formatTND(approvedCommissionTND)}
                  </p>
                  <span className="text-xs text-[var(--ink-muted)] block">Échéance mensuelle le 20</span>
                </div>
                <div className="bg-[var(--bg-canvas)] p-6 space-y-2">
                  <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)] block">
                    En vérification
                  </span>
                  <p className="font-display text-3xl font-normal tabular-nums">
                    {formatTND(pendingCommissionTND)}
                  </p>
                  <span className="text-xs text-[var(--ink-muted)] block">
                    {pendingSales.length} vente(s) en audit
                  </span>
                </div>
                <div className="bg-[var(--bg-canvas)] p-6 space-y-2">
                  <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)] block">
                    Rang réseau
                  </span>
                  <p className="font-display text-3xl font-normal">{currentRank}</p>
                  <span className="text-xs text-[var(--ink-muted)] block">
                    {formatTND(commissionPerSale)} / flacon
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <h2 className="text-xs uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                  Barème des rangs partenaires
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-px bg-[var(--border-hairline)] border border-[var(--border-hairline)]">
                  {RANKS.map((r) => {
                    const isCurrent = r.name === currentRank;
                    return (
                      <div
                        key={r.name}
                        className={cn(
                          "p-5 space-y-1 text-center",
                          isCurrent
                            ? "bg-[var(--bg-elevated)] border-t-2 border-t-[#C4A46A]"
                            : "bg-[var(--bg-canvas)] opacity-75"
                        )}
                      >
                        <p className="font-display text-xl font-normal">{r.name}</p>
                        <p className="text-[11px] text-[var(--ink-muted)]">{r.commission}</p>
                        {isCurrent && (
                          <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--accent-brass)] block pt-1">
                            Actuel
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Submit */}
          {activeTab === "submit" && (
            <div className="max-w-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 sm:p-10 space-y-6">
              <div className="space-y-1">
                <h2 className="font-display text-3xl font-normal">Déclarer une vente</h2>
                <p className="text-xs text-[var(--ink-muted)]">
                  Chaque référence est contrôlée par l&apos;administration avant validation de votre commission.
                </p>
              </div>

              <form onSubmit={handleSubmitSale} className="space-y-5">
                <div>
                  <label
                    htmlFor="reseller-order-ref"
                    className="block text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)] mb-2"
                  >
                    Référence commande (ex: LEV-2026-9501)
                  </label>
                  <input
                    id="reseller-order-ref"
                    type="text"
                    required
                    placeholder="LEV-2026-XXXX"
                    value={orderRef}
                    onChange={(e) => setOrderRef(e.target.value)}
                    className="atelier-input uppercase font-mono text-xs"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reseller-phone"
                    className="block text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)] mb-2"
                  >
                    Téléphone client livré
                  </label>
                  <input
                    id="reseller-phone"
                    type="tel"
                    required
                    placeholder="+216 XX XXX XXX"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="atelier-input text-xs"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reseller-product"
                    className="block text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)] mb-2"
                  >
                    Flacon vendu
                  </label>
                  <select
                    id="reseller-product"
                    value={productSold}
                    onChange={(e) => setProductSold(e.target.value)}
                    className="atelier-input text-xs bg-transparent"
                  >
                    {productOptions.map((opt) => (
                      <option key={opt} value={opt} className="bg-[#0B0A09] text-[#F4F0E8]">
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="reseller-notes"
                    className="block text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)] mb-2"
                  >
                    Remarques
                  </label>
                  <textarea
                    id="reseller-notes"
                    rows={2}
                    placeholder="Informations complémentaires…"
                    value={evidenceNotes}
                    onChange={(e) => setEvidenceNotes(e.target.value)}
                    className="atelier-input text-xs resize-none"
                  />
                </div>

                <div className="py-4 border-y border-[var(--border-hairline)] flex justify-between items-center text-xs">
                  <span className="text-[var(--ink-muted)]">
                    Commission estimée ({currentRank})
                  </span>
                  <span className="font-display text-2xl text-[var(--accent-brass)] tabular-nums">
                    {formatTND(commissionPerSale)}
                  </span>
                </div>

                <button type="submit" className="w-full py-3.5 luxury-btn-primary cursor-pointer">
                  Soumettre pour validation
                </button>
              </form>
            </div>
          )}

          {/* Sales History */}
          {activeTab === "sales" && (
            <div className="space-y-6">
              <h2 className="font-display text-3xl font-normal">
                Historique des ventes & commissions
              </h2>

              {salesList.length === 0 ? (
                <div className="py-16 border border-dashed border-[var(--border-hairline)] text-center space-y-2">
                  <p className="font-display text-2xl font-normal">Aucune vente enregistrée</p>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Déclarez votre première commande depuis l&apos;onglet &laquo; Déclarer &raquo;.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto border border-[var(--border-hairline)]">
                  <table className="w-full text-xs sm:text-sm text-left rtl:text-right">
                    <thead className="bg-[var(--bg-surface)] text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)] border-b border-[var(--border-hairline)]">
                      <tr>
                        <th className="py-3.5 px-5 font-medium">Réf.</th>
                        <th className="py-3.5 px-5 font-medium">Produit</th>
                        <th className="py-3.5 px-5 font-medium">Date</th>
                        <th className="py-3.5 px-5 font-medium">Commission</th>
                        <th className="py-3.5 px-5 font-medium">Statut</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-hairline)]">
                      {salesList.map((s) => (
                        <tr key={s.id} className="hover:bg-[var(--bg-surface)]/50">
                          <td className="py-4 px-5 font-mono text-xs text-[var(--accent-brass)]">
                            {s.orderRef}
                          </td>
                          <td className="py-4 px-5">{s.product}</td>
                          <td className="py-4 px-5 text-[var(--ink-muted)]">{s.date}</td>
                          <td className="py-4 px-5 tabular-nums font-medium">
                            {formatTND(s.commissionTND)}
                          </td>
                          <td className="py-4 px-5">
                            <span
                              className={cn(
                                "px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] border",
                                s.status === "Payée"
                                  ? "border-emerald-500/40 text-emerald-500"
                                  : s.status === "Approuvée"
                                  ? "border-sky-500/40 text-sky-400"
                                  : "border-[#C4A46A]/40 text-[var(--accent-brass)]"
                              )}
                            >
                              {s.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Objectives */}
          {activeTab === "objectives" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  title: "Objectif hebdomadaire",
                  target: "8 flacons",
                  current: Math.min(salesList.length, 8),
                  total: 8,
                  bonus: "+50 TND",
                  deadline: "Dimanche 23h59",
                },
                {
                  title: "Challenge mensuel",
                  target: "30 flacons",
                  current: Math.min(salesList.length, 30),
                  total: 30,
                  bonus: "+200 TND",
                  deadline: "Fin du mois",
                },
                {
                  title: "Défi Onde Sombre",
                  target: "5 Oud Impérial",
                  current: Math.min(salesList.length, 5),
                  total: 5,
                  bonus: "1 flacon 50ml offert",
                  deadline: "Sous 10 jours",
                },
              ].map((obj) => {
                const pct = Math.min(100, Math.round((obj.current / obj.total) * 100));
                return (
                  <div
                    key={obj.title}
                    className="p-7 border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-5"
                  >
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)] block">
                        {obj.title}
                      </span>
                      <h3 className="font-display text-2xl font-normal">{obj.target}</h3>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs tabular-nums">
                        <span className="text-[var(--ink-muted)]">
                          {obj.current} / {obj.total}
                        </span>
                        <span className="text-[var(--accent-brass)]">{obj.bonus}</span>
                      </div>
                      <div className="w-full h-[2px] bg-[var(--border-hairline)]">
                        <div className="h-full bg-[#C4A46A]" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                    <p className="text-[11px] text-[var(--ink-muted)]">Échéance : {obj.deadline}</p>
                  </div>
                );
              })}
            </div>
          )}

          {/* Chat */}
          {activeTab === "chat" && (
            <div className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] h-[520px] flex flex-col">
              <div className="px-6 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between">
                <h2 className="font-display text-xl font-normal">Salon officiel du réseau</h2>
                <span className="text-[11px] text-[var(--ink-muted)]">
                  Modéré par la direction
                </span>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {chatMessages.map((m) => (
                  <div
                    key={m.id}
                    className={cn(
                      "max-w-lg p-4 text-xs sm:text-sm space-y-1 border",
                      m.role === "admin"
                        ? "border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
                        : "border-[#C4A46A]/40 bg-[#C4A46A]/10 ml-auto"
                    )}
                  >
                    <div className="flex justify-between gap-6 text-[10px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                      <span>{m.sender}</span>
                      <span className="tabular-nums">{m.time}</span>
                    </div>
                    <p className="leading-relaxed">{m.text}</p>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleSendMessage}
                className="p-4 border-t border-[var(--border-hairline)] flex gap-3"
              >
                <input
                  type="text"
                  placeholder="Écrire au réseau ou à la direction…"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  className="flex-1 atelier-input text-xs"
                />
                <button
                  type="submit"
                  aria-label="Envoyer le message"
                  className="px-5 py-2.5 luxury-btn-primary cursor-pointer"
                >
                  <Send className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </form>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
