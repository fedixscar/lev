"use client";

import React, { createContext, useContext, useState } from "react";
import { Check, AlertCircle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type ToastType = "success" | "error" | "info" | "luxury";

export interface Toast {
  id: string;
  title: string;
  message?: string;
  type: ToastType;
}

interface NotificationContextType {
  showToast: (title: string, message?: string, type?: ToastType) => void;
}

const NotificationContext = createContext<NotificationContextType | null>(null);

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = (title: string, message?: string, type: ToastType = "luxury") => {
    const id = `${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, title, message, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <NotificationContext.Provider value={{ showToast }}>
      {children}
      <div
        className="fixed bottom-20 sm:bottom-6 right-5 sm:right-6 z-[80] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
        aria-live="polite"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={cn(
              "pointer-events-auto flex items-start gap-3 px-5 py-4 border backdrop-blur-xl shadow-2xl transition-all duration-300 animate-in slide-in-from-bottom-4 rounded-[2px]",
              toast.type === "luxury" && "bg-[#110F0D]/95 border-[#C4A46A]/45 text-[#F4F0E8]",
              toast.type === "success" && "bg-[#111713]/95 border-emerald-500/40 text-emerald-50",
              toast.type === "error" && "bg-[#1E1012]/95 border-rose-500/45 text-rose-50",
              toast.type === "info" && "bg-[#121110]/95 border-[rgba(244,240,232,0.2)] text-[#F4F0E8]"
            )}
          >
            <div className="mt-0.5 shrink-0">
              {toast.type === "luxury" && (
                <span className="block w-2 h-2 rotate-45 bg-[#C4A46A] mt-1" />
              )}
              {toast.type === "success" && <Check className="w-4 h-4 text-emerald-400" />}
              {toast.type === "error" && <AlertCircle className="w-4 h-4 text-rose-400" />}
              {toast.type === "info" && <Info className="w-4 h-4 text-[#C4A46A]" />}
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-medium leading-snug">{toast.title}</p>
              {toast.message && (
                <p className="text-xs opacity-75 mt-0.5 leading-relaxed">{toast.message}</p>
              )}
            </div>

            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              className="opacity-60 hover:opacity-100 p-0.5 transition-opacity cursor-pointer"
              aria-label="Fermer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error("useNotification must be used within a NotificationProvider");
  }
  return context;
}
