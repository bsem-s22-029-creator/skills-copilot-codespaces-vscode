import Link from "next/link";
import { Button } from "@/components/ui/button";

export function CTA() {
  return (
    <section className="mx-auto mb-16 max-w-5xl rounded-xl border border-slate-800 bg-slate-900/50 p-8 text-center">
      <h2 className="text-2xl font-semibold">Ready to share your DevPulse profile?</h2>
      <p className="mt-2 text-slate-300">Connect your account and generate a beautiful, shareable developer snapshot.</p>
      <Link href="/login" className="mt-5 inline-block">
        <Button>Start for free</Button>
      </Link>
    </section>
  );
}
