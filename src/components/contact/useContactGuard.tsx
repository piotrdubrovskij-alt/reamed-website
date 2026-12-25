"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MIN_FILL_SECONDS } from "@/lib/contact/spam";

const FRESH_TOKEN_WAIT_MS = (MIN_FILL_SECONDS + 0.5) * 1000;

/**
 * Shared by the /kontaktai and /registracija forms (spam protection, Piotr 30.11.2026):
 * - asks /api/contact for a form token when the form appears; the server refuses requests without one or sent within
 *   a few seconds of it (see src/lib/contact/token.ts). One token sends one letter: when it is spent or a day old, the
 *   form takes a new one, waits those few seconds and sends again, and the person only sees «Siunčiama…» a bit longer;
 * - a trap field that people never see or reach with the keyboard; bots fill every input.
 */
export function useContactGuard() {
  const token = useRef<string | null>(null);
  const [trap, setTrap] = useState("");
  const asked = useRef(false);

  const fetchToken = useCallback(async () => {
    try {
      const res = await fetch("/api/contact", { cache: "no-store" });
      if (!res.ok) return null;
      const data = (await res.json()) as { token?: string };
      token.current = data.token ?? null;
      return token.current;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    if (asked.current) return;
    asked.current = true;
    void fetchToken();
  }, [fetchToken]);

  /** Sends the form's fields with the token and the trap; the caller reads the answer. */
  const send = useCallback(
    async (fields: Record<string, unknown>, signal: AbortSignal): Promise<Response> => {
      const post = (t: string | null) =>
        fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal,
          body: JSON.stringify({ ...fields, token: t ?? undefined, website: trap || undefined }),
        });

      let res = await post(token.current ?? (await fetchToken()));
      if (res.status === 409) {
        const fresh = await fetchToken();
        if (fresh) {
          await new Promise((resolve) => setTimeout(resolve, FRESH_TOKEN_WAIT_MS));
          signal.throwIfAborted();
          res = await post(fresh);
        }
      }
      // The next letter from this page needs its own token.
      if (res.ok) void fetchToken();
      return res;
    },
    [trap, fetchToken],
  );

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

  return { send, trapField };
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

/** A letter marked as suspicious is not counted as a request in the statistics. */
export async function isFlagged(res: Response): Promise<boolean> {
  try {
    return ((await res.json()) as { review?: boolean }).review === true;
  } catch {
    return false;
  }
}
