"use client";

import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { ProductivityChart } from "@/components/dashboard/ProductivityChart";
import { RepoList } from "@/components/dashboard/RepoList";

type StatsResponse = {
  totalCommitsLast30Days: number;
  currentStreak: number;
  longestStreak: number;
  topLanguage: string;
  totalRepos: number;
  totalStars: number;
  rateLimit: { remaining: number; limit: number };
};

type LanguageResponse = {
  topRepos: Array<{ name: string; stars: number; language: string }>;
};

export default function DashboardOverviewPage() {
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [commits, setCommits] = useState<Array<{ date: string; commits: number }>>([]);
  const [topRepos, setTopRepos] = useState<Array<{ name: string; stars: number; language: string }>>([]);

  useEffect(() => {
    Promise.all([
      fetch("/api/github/stats").then((r) => r.json()),
      fetch("/api/github/commits").then((r) => r.json()),
      fetch("/api/github/languages").then((r) => r.json()),
    ]).then(([statsData, commitsData, languageData]: [StatsResponse, { points: Array<{ date: string; commits: number }> }, LanguageResponse]) => {
      setStats(statsData);
      setCommits(commitsData.points?.slice(-30) ?? []);
      setTopRepos(languageData.topRepos ?? []);
    });
  }, []);

  if (!stats) {
    return <div className="grid gap-4 md:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-28" />)}</div>;
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-3">
        <StatsCard title="Total commits (30d)" value={stats.totalCommitsLast30Days} />
        <StatsCard title="Current streak" value={stats.currentStreak} suffix=" days" />
        <StatsCard title="Longest streak" value={stats.longestStreak} suffix=" days" />
        <StatsCard title="Top language" value={stats.topLanguage} />
        <StatsCard title="Total repos" value={stats.totalRepos} />
        <StatsCard title="Total stars" value={stats.totalStars} />
      </div>
      <p className="text-sm text-slate-400">GitHub API remaining: {stats.rateLimit.remaining}/{stats.rateLimit.limit}</p>
      <ProductivityChart data={commits} />
      <RepoList repos={topRepos} />
    </div>
  );
}
