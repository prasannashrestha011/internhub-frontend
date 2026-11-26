import { Suspense } from "react";
import VerifyEmail from "@/src/components/Auth/VerifyEmail";

export const metadata = { title: "Confirm your email | Student Job Portal" };

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="min-h-svh bg-background" />}>
      <VerifyEmail />
    </Suspense>
  );
}
