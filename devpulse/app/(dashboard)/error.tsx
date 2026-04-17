"use client";

import { Button } from "@/components/ui/button";

export default function DashboardError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="rounded-md border border-red-900 bg-red-950/40 p-4">
      <p className="font-semibold text-red-300">Something went wrong while loading your dashboard.</p>
      <Button className="mt-3" variant="outline" onClick={() => reset()}>Try again</Button>
    </div>
  );
}
