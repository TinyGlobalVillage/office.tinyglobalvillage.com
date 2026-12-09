"use client";

import { useState, useEffect, useRef, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Main, TopGlow, Inner, BrandBlock, CompanyLabel, PageTitle, Subtitle, Card, FormCol, HintText, CodeInput, ErrorText, GlowPinkBtn, SignOutLink, PasskeyBtn, LinkBtn, OrText, SetupCol, SetupHint, LoadingText } from "./page.styles";

/* ── VerifyForm ────────────────────────────────────────────── */

function VerifyForm() {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [passkeyLoading, setPasskeyLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    fetch("/api/auth/totp-verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: "000000" }),
    })
      .then((r) => r.json())
      .then((d) => {
        // In the mandatory-2FA model, the proxy sends non-enrolled users to
        // /setup-2fa, so this page should only be reached by enrolled users.
        // If somehow reached without enrollment, surface the setup prompt.
        if (d.error === "2FA not configured") setNeedsSetup(true);
      })
      .catch(() => {});
  }, []);

  const handleVerify = useCallback(
    async (codeOverride?: string) => {
      const clean = (codeOverride ?? code).replace(/\s/g, "");
      if (clean.length !== 6) return;
      setLoading(true);
      setError("");
      const res = await fetch("/api/auth/totp-verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: clean }),
      });
      const data = await res.json();
      setLoading(false);
      if (data.ok) {
        // Land on the intended destination; never strand the user on an auth
        // screen (/verify-2fa, /login, /setup-*).
        const cb = searchParams.get("callbackUrl");
        const redirectTo =
          cb && cb.startsWith("/") && !/^\/(login|verify-2fa|setup-2fa|setup-passkey)/.test(cb)
            ? cb
            : "/dashboard";
        router.push(redirectTo);
        router.refresh();
      } else {
        setError(data.error ?? "Invalid code. Try again.");
        setShaking(true);
        setTimeout(() => {
          setShaking(false);
          setCode("");
          setTimeout(() => inputRef.current?.focus(), 50);
        }, 500);
      }
    },
    [code, router, searchParams]
  );

  useEffect(() => {
    const clean = code.replace(/\s/g, "");
    if (clean.length === 6 && !loading) {
      handleVerify(clean);
    }
  }, [code]); // eslint-disable-line react-hooks/exhaustive-deps

  // Re-verify with a passkey (usernameless). The server resolves the account
  // from the assertion's userHandle and sets the 2FA cookie. This is what a
  // passkey-only user uses when their 2FA cookie has expired mid-session.
  function handlePasskey() {
    // Local WebAuthn ceremony RETIRED (F19, 2026-07-03) — a fresh IdP login
    // (prompt=login) re-mints the session fully 2FA-verified, which is what
    // the expired-2FA-cookie case needs.
    setError("");
    setPasskeyLoading(true);
    window.location.href = `/api/auth/oidc/login?prompt=login&returnTo=${encodeURIComponent(
      searchParams.get("callbackUrl") || "/dashboard",
    )}`;
  }

  async function signOutTo(path: string) {
    const { signOut } = await import("next-auth/react");
    const { clearAllDrawerState } = await import("@/app/lib/drawerPersist");
    clearAllDrawerState();
    signOut({ callbackUrl: path });
  }

  if (needsSetup) {
    // No TOTP configured. A passkey-only user belongs here — offer the passkey
    // first; the authenticator-app path is the secondary option.
    return (
      <FormCol>
        <HintText>Confirm it&apos;s you with your passkey.</HintText>
        <PasskeyBtn onClick={handlePasskey} disabled={passkeyLoading}>
          {passkeyLoading ? "Waiting for browser…" : "🔑 Verify with Passkey"}
        </PasskeyBtn>
        {error && <ErrorText>{error}</ErrorText>}
        <SetupCol>
          <SetupHint>No authenticator app set up on this account.</SetupHint>
          <SignOutLink onClick={() => router.push("/setup-2fa")}>
            Set up an authenticator app &rarr;
          </SignOutLink>
        </SetupCol>
        <SignOutLink onClick={() => signOutTo("/login")}>
          Sign out &amp; start over
        </SignOutLink>
      </FormCol>
    );
  }

  return (
    <FormCol>
      <HintText>Confirm it&apos;s you with your passkey.</HintText>
      <PasskeyBtn onClick={handlePasskey} disabled={passkeyLoading}>
        {passkeyLoading ? "Waiting for browser…" : "🔑 Verify with Passkey"}
      </PasskeyBtn>

      <OrText>— or enter your authenticator code —</OrText>

      <CodeInput
        ref={inputRef}
        type="text"
        inputMode="numeric"
        placeholder="000 000"
        value={code}
        onChange={(e) => {
          setError("");
          setCode(e.target.value.replace(/[^0-9\s]/g, ""));
        }}
        maxLength={7}
        onKeyDown={(e) => {
          if (e.key === "Enter") handleVerify();
        }}
        disabled={loading}
        $hasError={!!error}
        $shaking={shaking}
      />

      {error && <ErrorText>{error}</ErrorText>}

      <GlowPinkBtn onClick={() => handleVerify()} disabled={loading}>
        {loading ? "Verifying…" : "Verify Code"}
      </GlowPinkBtn>

      <HintText>
        Lost your device?{" "}
        <LinkBtn type="button" onClick={() => signOutTo("/login")}>
          Use a recovery code
        </LinkBtn>
      </HintText>

      <SignOutLink onClick={() => signOutTo("/login")}>
        Sign out &amp; start over
      </SignOutLink>
    </FormCol>
  );
}

/* ── Page ──────────────────────────────────────────────────── */

export default function VerifyTwoFactorPage() {
  return (
    <Main>
      <TopGlow />
      <Inner>
        <BrandBlock>
          <CompanyLabel>TGV Office</CompanyLabel>
          <PageTitle>Two-Factor Auth</PageTitle>
          <Subtitle>Required for all access</Subtitle>
        </BrandBlock>

        <Card>
          <Suspense fallback={<LoadingText>Loading&hellip;</LoadingText>}>
            <VerifyForm />
          </Suspense>
        </Card>
      </Inner>
    </Main>
  );
}
