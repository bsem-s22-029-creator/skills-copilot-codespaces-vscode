import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import {
  aggregateLanguageUsage,
  buildMonthlyCommitTrend,
  fetchPublicUserEvents,
  fetchUserEvents,
  listAllPublicRepos,
  listAllRepos,
} from "@/lib/github";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const usernameParam = req.nextUrl.searchParams.get("username");
    const username = usernameParam ?? session?.username;

    if (!username) return NextResponse.json({ message: "Username required" }, { status: 400 });

    const source = session?.accessToken ? await listAllRepos(session.accessToken) : await listAllPublicRepos(username);
    const events = session?.accessToken ? await fetchUserEvents(username, session.accessToken) : await fetchPublicUserEvents(username);
    const languageUsage = (await aggregateLanguageUsage(source.repos, session?.accessToken)).slice(0, 8);
    const monthly = buildMonthlyCommitTrend(events.data, 6);
    const topRepos = source.repos
      .slice()
      .sort((a, b) => b.stargazers_count - a.stargazers_count)
      .slice(0, 5)
      .map((repo) => ({ name: repo.name, stars: repo.stargazers_count, language: repo.language ?? "Unknown" }));

    return NextResponse.json({ username, languages: languageUsage, trend: monthly, topRepos, rateLimit: source.rateLimit });
  } catch (error) {
    return NextResponse.json({ message: error instanceof Error ? error.message : "Unexpected error" }, { status: 500 });
  }
}
