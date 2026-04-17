"use client";

import { useEffect, useMemo, useState } from "react";
import { CommitGraph } from "@/components/dashboard/CommitGraph";
import { ProductivityChart } from "@/components/dashboard/ProductivityChart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function CommitsPage() {
  const [points, setPoints] = useState<Array<{ date: string; commits: number }>>([]);

  useEffect(() => {
    fetch("/api/github/commits")
      .then((response) => response.json())
      .then((data) => setPoints(data.points ?? []));
  }, []);

  const weekly = useMemo(() => points.slice(-364), [points]);
  const recent = useMemo(() => points.slice(-30), [points]);

  const byDay = useMemo(() => {
    const map = new Map<string, number>();
    for (const point of recent) {
      const day = new Date(point.date).toLocaleDateString("en-US", { weekday: "short" });
      map.set(day, (map.get(day) ?? 0) + point.commits);
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1])[0];
  }, [recent]);

  return (
    <div className="space-y-4">
      <CommitGraph points={weekly} />
      <ProductivityChart data={recent} />
      <Card>
        <CardHeader><CardTitle>Weekly Summary</CardTitle></CardHeader>
        <CardContent>
          <p>Most productive day: <strong>{byDay?.[0] ?? "N/A"}</strong> ({byDay?.[1] ?? 0} commits)</p>
        </CardContent>
      </Card>
    </div>
  );
}
