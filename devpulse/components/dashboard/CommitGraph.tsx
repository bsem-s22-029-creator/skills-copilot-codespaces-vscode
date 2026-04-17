import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function CommitGraph({ points }: { points: Array<{ date: string; commits: number }> }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Contribution Heatmap (Last 52 weeks)</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-14 gap-1">
          {points.map((point) => (
            <div
              key={point.date}
              className="h-4 rounded-sm"
              style={{ backgroundColor: point.commits === 0 ? "#1e293b" : `rgba(34,211,238,${Math.min(1, point.commits / 6)})` }}
              title={`${point.date}: ${point.commits} commits`}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
