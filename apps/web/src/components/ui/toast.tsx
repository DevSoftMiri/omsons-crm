"use client";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { useEffect, useRef } from "react";

export type ToastMessage = { id: number; text: string; tone?: "info" | "success" | "error" };

// One entry per tone, so a caller only ever picks a word and never a colour.
const TONES = {
  success: {
    icon: CheckCircle2,
    className: "bg-[#e5f8f2] text-[#065f46] ring-[#99e2cc]",
    iconClassName: "text-[#0d9488]",
  },
  error: {
    icon: AlertCircle,
    className: "bg-[#fff1f0] text-[#9f1d17] ring-[#f5bfba]",
    iconClassName: "text-[#d92d20]",
  },
  info: {
    icon: Info,
    className: "bg-[#213343] text-white ring-black/10",
    iconClassName: "text-white/80",
  },
} as const;

export function Toast({
  toast,
  onDismiss,
  duration = 4000,
  position = "bottom",
}: {
  toast: ToastMessage | null;
  onDismiss: () => void;
  duration?: number;
  position?: "top" | "bottom";
}) {
  const dismissRef = useRef(onDismiss);
  dismissRef.current = onDismiss;
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => dismissRef.current(), duration);
    return () => window.clearTimeout(timer);
  }, [toast?.id, duration]);

  if (!toast) return null;
  const tone = TONES[toast.tone ?? "info"];
  const Icon = tone.icon;
  return (
    <div
      className={`pointer-events-none fixed inset-x-0 z-[200] flex justify-center px-4 ${position === "top" ? "top-6" : "bottom-6"}`}
      role="status"
      aria-live="polite"
    >
      <div
        // Keyed on the id so a second message replays the entrance animation
        // instead of silently swapping the text of the one already on screen.
        key={toast.id}
        className={`pointer-events-auto flex max-w-md items-start gap-3 rounded-xl px-4 py-3 text-sm font-semibold shadow-[0_10px_30px_rgba(33,51,67,0.18)] ring-1 ${tone.className} ${position === "top" ? "animate-[toast-in-top_180ms_ease-out]" : "animate-[toast-in-bottom_180ms_ease-out]"}`}
      >
        <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${tone.iconClassName}`} aria-hidden="true" />
        <span className="min-w-0 flex-1">{toast.text}</span>
        <button type="button" aria-label="Dismiss notification" onClick={onDismiss} className="shrink-0 opacity-70 transition hover:opacity-100">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
