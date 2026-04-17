import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { buildCommitSeries, fetchPublicUserEvents, fetchUserEvents } from "@/lib/github";

export async function GET(req: NextRequest) {
  try {
    const usernameParam = req.nextUrl.searchParams.get("username");
    const session = await getServerSession(authOptions);
    const username = usernameParam ?? session?.username;

    if (!username) {
      return NextResponse.json({ message: "Username required" }, { status: 400 });
    }

    const events = session?.accessToken
      ? await fetchUserEvents(username, session.accessToken)
      : await fetchPublicUserEvents(username);

    const points = buildCommitSeries(events.data, 365);
    return NextResponse.json({ points, rateLimit: events.rateLimit });
  } catch (error) {
    return NextResponse.json({ message: error instanceof Error ? error.message : "Unexpected error" }, { status: 500 });
  }
}
