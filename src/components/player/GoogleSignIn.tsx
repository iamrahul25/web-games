"use client";

import { useEffect, useRef } from "react";
import { signInWithGoogle, type AccountState } from "@/lib/player/account";
import { useAccount } from "@/lib/player/hooks";

interface GoogleId {
  accounts: {
    id: {
      initialize: (o: { client_id: string; callback: (r: { credential: string }) => void }) => void;
      renderButton: (el: HTMLElement, o: Record<string, unknown>) => void;
    };
  };
}

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
/** This site is set up for signing in. The server may still be down; then the button says so after a try. */
export const SET_UP = !!CLIENT_ID && !!process.env.NEXT_PUBLIC_API_URL;

/** Whether to offer signing in: nobody is signed in, and the site is set up for it (also when the server can't be reached). */
export const canSignIn = (account: AccountState) => account.status === "signed-out" || (account.status === "unavailable" && SET_UP);

function loadScript(): Promise<void> {
  const w = window as unknown as { google?: GoogleId };
  if (w.google?.accounts) return Promise.resolve();
  let script = document.querySelector<HTMLScriptElement>("script[data-gsi]");
  if (!script) {
    script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.dataset.gsi = "1";
    document.head.appendChild(script);
  }
  return new Promise((resolve) => script.addEventListener("load", () => resolve(), { once: true }));
}

/** Google's own "Sign in with Google" button. Signing in merges this browser's progress into the account. */
export default function GoogleSignIn({ width = 260, text = "continue_with", light = false }: { width?: number; text?: "signin_with" | "continue_with"; /** Always the white button, for coloured cards. */ light?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const account = useAccount();

  useEffect(() => {
    if (!CLIENT_ID) return;
    let cancelled = false;
    loadScript().then(() => {
      const google = (window as unknown as { google?: GoogleId }).google;
      if (cancelled || !google || !ref.current) return;
      google.accounts.id.initialize({ client_id: CLIENT_ID, callback: ({ credential }) => signInWithGoogle(credential) });
      const html = document.documentElement;
      const dark = !light && (html.dataset.theme === "dark" || (!html.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches));
      google.accounts.id.renderButton(ref.current, { theme: dark ? "filled_black" : "outline", size: "large", shape: "pill", text, width });
    });
    return () => {
      cancelled = true;
    };
  }, [width, text, light]);

  if (!SET_UP) return <p className="pl-muted text-sm">Sign-in isn&apos;t available right now.</p>;
  return (
    <div className="flex flex-col items-center gap-2">
      <div ref={ref} className="min-h-[44px]" style={{ minWidth: width, colorScheme: "light" /* on a dark page the browser paints Google's frame white otherwise */ }} />
      {account.status === "signed-out" && account.error && <p className="pl-signin-error text-sm text-[#e5484d]">{account.error}</p>}
    </div>
  );
}
