import { format, subMonths } from "date-fns";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { aggregateLanguageUsage, listAllPublicRepos, listAllRepos } from "@/lib/github";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const usernameParam = req.nextUrl.searchParams.get("username");
    const username = usernameParam ?? session?.username;

    if (!username) return NextResponse.json({ message: "Username required" }, { status: 400 });

    const source = session?.accessToken ? await listAllRepos(session.accessToken) : await listAllPublicRepos(username);
    const languageUsage = aggregateLanguageUsage(source.repos).slice(0, 8);

    const monthly = Array.from({ length: 6 }).map((_, index) => {
      const month = format(subMonths(new Date(), 5 - index), "MMM");
      const count = source.repos.filter((repo) => format(new Date(repo.pushed_at), "MMM") === month).length;
      return { month, commits: count };
    });

    return NextResponse.json({ username, languages: languageUsage, trend: monthly, rateLimit: source.rateLimit });
  } catch (error) {
    return NextResponse.json({ message: error instanceof Error ? error.message : "Unexpected error" }, { status: 500 });
  }
}
