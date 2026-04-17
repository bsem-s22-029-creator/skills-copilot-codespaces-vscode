import { addDays, format, startOfMonth, subDays, subMonths } from "date-fns";
import type {
  CommitPoint,
  ContributionCalendar,
  DashboardStats,
  GitHubEvent,
  GitHubRepo,
  GitHubUser,
  LanguageUsage,
  RateLimitInfo,
} from "@/types/github";
import { percentage } from "@/lib/utils";

const REST_BASE = "https://api.github.com";
const GRAPHQL_URL = "https://api.github.com/graphql";

function parseRateLimit(headers: Headers): RateLimitInfo {
  return {
    remaining: Number(headers.get("x-ratelimit-remaining") ?? 0),
    limit: Number(headers.get("x-ratelimit-limit") ?? 0),
    reset: Number(headers.get("x-ratelimit-reset") ?? 0),
  };
}

async function githubFetch<T>(path: string, accessToken?: string) {
  const res = await fetch(`${REST_BASE}${path}`, {
    headers: {
      Accept: "application/vnd.github+json",
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      "X-GitHub-Api-Version": "2022-11-28",
    },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`GitHub request failed (${res.status})`);
  }

  const rateLimit = parseRateLimit(res.headers);
  const data = (await res.json()) as T;
  return { data, rateLimit };
}

export async function fetchGitHubUser(usernameOrToken: string, accessToken?: string) {
  if (accessToken) return githubFetch<GitHubUser>("/user", accessToken);
  return githubFetch<GitHubUser>(`/users/${usernameOrToken}`);
}

export async function fetchUserRepos(accessToken: string, page = 1): Promise<{ data: GitHubRepo[]; rateLimit: RateLimitInfo }> {
  return githubFetch<GitHubRepo[]>(`/user/repos?per_page=100&page=${page}&sort=pushed`, accessToken);
}

export async function fetchPublicRepos(username: string, page = 1) {
  return githubFetch<GitHubRepo[]>(`/users/${username}/repos?per_page=100&page=${page}&sort=pushed`);
}

export async function fetchRepoLanguages(owner: string, repo: string, accessToken?: string) {
  return githubFetch<Record<string, number>>(`/repos/${owner}/${repo}/languages`, accessToken);
}

export async function fetchUserEvents(username: string, accessToken: string, page = 1) {
  return githubFetch<GitHubEvent[]>(`/users/${username}/events?per_page=100&page=${page}`, accessToken);
}

export async function fetchPublicUserEvents(username: string, page = 1) {
  return githubFetch<GitHubEvent[]>(`/users/${username}/events?per_page=100&page=${page}`);
}

export async function fetchContributionCalendar(username: string, accessToken: string): Promise<{ data: ContributionCalendar; rateLimit: RateLimitInfo }> {
  const query = `query($username: String!) {
    user(login: $username) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
            }
          }
        }
      }
    }
    rateLimit {
      limit
      remaining
      resetAt
    }
  }`;

  const res = await fetch(GRAPHQL_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query, variables: { username } }),
    cache: "no-store",
  });

  if (!res.ok) throw new Error(`GitHub GraphQL request failed (${res.status})`);

  const json = (await res.json()) as {
    data?: {
      user?: { contributionsCollection: { contributionCalendar: ContributionCalendar } };
      rateLimit?: { remaining: number; limit: number; resetAt: string };
    };
    errors?: Array<{ message: string }>;
  };

  if (json.errors?.length) throw new Error(json.errors[0].message);
  if (!json.data?.user?.contributionsCollection?.contributionCalendar) throw new Error("Contribution data not found");

  return {
    data: json.data.user.contributionsCollection.contributionCalendar,
    rateLimit: {
      remaining: json.data.rateLimit?.remaining ?? 0,
      limit: json.data.rateLimit?.limit ?? 0,
      reset: Math.floor(new Date(json.data.rateLimit?.resetAt ?? 0).getTime() / 1000),
    },
  };
}

export async function listAllRepos(accessToken: string) {
  const repos: GitHubRepo[] = [];
  let page = 1;
  let rateLimit: RateLimitInfo = { remaining: 0, limit: 0, reset: 0 };

  while (page < 6) {
    const result = await fetchUserRepos(accessToken, page);
    rateLimit = result.rateLimit;
    repos.push(...result.data);
    if (result.data.length < 100) break;
    page += 1;
  }

  return { repos, rateLimit };
}

export async function listAllPublicRepos(username: string) {
  const repos: GitHubRepo[] = [];
  let page = 1;
  let rateLimit: RateLimitInfo = { remaining: 0, limit: 0, reset: 0 };

  while (page < 6) {
    const result = await fetchPublicRepos(username, page);
    rateLimit = result.rateLimit;
    repos.push(...result.data);
    if (result.data.length < 100) break;
    page += 1;
  }

  return { repos, rateLimit };
}

export async function aggregateLanguageUsage(repos: GitHubRepo[], accessToken?: string): Promise<LanguageUsage[]> {
  const map = new Map<string, { bytes: number; repoSet: Set<number> }>();
  const candidates = repos.slice(0, 50);

  await Promise.all(
    candidates.map(async (repo) => {
      const { data } = await fetchRepoLanguages(repo.owner.login, repo.name, accessToken);
      Object.entries(data).forEach(([language, bytes]) => {
        const current = map.get(language) ?? { bytes: 0, repoSet: new Set<number>() };
        current.bytes += bytes;
        current.repoSet.add(repo.id);
        map.set(language, current);
      });
    })
  );

  const total = Array.from(map.values()).reduce((acc, item) => acc + item.bytes, 0);

  return Array.from(map.entries())
    .map(([name, value]) => ({
      name,
      bytes: value.bytes,
      percent: percentage(value.bytes, total),
      repoCount: value.repoSet.size,
    }))
    .sort((a, b) => b.bytes - a.bytes);
}

export function buildCommitSeries(events: GitHubEvent[], days = 30): CommitPoint[] {
  const start = subDays(new Date(), days - 1);
  const points = new Map<string, number>();

  for (let i = 0; i < days; i += 1) {
    const date = format(addDays(start, i), "yyyy-MM-dd");
    points.set(date, 0);
  }

  for (const event of events) {
    if (event.type !== "PushEvent") continue;
    const date = event.created_at.slice(0, 10);
    if (!points.has(date)) continue;
    points.set(date, (points.get(date) ?? 0) + (event.payload.commits?.length ?? 0));
  }

  return Array.from(points.entries()).map(([date, commits]) => ({ date, commits }));
}

export function buildMonthlyCommitTrend(events: GitHubEvent[], months = 6) {
  const points = Array.from({ length: months }).map((_, i) => {
    const d = startOfMonth(subMonths(new Date(), months - i - 1));
    return { key: format(d, "yyyy-MM"), month: format(d, "MMM yy"), commits: 0 };
  });

  const index = new Map(points.map((item) => [item.key, item]));

  for (const event of events) {
    if (event.type !== "PushEvent") continue;
    const key = event.created_at.slice(0, 7);
    const target = index.get(key);
    if (!target) continue;
    target.commits += event.payload.commits?.length ?? 0;
  }

  return points;
}

export function calculateStreak(days: Array<{ date: string; contributionCount: number }>) {
  let longest = 0;
  let current = 0;
  let longestRange: { start: string; end: string } | null = null;
  let tempStart = "";

  for (const day of days) {
    if (day.contributionCount > 0) {
      if (current === 0) tempStart = day.date;
      current += 1;
      if (current > longest) {
        longest = current;
        longestRange = { start: tempStart, end: day.date };
      }
    } else {
      current = 0;
    }
  }

  let tailCurrent = 0;
  for (let i = days.length - 1; i >= 0; i -= 1) {
    if (days[i].contributionCount > 0) {
      tailCurrent += 1;
    } else {
      break;
    }
  }

  return { currentStreak: tailCurrent, longestStreak: longest, longestRange };
}

export async function getDashboardStats(username: string, accessToken?: string): Promise<DashboardStats> {
  if (accessToken) {
    const [{ repos, rateLimit: repoRateLimit }, calendar, eventsResponse] = await Promise.all([
      listAllRepos(accessToken),
      fetchContributionCalendar(username, accessToken),
      fetchUserEvents(username, accessToken),
    ]);

    const stars = repos.reduce((acc, repo) => acc + repo.stargazers_count, 0);
    const languages = await aggregateLanguageUsage(repos, accessToken);
    const contributionDays = calendar.data.weeks.flatMap((week) => week.contributionDays);
    const streak = calculateStreak(contributionDays);
    const commitSeries = buildCommitSeries(eventsResponse.data, 30);

    return {
      totalCommitsLast30Days: commitSeries.reduce((acc, day) => acc + day.commits, 0),
      currentStreak: streak.currentStreak,
      longestStreak: streak.longestStreak,
      longestStreakRange: streak.longestRange,
      topLanguage: languages[0]?.name ?? "N/A",
      totalRepos: repos.length,
      totalStars: stars,
      rateLimit: {
        remaining: Math.min(repoRateLimit.remaining, calendar.rateLimit.remaining, eventsResponse.rateLimit.remaining),
        limit: Math.max(repoRateLimit.limit, calendar.rateLimit.limit, eventsResponse.rateLimit.limit),
        reset: Math.max(repoRateLimit.reset, calendar.rateLimit.reset, eventsResponse.rateLimit.reset),
      },
    };
  }

  const [{ repos, rateLimit: repoRateLimit }, eventsResponse] = await Promise.all([
    listAllPublicRepos(username),
    fetchPublicUserEvents(username),
  ]);

  const stars = repos.reduce((acc, repo) => acc + repo.stargazers_count, 0);
  const languages = await aggregateLanguageUsage(repos);
  const commitSeries = buildCommitSeries(eventsResponse.data, 30);
  const yearSeries = buildCommitSeries(eventsResponse.data, 365);
  const streak = calculateStreak(yearSeries.map((day) => ({ date: day.date, contributionCount: day.commits })));

  return {
    totalCommitsLast30Days: commitSeries.reduce((acc, day) => acc + day.commits, 0),
    currentStreak: streak.currentStreak,
    longestStreak: streak.longestStreak,
    longestStreakRange: streak.longestRange,
    topLanguage: languages[0]?.name ?? "N/A",
    totalRepos: repos.length,
    totalStars: stars,
    rateLimit: repoRateLimit,
  };
}
