import { useEffect, useState } from "react";
import { allowConsent, leaveTo, readConsent, type ConsentRequest } from "../lib/oauthConsent";

export interface ConsentState {
  /** null until the server has checked the request. */
  request: ConsentRequest | null;
  error: string | null;
  /** True from the click on Allow until the page is left or an error arrives. */
  sending: boolean;
  allow: () => Promise<void>;
}

function useRequest(query: string, setError: (error: string) => void): ConsentRequest | null {
  const [request, setRequest] = useState<ConsentRequest | null>(null);
  useEffect(() => {
    let alive = true;
    void readConsent(query).then((a) => {
      if (!alive) return;
      if ("redirect" in a) leaveTo(a.redirect);
      else if ("error" in a) setError(a.error);
      else setRequest(a);
    });
    return () => {
      alive = false;
    };
  }, [query, setError]);
  return request;
}

/** Checks the sign-in request in `query`, and sends the person back to the app once they allow it. */
export function useConsent(query: string): ConsentState {
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const request = useRequest(query, setError);
  const allow = async () => {
    setSending(true);
    setError(null);
    const a = await allowConsent(query);
    if ("redirect" in a) return leaveTo(a.redirect);
    setSending(false);
    setError("error" in a ? a.error : "request_failed");
  };
  return { request, error, sending, allow };
}
