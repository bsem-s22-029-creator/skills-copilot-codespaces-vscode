"use client";

import { useEffect, useState } from "react";
import { LanguageChart } from "@/components/dashboard/LanguageChart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function LanguagesPage() {
  const [data, setData] = useState<{ languages: Array<{ name: string; percent: number; repoCount: number }>; trend: Array<{ month: string; commits: number }> }>({ languages: [], trend: [] });

  useEffect(() => {
    fetch("/api/github/languages").then((r) => r.json()).then((payload) => setData(payload));
  }, []);

  return (
    <div className="space-y-4">
      <LanguageChart data={data.languages} trend={data.trend} />
      <Card>
        <CardHeader><CardTitle>Repository count by language</CardTitle></CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {data.languages.map((lang) => (
              <li key={lang.name} className="flex justify-between rounded-md border border-slate-800 p-2 text-sm">
                <span>{lang.name}</span>
                <span>{lang.repoCount} repos</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
