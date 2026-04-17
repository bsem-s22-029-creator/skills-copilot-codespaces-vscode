"use client";

import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <section className="w-full max-w-md rounded-xl border border-slate-800 bg-slate-900/60 p-6 text-center">
        <h1 className="text-2xl font-bold">Sign in to DevPulse</h1>
        <p className="mt-2 text-sm text-slate-300">Connect your GitHub account to start tracking your engineering activity.</p>
        <Button className="mt-6 w-full" onClick={() => signIn("github", { callbackUrl: "/dashboard" })}>Continue with GitHub</Button>
      </section>
    </main>
  );
}
