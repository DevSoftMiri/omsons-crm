"use client";
import { CheckCircle2, Info, X } from "lucide-react";
import { useEffect, useRef } from "react";

export type ToastMessage = { id: number; text: string; tone?: "info" | "success" };

export function Toast({ toast, onDismiss, duration = 4000 }: { toast: ToastMessage | null; onDismiss: () => void; duration?: number }) {
  const dismissRef = useRef(onDismiss);
  dismissRef.current = onDismiss;
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => dismissRef.current(), duration);
    return () => window.clearTimeout(timer);
  }, [toast?.id, duration]);

  if (!toast) return null;
  const success = toast.tone === "success";
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[200] flex justify-center px-4" role="status" aria-live="polite">
      <div className={`pointer-events-auto flex max-w-md items-start gap-3 rounded-xl px-4 py-3 text-sm font-semibold shadow-lg ring-1 ${success ? "bg-[#e5f8f2] text-[#065f46] ring-[#99e2cc]" : "bg-[#213343] text-white ring-black/10"}`}>
        {success ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <Info className="mt-0.5 h-4 w-4 shrink-0" />}
        <span className="min-w-0 flex-1">{toast.text}</span>
        <button type="button" aria-label="Dismiss notification" onClick={onDismiss} className="shrink-0 opacity-70 hover:opacity-100">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
