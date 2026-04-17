"use client";

import { useEffect, useState } from "react";
import { CommitGraph } from "@/components/dashboard/CommitGraph";
import { StreakCounter } from "@/components/dashboard/StreakCounter";

export default function StreakPage() {
  const [data, setData] = useState<{
    currentStreak: number;
    longestStreak: number;
    longestRange: { start: string; end: string } | null;
    atRisk: boolean;
    days: Array<{ date: string; contributionCount: number }>;
  } | null>(null);

  useEffect(() => {
    fetch("/api/github/streak").then((response) => response.json()).then((payload) => setData(payload));
  }, []);

  if (!data) return null;

  return (
    <div className="space-y-4">
      <StreakCounter
        current={data.currentStreak}
        longest={data.longestStreak}
        range={data.longestRange ? `${data.longestRange.start} → ${data.longestRange.end}` : "N/A"}
        atRisk={data.atRisk}
      />
      <CommitGraph points={data.days.map((day) => ({ date: day.date, commits: day.contributionCount }))} />
    </div>
  );
}
