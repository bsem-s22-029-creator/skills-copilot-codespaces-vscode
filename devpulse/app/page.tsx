import Link from "next/link";
import { Hero } from "@/components/landing/Hero";
import { Features } from "@/components/landing/Features";
import { CTA } from "@/components/landing/CTA";

export default function LandingPage() {
  return (
    <main>
      <Hero />
      <Features />
      <section className="mx-auto max-w-5xl px-4 pb-12">
        <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-8">
          <p className="text-sm text-slate-400">Dashboard Preview</p>
          <div className="mt-4 h-48 rounded-lg border border-dashed border-slate-700 bg-gradient-to-br from-slate-900 to-slate-800" />
        </div>
      </section>
      <CTA />
      <footer className="border-t border-slate-800 px-4 py-6 text-center text-sm text-slate-400">
        <Link href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-slate-200">GitHub</Link>
      </footer>
    </main>
  );
}
