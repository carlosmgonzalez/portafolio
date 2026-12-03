import type { APIRoute } from "astro";
import { getSecret } from "astro:env/server";
import { basics } from "messages/en.json";

// Runs on Vercel on each request (not at build time); the CDN caches the
// response for a day so GitHub is queried at most about once a day.
export const prerender = false;

const LOGIN = basics.profiles.find((p) => p.network === "GitHub")?.username;

const QUERY = `query ($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays { date contributionCount contributionLevel }
        }
      }
    }
  }
}`;

const LEVELS: Record<string, number> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

interface ContributionDay {
  date: string;
  contributionCount: number;
  contributionLevel: string;
}

const json = (body: unknown, status: number, cacheControl: string) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": cacheControl },
  });

export const GET: APIRoute = async () => {
  const token = getSecret("GITHUB_TOKEN");
  if (!token || !LOGIN) {
    return json({ error: "GITHUB_TOKEN is not configured" }, 500, "no-store");
  }

  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "portfolio",
    },
    body: JSON.stringify({ query: QUERY, variables: { login: LOGIN } }),
  });

  const body = await res.json().catch(() => null);
  const calendar = body?.data?.user?.contributionsCollection?.contributionCalendar;
  if (!res.ok || !calendar) {
    return json({ error: "GitHub request failed" }, 502, "no-store");
  }

  return json(
    {
      total: calendar.totalContributions,
      weeks: calendar.weeks.map((week: { contributionDays: ContributionDay[] }) =>
        week.contributionDays.map((day) => ({
          date: day.date,
          count: day.contributionCount,
          level: LEVELS[day.contributionLevel] ?? 0,
        })),
      ),
    },
    200,
    "public, s-maxage=86400, stale-while-revalidate=86400",
  );
};
