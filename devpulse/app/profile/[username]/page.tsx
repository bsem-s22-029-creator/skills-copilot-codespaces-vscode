"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { LanguageChart } from "@/components/dashboard/LanguageChart";
import { CommitGraph } from "@/components/dashboard/CommitGraph";
import type { DashboardStats } from "@/types/github";

export default function PublicProfilePage() {
  const params = useParams<{ username: string }>();
  const username = params.username;
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [languages, setLanguages] = useState<{ languages: Array<{ name: string; percent: number }>; trend: Array<{ month: string; commits: number }> }>({ languages: [], trend: [] });
  const [streak, setStreak] = useState<{ days: Array<{ date: string; contributionCount: number }> }>({ days: [] });

  useEffect(() => {
    Promise.all([
      fetch(`/api/github/stats?username=${username}`).then((res) => res.json()),
      fetch(`/api/github/languages?username=${username}`).then((res) => res.json()),
      fetch(`/api/github/streak?username=${username}`).then((res) => res.json()),
    ]).then(([statsData, languageData, streakData]) => {
      setStats(statsData);
      setLanguages(languageData);
      setStreak(streakData);
    });
  }, [username]);

  const profileUrl = useMemo(() => (typeof window !== "undefined" ? window.location.href : ""), []);

  if (!stats) return null;

  return (
    <main className="mx-auto max-w-6xl space-y-4 p-4 md:p-8">
      <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
        <p className="text-sm text-slate-400">Public DevPulse Profile</p>
        <h1 className="text-3xl font-bold">@{username}</h1>
        <Button className="mt-3" onClick={async () => {
          await navigator.clipboard.writeText(profileUrl);
          toast.success("Profile link copied");
        }}>Share your DevPulse</Button>
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        <StatsCard title="Commits (30d)" value={stats.totalCommitsLast30Days} />
        <StatsCard title="Current streak" value={stats.currentStreak} />
        <StatsCard title="Top language" value={stats.topLanguage} />
      </div>

      <LanguageChart data={languages.languages} trend={languages.trend} />
      <CommitGraph points={streak.days.map((day) => ({ date: day.date, commits: day.contributionCount }))} />
    </main>
  );
}
