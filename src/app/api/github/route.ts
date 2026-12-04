import { NextResponse } from 'next/server';

interface GitHubRepo {
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  html_url: string;
  updated_at: string;
}

interface GitHubEvent {
  type?: string;
  repo?: { name?: string };
  created_at?: string;
}

export async function GET() {
  const username = (process.env.GITHUB_USERNAME ?? 'Harshal2605-M').trim();
  if (!username) {
    return NextResponse.json({
      configured: false,
      available: false,
      message: 'GITHUB_USERNAME is not configured. Showing static fallback without fabricated metrics.',
    });
  }

  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'Harshal-Portfolio-NextJS',
  };

  try {
    const [userRes, reposRes, eventsRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
        headers,
        next: { revalidate: 300 },
      }),
      fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=6`,
        { headers, next: { revalidate: 300 } }
      ),
      fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=5`,
        { headers, next: { revalidate: 300 } }
      ),
    ]);

    if (!userRes.ok) {
      return NextResponse.json({
        configured: true,
        available: false,
        message: `GitHub API returned status ${userRes.status}. Showing static fallback.`,
      });
    }

    const userData = (await userRes.json()) as {
      html_url?: string;
      public_repos?: number;
      followers?: number;
    };
    const reposData: GitHubRepo[] = reposRes.ok ? await reposRes.json() : [];
    const eventsData: GitHubEvent[] = eventsRes.ok ? await eventsRes.json() : [];

    const langMap = new Map<string, number>();
    for (const repo of reposData) {
      if (repo.language) {
        langMap.set(repo.language, (langMap.get(repo.language) ?? 0) + 1);
      }
    }
    const languages = Array.from(langMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, count]) => ({ name, count }));

    return NextResponse.json({
      configured: true,
      available: true,
      username,
      profile_url: userData.html_url,
      public_repos: userData.public_repos ?? 0,
      followers: userData.followers ?? 0,
      repos: reposData.map((r) => ({
        name: r.name,
        description: r.description,
        language: r.language,
        stargazers_count: r.stargazers_count ?? 0,
        html_url: r.html_url,
        updated_at: r.updated_at,
      })),
      languages,
      recent_activity: eventsData.map((ev) => ({
        type: ev.type ?? 'Event',
        repo: ev.repo?.name ?? '',
        created_at: ev.created_at ?? '',
      })),
    });
  } catch {
    return NextResponse.json({
      configured: true,
      available: false,
      message: 'Unable to reach GitHub API right now. Showing static fallback.',
    });
  }
}
