export interface GitHubUser {
  login: string;
  id: number;
  avatar_url: string;
  html_url: string;
  name: string | null;
  bio: string | null;
  public_repos: number;
  followers: number;
  following: number;
}

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  stargazers_count: number;
  language: string | null;
  owner: { login: string };
  pushed_at: string;
  private: boolean;
}

export interface GitHubEvent {
  id: string;
  type: string;
  created_at: string;
  repo: { name: string };
  payload: {
    commits?: Array<{ sha: string; message: string }>;
  };
}

export interface ContributionDay {
  date: string;
  contributionCount: number;
}

export interface ContributionCalendar {
  totalContributions: number;
  weeks: Array<{ contributionDays: ContributionDay[] }>;
}

export interface RateLimitInfo {
  remaining: number;
  limit: number;
  reset: number;
}

export interface DashboardStats {
  totalCommitsLast30Days: number;
  currentStreak: number;
  longestStreak: number;
  longestStreakRange: { start: string; end: string } | null;
  topLanguage: string;
  totalRepos: number;
  totalStars: number;
  rateLimit: RateLimitInfo;
}

export interface LanguageUsage {
  name: string;
  bytes: number;
  percent: number;
  repoCount: number;
}

export interface CommitPoint {
  date: string;
  commits: number;
}
