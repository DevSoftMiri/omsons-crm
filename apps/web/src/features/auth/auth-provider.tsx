"use client";

import { createContext, useContext, useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";
export type CurrentUser = {
  id: string;
  email: string;
  name: string;
  roles: string[];
  designation?: string | null;
};
const AuthContext = createContext<{
  user: CurrentUser | null;
  loading: boolean;
  logout: () => Promise<void>;
}>({ user: null, loading: true, logout: async () => undefined });
const SESSION_USER_KEY = "omsons_session_user";
const GET_CACHE_TTL_MS = 5000;
const getCache = new Map<
  string,
  { expiresAt: number; body: string; status: number; statusText: string }
>();
const responseFromCache = (entry: {
  body: string;
  status: number;
  statusText: string;
}) =>
  new Response(entry.body, {
    status: entry.status,
    statusText: entry.statusText,
    headers: { "Content-Type": "application/json" },
  });
const requestWithTimeout = async (
  url: string,
  init: RequestInit = {},
  timeoutMs = 3000,
) => {
  let timeoutId: number | undefined;
  const timeoutResponse = new Promise<Response>((resolve) => {
    timeoutId = window.setTimeout(
      () =>
        resolve(
          new Response(
            JSON.stringify({ message: "CRM API request timed out." }),
            {
              status: 503,
              statusText: "Service Unavailable",
              headers: { "Content-Type": "application/json" },
            },
          ),
        ),
      timeoutMs,
    );
  });
  try {
    return await Promise.race([fetch(url, init), timeoutResponse]);
  } finally {
    if (timeoutId !== undefined) window.clearTimeout(timeoutId);
  }
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Keep the first render identical on the server and browser. Session storage
  // is hydrated in the effect below to avoid a server/client markup mismatch.
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const originalFetch = window.fetch;
    const handleAuthenticated = (event: Event) => {
      const nextUser = (event as CustomEvent<CurrentUser>).detail;
      if (!nextUser?.id) return;
      getCache.clear();
      setUser(nextUser);
      setLoading(false);
    };
    window.addEventListener("omsons-authenticated", handleAuthenticated);
    // Dead session: ask the API to drop its httpOnly cookies before going back
    // to the login route. Without this the cookies survive (scripts cannot
    // touch them), the web middleware still reads them as a session, and the
    // browser ping-pongs between "/" and the protected page forever. The
    // "signedout" flag keeps the login page reachable even if the API is down.
    let redirecting = false;
    const redirectToLogin = async () => {
      if (redirecting) return;
      redirecting = true;
      try {
        await Promise.race([
          originalFetch(`${API_URL}/auth/logout`, {
            method: "POST",
            credentials: "include",
          }),
          new Promise((resolve) => window.setTimeout(resolve, 2000)),
        ]);
      } catch {
        /* The redirect below still has to happen if the API is unreachable. */
      }
      window.location.replace("/?signedout=1");
    };

    let refreshing: Promise<Response> | null = null;
    const refreshSession = () => {
      if (!refreshing) {
        refreshing = requestWithTimeout(`${API_URL}/auth/refresh`, {
          method: "POST",
          credentials: "include",
        }).finally(() => {
          refreshing = null;
        });
      }
      return refreshing;
    };
    window.fetch = async (input, init = {}) => {
      const url =
        typeof input === "string"
          ? input
          : input instanceof URL
            ? input.toString()
            : input.url;
      const nextInit = url.startsWith(API_URL)
        ? { ...init, credentials: "include" as RequestCredentials }
        : init;
      const method = (
        nextInit.method ?? (input instanceof Request ? input.method : "GET")
      ).toUpperCase();
      const cacheable =
        url.startsWith(API_URL) &&
        method === "GET" &&
        nextInit.cache !== "no-store" &&
        !url.endsWith("/auth/me");
      if (cacheable) {
        const cached = getCache.get(url);
        if (cached && cached.expiresAt > Date.now())
          return responseFromCache(cached);
        if (cached) getCache.delete(url);
      } else if (url.startsWith(API_URL) && method !== "GET") {
        getCache.clear();
      }
      let response: Response;
      try {
        response = await originalFetch(input, nextInit);
      } catch {
        // Fetch may reject on API outages or cancellation. Return a quiet
        // response so neither the auth wrapper nor background polling leaks an
        // unhandled TypeError/AbortError into the Next runtime overlay.
        return new Response(
          JSON.stringify({
            message: `Unable to connect to the CRM API at ${API_URL}.`,
          }),
          {
            status: 503,
            statusText: "Service Unavailable",
            headers: { "Content-Type": "application/json" },
          },
        );
      }
      if (cacheable && response.ok) {
        try {
          const body = await response.clone().text();
          getCache.set(url, {
            body,
            expiresAt: Date.now() + GET_CACHE_TTL_MS,
            status: response.status,
            statusText: response.statusText,
          });
        } catch {
          // Caching is optional; do not fail the request if the response body
          // cannot be cloned or read (for example after cancellation).
        }
      }
      if (
        !url.startsWith(API_URL) ||
        response.status !== 401 ||
        url.endsWith("/auth/login") ||
        url.endsWith("/auth/refresh") ||
        url.endsWith("/auth/logout")
      )
        return response;
      const refreshed = await refreshSession().catch(() => null);
      if (!refreshed?.ok) {
        if (window.location.pathname !== "/") void redirectToLogin();
        return response;
      }
      try {
        return await originalFetch(input, nextInit);
      } catch {
        return new Response(
          JSON.stringify({
            message: `Unable to connect to the CRM API at ${API_URL}.`,
          }),
          {
            status: 503,
            statusText: "Service Unavailable",
            headers: { "Content-Type": "application/json" },
          },
        );
      }
    };
    let hasCachedUser = false;
    try {
      const stored = window.sessionStorage.getItem(SESSION_USER_KEY);
      if (stored) {
        setUser(JSON.parse(stored) as CurrentUser);
        hasCachedUser = true;
        setLoading(false);
      }
    } catch {
      /* Ignore malformed or unavailable session storage. */
    }

    // No usable session: drop whatever is cached and send the browser back to
    // the login route instead of leaving a protected page stuck on a spinner.
    const clearSession = () => {
      setUser(null);
      setLoading(false);
      try {
        window.sessionStorage.removeItem(SESSION_USER_KEY);
      } catch {
        /* Ignore unavailable session storage. */
      }
      if (window.location.pathname !== "/") void redirectToLogin();
    };

    const loadSession = async () => {
      let response = await requestWithTimeout(`${API_URL}/auth/me`, {
        credentials: "include",
      });
      if (response.status === 401) {
        const refreshed = await refreshSession().catch(() => null);
        if (refreshed?.ok)
          response = await requestWithTimeout(`${API_URL}/auth/me`, {
            credentials: "include",
          });
      }
      if (response.ok) {
        const nextUser = (await response.json().catch(() => null)) as
          | CurrentUser
          | null;
        if (nextUser?.id) {
          setUser(nextUser);
          try {
            window.sessionStorage.setItem(
              SESSION_USER_KEY,
              JSON.stringify(nextUser),
            );
          } catch {
            /* Ignore unavailable session storage. */
          }
        } else {
          clearSession();
        }
      } else if (response.status === 401 || !hasCachedUser) {
        // 401 means the session is gone. Any other failure with nothing cached
        // leaves us with no user to render, so the login screen is the only
        // sensible destination.
        clearSession();
      }
    };
    loadSession()
      .catch(() => {
        /* Keep a cached session visible while the API is temporarily unavailable. */
        if (!hasCachedUser) clearSession();
      })
      .finally(() => {
        setLoading(false);
      });
    return () => {
      window.fetch = originalFetch;
      window.removeEventListener("omsons-authenticated", handleAuthenticated);
    };
  }, []);
  const logout = async () => {
    try {
      await fetch(`${API_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch {
      /* The local session is cleared even if the API is unavailable. */
    }
    setUser(null);
    window.sessionStorage.removeItem(SESSION_USER_KEY);
    // "signedout" guarantees the login page even if clearing the cookies failed.
    window.location.assign("/?signedout=1");
  };
  return (
    <AuthContext.Provider value={{ user, loading, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
export const useAuth = () => useContext(AuthContext);
