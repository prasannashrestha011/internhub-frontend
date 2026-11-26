"use client";

import axios from "axios";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useRef, useState } from "react";
import { CodeXml } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authService } from "@/src/services/auth";
import type { ApiErrorResponse } from "@/src/types/auth";

export default function VerifyEmail() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const emailInput = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState(searchParams.get("email") ?? "");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState(searchParams.get("sent") === "false"
    ? "Your account was created, but we could not send your code. Try resending in 60 seconds."
    : searchParams.get("sent") === "true" ? "Check your inbox and spam folder for your confirmation code." : "");
  const [busy, setBusy] = useState<"verify" | "resend" | null>(null);
  const [resendAfter, setResendAfter] = useState(searchParams.has("sent") ? 60 : 0);

  useEffect(() => {
    if (resendAfter === 0) return;
    const timer = window.setTimeout(() => setResendAfter((seconds) => Math.max(0, seconds - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [resendAfter]);

  function showError(error: unknown) {
    if (axios.isAxiosError<ApiErrorResponse>(error)) {
      setError(error.response?.data.message ?? "Unable to confirm your email. Please try again.");
      const retry = Number(error.response?.headers["retry-after"]);
      if (Number.isFinite(retry) && retry > 0) setResendAfter(Math.ceil(retry));
    } else {
      setError("Unable to confirm your email. Please try again.");
    }
  }

  async function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setBusy("verify");
    try {
      await authService.verifyEmail(email.trim(), code);
      router.replace(`/login?${new URLSearchParams({ verified: "true", email: email.trim() })}`);
    } catch (error) {
      showError(error);
    } finally {
      setBusy(null);
    }
  }

  async function resend() {
    if (!emailInput.current?.reportValidity()) return;
    setError("");
    setMessage("");
    setBusy("resend");
    try {
      const response = await authService.resendVerification(email.trim());
      setMessage(response.message);
      setCode("");
      setResendAfter(response.data.resend_after_seconds);
    } catch (error) {
      showError(error);
    } finally {
      setBusy(null);
    }
  }

  return (
    <main className="flex min-h-svh items-center justify-center bg-background px-5 py-12">
      <div className="flex w-full max-w-md flex-col gap-8">
        <Link className="flex items-center justify-center gap-3 text-lg font-bold text-foreground" href="/">
          <CodeXml className="size-8 text-primary" aria-hidden="true" />
          Student Job Portal
        </Link>
        <Card>
          <CardHeader>
            <CardTitle><h1>Confirm your email</h1></CardTitle>
            <CardDescription>Enter the six-digit code from your email to activate your account. Codes expire after 10 minutes.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            {error ? <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert> : null}
            {message ? <Alert role="status"><AlertDescription>{message}</AlertDescription></Alert> : null}
            <form className="flex flex-col gap-5" onSubmit={verify}>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="email">Email address</FieldLabel>
                  <Input ref={emailInput} id="email" name="email" autoComplete="email" type="email" maxLength={254} required
                    disabled={busy !== null} value={email} onChange={(event) => { setEmail(event.target.value); setCode(""); setError(""); setMessage(""); }} />
                </Field>
                <Field data-invalid={!!error}>
                  <FieldLabel htmlFor="code">Confirmation code</FieldLabel>
                  <Input id="code" name="code" type="text" inputMode="numeric" autoComplete="one-time-code"
                    aria-invalid={!!error} aria-describedby="code-help" pattern="[0-9]{6}" minLength={6} maxLength={6} required
                    disabled={busy !== null} value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))} />
                  <FieldDescription id="code-help">Use the most recent code. You have five attempts before a one-hour wait.</FieldDescription>
                </Field>
              </FieldGroup>
              <Button type="submit" disabled={busy !== null}>{busy === "verify" ? "Confirming..." : "Confirm email"}</Button>
              <Button type="button" variant="outline" disabled={busy !== null || resendAfter > 0} onClick={resend}>
                {busy === "resend" ? "Sending..." : resendAfter > 0 ? `Resend in ${resendAfter}s` : "Resend code"}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="justify-center">
            <Link className="text-sm text-muted-foreground underline underline-offset-4" href="/login">Back to sign in</Link>
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}
