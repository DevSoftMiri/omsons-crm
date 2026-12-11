"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createHeaders, createIdempotencyKey } from "@/lib/idempotency";

const EMPTY_COLUMNS: never[] = [];
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";
export type AccountBoardColumn<T> = { id: string; name: string; ownerId: string; owner: { id: string; name: string }; placements: { company: T }[] };

export function useAccountBoard<T>(userId: string | undefined, archived: boolean, scope: "all" | "mine" = "all") {
  const [state, setState] = useState<{ userId?: string; scope?: "all" | "mine"; archived?: boolean; columns: AccountBoardColumn<T>[]; ready: boolean; error: string }>({ columns: [], ready: false, error: "" });
  const activeUser = useRef(userId);
  activeUser.current = userId;
  const activeScope = useRef({ userId, archived, scope });
  activeScope.current = { userId, archived, scope };
  const requestSequence = useRef(0);
  const request = useCallback(async (path: string, method = "GET", body?: unknown) => {
    const response = await fetch(`${API_URL}/account-board${path}`, { method, headers: createHeaders(createIdempotencyKey()), cache: "no-store", ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
    const result = await response.json().catch(() => null);
    if (!response.ok) throw new Error(typeof result?.message === "string" ? result.message : "Unable to save account columns");
    return result;
  }, []);
  const refresh = useCallback(async () => {
    if (!userId) return;
    const sequence = ++requestSequence.current;
    const columns = await request(`?archived=${archived}&scope=${scope}`) as AccountBoardColumn<T>[];
    if (activeScope.current.userId === userId && activeScope.current.archived === archived && activeScope.current.scope === scope && requestSequence.current === sequence) setState({ userId, scope, archived, columns, ready: true, error: "" });
  }, [userId, archived, scope, request]);
  useEffect(() => {
    let cancelled = false;
    setState({ userId, scope, archived, columns: [], ready: false, error: "" });
    if (!userId) return;
    void (async () => {
      // Only migrate data explicitly associated with this authenticated user.
      let legacy: { userId?: string; columns?: unknown; placements?: unknown } | null = null;
      try { legacy = JSON.parse(localStorage.getItem(`omsons-account-board:${userId}`) ?? "null"); } catch { /* No usable legacy preferences. */ }
      if (legacy?.userId === userId && Array.isArray(legacy.columns) && legacy.placements && typeof legacy.placements === "object") {
        await request("/import", "POST", { columns: legacy.columns, placements: legacy.placements });
        if (cancelled || activeUser.current !== userId) return;
        try { localStorage.removeItem(`omsons-account-board:${userId}`); } catch { /* Server import is idempotent. */ }
      }
      if (!cancelled) await refresh();
    })().catch((error: Error) => { if (!cancelled && activeUser.current === userId) setState({ userId, scope, archived, columns: [], ready: true, error: error.message }); });
    return () => { cancelled = true; };
  }, [userId, scope, archived, request, refresh]);
  useEffect(() => {
    if (!userId) return;
    const reload = () => { void refresh().catch((error: Error) => { if (activeUser.current === userId) setState((current) => ({ ...current, error: error.message })); }); };
    window.addEventListener("focus", reload);
    return () => window.removeEventListener("focus", reload);
  }, [userId, refresh]);
  const mutate = async (path: string, method: string, body: unknown) => {
    const result = await request(path, method, body);
    await refresh();
    return result;
  };
  const matches = state.userId === userId && state.scope === scope && state.archived === archived;
  return {
    columns: matches ? state.columns : EMPTY_COLUMNS,
    ready: matches && state.ready,
    error: matches ? state.error : "",
    refresh,
    create: (name: string) => mutate("/columns", "POST", { name }),
    rename: (id: string, name: string) => mutate(`/columns/${encodeURIComponent(id)}`, "PATCH", { name }),
    move: (companyId: string, targetColumnId?: string, sourceColumnId?: string) => mutate(`/placements/${encodeURIComponent(companyId)}`, "PATCH", { targetColumnId, sourceColumnId }),
  };
}
