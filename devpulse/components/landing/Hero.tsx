import Link from "next/link";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-20 text-center">
      <p className="mb-3 inline-block rounded-full bg-cyan-500/20 px-3 py-1 text-xs text-cyan-300">Developer Analytics SaaS</p>
      <h1 className="text-4xl font-bold tracking-tight md:text-6xl">Know your coding pulse with DevPulse.</h1>
      <p className="mx-auto mt-4 max-w-2xl text-slate-300">Connect GitHub to unlock commit streaks, language insights, and productivity trends in one modern dashboard.</p>
      <Link href="/login" className="mt-8 inline-block">
        <Button>Connect GitHub</Button>
      </Link>
    </section>
  );
}
