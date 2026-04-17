import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { buildCommitSeries, calculateStreak, fetchContributionCalendar, fetchPublicUserEvents } from "@/lib/github";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const usernameParam = req.nextUrl.searchParams.get("username");
    const username = usernameParam ?? session?.username;

    if (!username) {
      return NextResponse.json({ message: "Username required" }, { status: 400 });
    }

    if (session?.accessToken) {
      const calendar = await fetchContributionCalendar(username, session.accessToken);
      const days = calendar.data.weeks.flatMap((week) => week.contributionDays);
      const streak = calculateStreak(days);
      const today = days[days.length - 1];

      return NextResponse.json({
        ...streak,
        atRisk: (today?.contributionCount ?? 0) === 0,
        days,
        rateLimit: calendar.rateLimit,
      });
    }

    const events = await fetchPublicUserEvents(username);
    const points = buildCommitSeries(events.data, 365);
    const days = points.map((point) => ({ date: point.date, contributionCount: point.commits }));
    const streak = calculateStreak(days);

    return NextResponse.json({
      ...streak,
      atRisk: (days[days.length - 1]?.contributionCount ?? 0) === 0,
      days,
      rateLimit: events.rateLimit,
    });
  } catch (error) {
    return NextResponse.json({ message: error instanceof Error ? error.message : "Unexpected error" }, { status: 500 });
  }
}
