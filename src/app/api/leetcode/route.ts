import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

interface AcSubmissionNum {
  difficulty: 'All' | 'Easy' | 'Medium' | 'Hard';
  count: number;
}

interface CalendarDay {
  date: string;
  count: number;
  level: number;
}

function getLevel(count: number): number {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 9) return 3;
  return 4;
}

export async function GET() {
  const username = (process.env.LEETCODE_USERNAME ?? 'Harshal2613').trim();
  if (!username) {
    return NextResponse.json({
      configured: false,
      available: false,
      message: 'LEETCODE_USERNAME is not configured.',
    });
  }

  const query = `
    query getUserProfile($username: String!) {
      allQuestionsCount {
        difficulty
        count
      }
      matchedUser(username: $username) {
        username
        profile {
          ranking
        }
        submitStatsGlobal {
          acSubmissionNum {
            difficulty
            count
          }
        }
        userCalendar {
          streak
          totalActiveDays
          submissionCalendar
        }
      }
    }
  `;

  try {
    const res = await fetch('https://leetcode.com/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Referer: 'https://leetcode.com',
        'User-Agent': 'Harshal-Portfolio-NextJS',
      },
      body: JSON.stringify({ query, variables: { username } }),
      cache: 'no-store',
    });

    if (!res.ok) {
      return NextResponse.json({
        configured: true,
        available: false,
        username,
        profile_url: `https://leetcode.com/u/${username}/`,
        message: `LeetCode API returned status ${res.status}.`,
      });
    }

    const json = (await res.json()) as {
      data?: {
        allQuestionsCount?: AcSubmissionNum[];
        matchedUser?: {
          username?: string;
          profile?: { ranking?: number };
          submitStatsGlobal?: { acSubmissionNum?: AcSubmissionNum[] };
          userCalendar?: {
            streak?: number;
            totalActiveDays?: number;
            submissionCalendar?: string;
          };
        } | null;
      };
    };

    const user = json.data?.matchedUser;
    if (!user) {
      return NextResponse.json({
        configured: true,
        available: false,
        username,
        profile_url: `https://leetcode.com/u/${username}/`,
        message: 'LeetCode profile not found.',
      });
    }

    const stats = user.submitStatsGlobal?.acSubmissionNum ?? [];
    const byDiff = new Map(stats.map((s) => [s.difficulty, s.count]));

    const allQuestions = json.data?.allQuestionsCount ?? [];
    const totalByDiff = new Map(allQuestions.map((s) => [s.difficulty, s.count]));

    // Parse submissionCalendar JSON (map of unixSeconds -> count) into last 364 days
    const calendarDays: CalendarDay[] = [];
    let totalSubmissions = 0;
    try {
      const rawCal = JSON.parse(user.userCalendar?.submissionCalendar ?? '{}') as Record<
        string,
        number
      >;
      const dayCounts = new Map<string, number>();
      for (const [tsStr, cnt] of Object.entries(rawCal)) {
        const iso = new Date(Number(tsStr) * 1000).toISOString().slice(0, 10);
        dayCounts.set(iso, (dayCounts.get(iso) ?? 0) + cnt);
      }

      const today = new Date();
      for (let i = 363; i >= 0; i--) {
        const d = new Date(today);
        d.setUTCDate(today.getUTCDate() - i);
        const iso = d.toISOString().slice(0, 10);
        const count = dayCounts.get(iso) ?? 0;
        totalSubmissions += count;
        calendarDays.push({ date: iso, count, level: getLevel(count) });
      }
    } catch {
      // Calendar unavailable
    }

    return NextResponse.json({
      configured: true,
      available: true,
      username: user.username ?? username,
      profile_url: `https://leetcode.com/u/${username}/`,
      ranking: user.profile?.ranking ?? null,
      total_solved: byDiff.get('All') ?? 0,
      easy_solved: byDiff.get('Easy') ?? 0,
      medium_solved: byDiff.get('Medium') ?? 0,
      hard_solved: byDiff.get('Hard') ?? 0,
      easy_total: totalByDiff.get('Easy') ?? 0,
      medium_total: totalByDiff.get('Medium') ?? 0,
      hard_total: totalByDiff.get('Hard') ?? 0,
      total_submissions: totalSubmissions,
      total_active_days: user.userCalendar?.totalActiveDays ?? null,
      max_streak: user.userCalendar?.streak ?? null,
      calendar_days: calendarDays,
      synced_at: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json({
      configured: true,
      available: false,
      username,
      profile_url: `https://leetcode.com/u/${username}/`,
      message: 'Unable to reach LeetCode API right now.',
    });
  }
}
