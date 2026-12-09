"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Main, Inner, BrandBlock, PageTitle, Subtitle, Card, CenterText, ErrText, GlowPinkBtn, SmallPinkBtn, ScanCol, StepsBlock, StepLabel, StepLabelLeft, QrWrap, QrImg, SecretBlock, SecretHint, SecretCode, VerifyCol, HintText, CodeInput, ErrorSmall, BackLink, DoneCol, BigEmoji, DoneTitle, DoneHint } from "./page.styles";

type Step = "loading" | "scan" | "verify" | "done" | "error";

/* ── Component ─────────────────────────────────────────────── */

export default function Setup2FAPage() {
  const [step, setStep] = useState<Step>("loading");
  const [qr, setQr] = useState("");
  const [secret, setSecret] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/auth/totp-setup")
      .then((r) => r.json())
      .then((d) => {
        if (d.error) {
          setStep("error");
          return;
        }
        setQr(d.qr);
        setSecret(d.secret);
        setStep("scan");
      })
      .catch(() => setStep("error"));
  }, []);

  async function handleVerify() {
    if (code.replace(/\s/g, "").length !== 6) {
      setError("Enter the 6-digit code from your app.");
      return;
    }
    setSaving(true);
    setError("");
    const res = await fetch("/api/auth/totp-setup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret, code }),
    });
    const data = await res.json();
    setSaving(false);
    if (data.ok) {
      setStep("done");
    } else {
      setError(data.error ?? "Code mismatch — try again.");
    }
  }

  return (
    <Main>
      <Inner>
        <BrandBlock>
          <PageTitle>Set Up Authenticator</PageTitle>
          <Subtitle>Two-factor authentication required for all logins</Subtitle>
        </BrandBlock>

        <Card>
          {step === "loading" && (
            <CenterText>Generating QR code&hellip;</CenterText>
          )}

          {step === "error" && (
            <div style={{ textAlign: "center" }}>
              <ErrText>Failed to load setup. Are you logged in?</ErrText>
              <SmallPinkBtn onClick={() => router.push("/login")}>
                Back to Login
              </SmallPinkBtn>
            </div>
          )}

          {step === "scan" && (
            <ScanCol>
              <StepsBlock>
                <StepLabel>Step 1 &mdash; Install an authenticator app</StepLabel>
                <p>&bull; Google Authenticator</p>
                <p>&bull; Authy</p>
                <p>&bull; 1Password</p>
                <p>&bull; Apple Passwords (iOS 18+)</p>
              </StepsBlock>

              <StepLabelLeft>Step 2 &mdash; Scan this QR code</StepLabelLeft>

              {qr && (
                <QrWrap>
                  <QrImg src={qr} alt="TOTP QR Code" />
                </QrWrap>
              )}

              <SecretBlock>
                <SecretHint>Or enter this key manually:</SecretHint>
                <SecretCode>{secret}</SecretCode>
              </SecretBlock>

              <GlowPinkBtn onClick={() => setStep("verify")}>
                I&apos;ve scanned it &rarr;
              </GlowPinkBtn>
            </ScanCol>
          )}

          {step === "verify" && (
            <VerifyCol>
              <HintText>
                Enter the 6-digit code from your authenticator app to confirm
                setup.
              </HintText>
              <CodeInput
                type="text"
                inputMode="numeric"
                placeholder="000 000"
                value={code}
                onChange={(e) =>
                  setCode(e.target.value.replace(/[^0-9\s]/g, ""))
                }
                maxLength={7}
                onKeyDown={(e) => e.key === "Enter" && handleVerify()}
                autoFocus
              />
              {error && <ErrorSmall>{error}</ErrorSmall>}
              <GlowPinkBtn onClick={handleVerify} disabled={saving}>
                {saving ? "Verifying…" : "Confirm & Enable 2FA"}
              </GlowPinkBtn>
              <BackLink onClick={() => setStep("scan")}>
                &larr; Back to QR code
              </BackLink>
            </VerifyCol>
          )}

          {step === "done" && (
            <DoneCol>
              <BigEmoji>&#x2705;</BigEmoji>
              <div>
                <DoneTitle>2FA enabled!</DoneTitle>
                <DoneHint>
                  You&apos;ll need your authenticator on every login from now on.
                </DoneHint>
              </div>
              <GlowPinkBtn onClick={() => router.push("/verify-2fa")}>
                Continue &rarr;
              </GlowPinkBtn>
            </DoneCol>
          )}
        </Card>
      </Inner>
    </Main>
  );
}
