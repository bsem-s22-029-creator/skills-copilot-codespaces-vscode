import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function RepoList({ repos }: { repos: Array<{ name: string; stars: number; language: string }> }) {
  return (
    <Card>
      <CardHeader><CardTitle>Top Repositories</CardTitle></CardHeader>
      <CardContent>
        <ul className="space-y-2 text-sm">
          {repos.map((repo) => (
            <li key={repo.name} className="flex justify-between rounded-md border border-slate-800 p-2">
              <span>{repo.name} · {repo.language}</span>
              <span>⭐ {repo.stars}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
