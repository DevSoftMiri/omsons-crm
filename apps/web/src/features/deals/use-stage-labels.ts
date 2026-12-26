"use client";

import { useCallback, useEffect, useState } from "react";
import { createHeaders, createIdempotencyKey } from "@/lib/idempotency";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

/**
 * Board headings renamed by the signed-in person. The stage itself, and every
 * deal on it, keep their real name: only this person's view changes.
 */
export function useStageLabels(userId?: string) {
  const [labels, setLabels] = useState<Record<string, string>>({});
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    if (!userId) return;
    try {
      const response = await fetch(`${API_URL}/stage-labels`, {
        headers: createHeaders(createIdempotencyKey()),
        cache: "no-store",
      });
      if (!response.ok) throw new Error("Unable to load your board names");
      setLabels((await response.json()) as Record<string, string>);
      setError("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load your board names");
    } finally {
      setReady(true);
    }
  }, [userId]);

  useEffect(() => {
    setReady(false);
    setLabels({});
    void refresh();
  }, [refresh]);

  /** Pass an empty label, or the stage's real name, to go back to the default. */
  const rename = useCallback(
    async (stageId: string, label: string, fallback: string) => {
      const previous = labels;
      const trimmed = label.trim().replace(/\s+/g, " ");
      setLabels((current) => {
        const next = { ...current };
        if (!trimmed || trimmed === fallback) delete next[stageId];
        else next[stageId] = trimmed;
        return next;
      });
      try {
        const response = await fetch(`${API_URL}/stage-labels/${encodeURIComponent(stageId)}`, {
          method: "PATCH",
          headers: createHeaders(createIdempotencyKey()),
          body: JSON.stringify({ label: trimmed }),
        });
        if (!response.ok) {
          const payload = (await response.json().catch(() => null)) as { message?: string } | null;
          throw new Error(payload?.message || "Unable to save this board name");
        }
        setError("");
      } catch (caught) {
        setLabels(previous);
        setError(caught instanceof Error ? caught.message : "Unable to save this board name");
      }
    },
    [labels],
  );

  const labelFor = useCallback(
    (stageId: string, fallback: string) => labels[stageId] ?? fallback,
    [labels],
  );

  return { labels, labelFor, rename, ready, error, refresh };
}
