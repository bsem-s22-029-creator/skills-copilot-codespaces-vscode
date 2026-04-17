import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function StreakCounter({ current, longest, range, atRisk }: { current: number; longest: number; range: string; atRisk: boolean }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>🔥 Streak Tracker</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <p className="text-xl font-bold">Current streak: {current} days</p>
        <p className="text-slate-300">Longest streak: {longest} days ({range})</p>
        {atRisk && <p className="rounded-md bg-amber-500/20 p-2 text-amber-200">Streak at risk — no commits today.</p>}
      </CardContent>
    </Card>
  );
}
