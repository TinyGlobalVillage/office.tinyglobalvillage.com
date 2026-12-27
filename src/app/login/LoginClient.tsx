"use client";

import { useState, useEffect, FormEvent, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Main, TopGlow, Inner, BrandBlock, CompanyLabel, BrandTitle, SubLabel, FormCard, InternalNote, Footer, TabBar, Tab, FormCol, FormInner, FieldWrap, Label, Input, ErrText, GlowPinkBtn, PasskeyBtn, HintText, LinkBtn } from "./LoginClient.styles";

type Method = "passkey" | "recovery";

/* ── Sub-components ────────────────────────────────────────── */

function Field({
  label,
  type,
  value,
  onChange,
  autoComplete,
}: {
  label: string;
  type: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete?: string;
}) {
  return (
    <FieldWrap>
      <Label>{label}</Label>
      <Input
        type={type}
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
      />
    </FieldWrap>
  );
}

function ErrMsg({ msg }: { msg: string }) {
  return <ErrText>{msg}</ErrText>;
}

function SubmitBtn({ loading, label }: { loading: boolean; label: string }) {
  return (
    <GlowPinkBtn type="submit" disabled={loading}>
      {loading ? "Please wait…" : label}
    </GlowPinkBtn>
  );
}

/* ── LoginForm ─────────────────────────────────────────────── */

const REMEMBER_USER_KEY = "tgv-office-remember-user";
const REMEMBER_FLAG_KEY = "tgv-office-remember-enabled";

/** What the server page already knows about this visit. */
export type LoginProps = {
  /** Where a successful sign-in lands: a checked local path. */
  callbackUrl: string;
  /** The passkey ceremony runs at the identity provider (AUTH_IDP=keycloak). */
  keycloak: boolean;
  /** Email of a member who IS signed in to TGV but is not Office staff. */
  notStaff?: string;
  /** The ?error a failed sign-in came back with. */
  error?: string;
};

function errorText(code: string | undefined): string {
  if (!code) return "";
  if (code === "not_staff" || code === "not_a_member") return "That account can't open Office. Sign in with a staff account.";
  return "Sign-in didn't finish. Try again.";
}

function LoginForm({ callbackUrl, keycloak, notStaff, error: cameBackWith }: LoginProps) {
  const [method, setMethod] = useState<Method>("passkey");
  const [username, setUsername] = useState("");
  const [recoveryUsername, setRecoveryUsername] = useState("");
  const [recoveryCode, setRecoveryCode] = useState("");
  const [error, setError] = useState(errorText(cameBackWith));
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const [remember, setRemember] = useState(true);
  const router = useRouter();

  // Hydrate pre-fill + remember preference from localStorage on mount.
  useEffect(() => {
    try {
      const savedFlag = window.localStorage.getItem(REMEMBER_FLAG_KEY);
      const flag = savedFlag === null ? true : savedFlag === "1";
      setRemember(flag);
      if (flag) {
        const savedUser = window.localStorage.getItem(REMEMBER_USER_KEY);
        if (savedUser) {
          setUsername(savedUser);
        }
      }
    } catch { /* ignore */ }
  }, []);

  const persistRemember = (u: string) => {
    try {
      window.localStorage.setItem(REMEMBER_FLAG_KEY, remember ? "1" : "0");
      if (remember && u) window.localStorage.setItem(REMEMBER_USER_KEY, u);
      else window.localStorage.removeItem(REMEMBER_USER_KEY);
    } catch { /* ignore */ }
  };

  function handlePasskey() {
    // Local WebAuthn ceremony RETIRED (F19, 2026-07-03) — the passkey lives
    // at the IdP. Any render of this view (e.g. ?recovery=1 then switching
    // back) forwards into the OIDC flow; prompt=login = ceremony always.
    setError("");
    setInfo("");
    setLoading(true);
    window.location.href = `/api/auth/oidc/login?prompt=login&returnTo=${encodeURIComponent(
      callbackUrl || "/dashboard",
    )}`;
  }

  async function handleRecovery(e: FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/recovery/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: recoveryUsername.trim(),
          code: recoveryCode.trim(),
          callbackUrl,
        }),
      });
      const data = await res.json();
      setLoading(false);
      if (data.ok) {
        if (recoveryUsername.trim()) persistRemember(recoveryUsername.trim());
        if (data.low) {
          // Non-blocking heads-up; the dashboard can prompt to regenerate.
          try { window.sessionStorage.setItem("tgv-recovery-low", "1"); } catch { /* ignore */ }
        }
        router.push(data.redirectTo || "/dashboard");
        router.refresh();
      } else {
        setError(data.error ?? "Invalid recovery code.");
      }
    } catch {
      setLoading(false);
      setError("Something went wrong. Try again.");
    }
  }

  return (
    <FormCol>
      {/* Passkey is the SINGLE standing login (passkey-only cutover, 2026-06-04;
          legacy NextAuth login fully retired 2026-06-05). Break-glass is the
          "Use a recovery code" link below + audited admin reset — the password
          credentials provider and magic-link routes were DELETED, not just
          gated. */}
      <TabBar>
        <Tab
          $active={method === "passkey" || method === "recovery"}
          onClick={() => { setMethod("passkey"); setError(""); setInfo(""); }}
        >
          Passkey
        </Tab>
      </TabBar>

      {method === "passkey" && notStaff && (
        <FormCol>
          <ErrText role="alert">
            You&rsquo;re signed in as {notStaff}. That account isn&rsquo;t Office staff.
          </ErrText>
          {keycloak && (
            // A POST, so no link can end someone's sign-in for them. The route
            // ends the identity provider's session first: while it still
            // belongs to this account, its page offers nobody else.
            <FormInner method="POST" action="/api/auth/oidc/switch">
              <input type="hidden" name="returnTo" value={callbackUrl} />
              <PasskeyBtn type="submit">Sign in with another account</PasskeyBtn>
            </FormInner>
          )}
          <HintText>
            <LinkBtn
              type="button"
              onClick={() => { setMethod("recovery"); setError(""); setInfo(""); }}
            >
              Use a recovery code
            </LinkBtn>
          </HintText>
        </FormCol>
      )}

      {method === "passkey" && !notStaff && (
        <FormCol>
          <HintText>
            Tap below and confirm with Face ID, Touch ID, your device PIN, or
            your phone. No username or password needed.
          </HintText>
          {error && <ErrMsg msg={error} />}
          <PasskeyBtn onClick={handlePasskey} disabled={loading}>
            {loading ? "Waiting for browser…" : "🔑 Sign In with Passkey"}
          </PasskeyBtn>
          <HintText>
            Lost your device?{" "}
            <LinkBtn
              type="button"
              onClick={() => { setMethod("recovery"); setError(""); setInfo(""); }}
            >
              Use a recovery code
            </LinkBtn>
          </HintText>
        </FormCol>
      )}

      {/* Password + magic-link login forms removed in the passkey-only cutover
          (2026-06-04); their backends (the NextAuth credentials provider +
          magic-link routes) were DELETED in the 2026-06-05 retire. Recovery
          codes (below) + audited admin reset are the only break-glass. */}

      {method === "recovery" && (
        <FormInner onSubmit={handleRecovery}>
          <HintText>
            Enter your username and one of your saved recovery codes. Each code
            works once. TGV Office will never ask for a recovery code anywhere
            except this page — treat any other request as a scam.
          </HintText>
          <Field
            label="Username"
            type="text"
            value={recoveryUsername}
            onChange={setRecoveryUsername}
            autoComplete="username"
          />
          <Field
            label="Recovery code"
            type="text"
            value={recoveryCode}
            onChange={setRecoveryCode}
            autoComplete="one-time-code"
          />
          {error && <ErrMsg msg={error} />}
          <SubmitBtn loading={loading} label="Sign In with Recovery Code" />
          <HintText>
            <LinkBtn
              type="button"
              onClick={() => { setMethod("passkey"); setError(""); setInfo(""); }}
            >
              ← Back to passkey
            </LinkBtn>
          </HintText>
        </FormInner>
      )}
    </FormCol>
  );
}

/* ── Page ──────────────────────────────────────────────────── */

export default function LoginPage(props: LoginProps) {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_DEV_AUTO_LOGIN) {
      signIn("dev", { callbackUrl: "/dashboard" });
    }
  }, []);

  return (
    <Main>
      <TopGlow />
      <Inner>
        <BrandBlock>
          <CompanyLabel>Tiny Global Village LLC</CompanyLabel>
          <BrandTitle>TGV</BrandTitle>
          <SubLabel>Office</SubLabel>
        </BrandBlock>

        <FormCard>
          <InternalNote>Internal access only</InternalNote>
          <Suspense
            fallback={
              <HintText>Loading&hellip;</HintText>
            }
          >
            <LoginForm {...props} />
          </Suspense>
        </FormCard>

        <Footer>Authorized personnel only &middot; 2FA required</Footer>
      </Inner>
    </Main>
  );
}
