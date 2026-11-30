"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Shared by the /kontaktai and /registracija forms (spam protection, Piotr 30.11.2026):
 * - asks /api/contact for a form token when the form appears; the server refuses requests without one or sent within
 *   a few seconds of it (see src/lib/contact/token.ts);
 * - a trap field that people never see or reach with the keyboard; bots fill every input.
 */
export function useContactGuard() {
  const [token, setToken] = useState<string | null>(null);
  const [trap, setTrap] = useState("");
  const asked = useRef(false);

  const fetchToken = useCallback(async () => {
    try {
      const res = await fetch("/api/contact", { cache: "no-store" });
      if (!res.ok) return null;
      const data = (await res.json()) as { token?: string };
      if (data.token) setToken(data.token);
      return data.token ?? null;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    if (asked.current) return;
    asked.current = true;
    void fetchToken();
  }, [fetchToken]);

  /** Fields to add to the JSON body. Asks again if the first request for a token failed. */
  const guardFields = useCallback(async () => {
    const t = token ?? (await fetchToken());
    return { token: t ?? undefined, website: trap || undefined };
  }, [token, trap, fetchToken]);

  const trapField = (
    <div aria-hidden="true" className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden">
      <label>
        Palikite tuščią
        <input
          type="text"
          name="reamed_hp_field"
          tabIndex={-1}
          autoComplete="off"
          value={trap}
          onChange={(e) => setTrap(e.target.value)}
        />
      </label>
    </div>
  );

  return { guardFields, trapField };
}

export type ContactError = "spam" | "email" | "stale" | "other";

/** What the server's refusal means for the person filling the form. */
export async function contactError(res: Response): Promise<ContactError> {
  try {
    const data = (await res.json()) as { error?: string };
    if (data.error === "spam" || data.error === "email" || data.error === "stale") return data.error;
  } catch {
    // not JSON
  }
  return "other";
}
