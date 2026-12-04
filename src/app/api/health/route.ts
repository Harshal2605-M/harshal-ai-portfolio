import { NextResponse } from 'next/server';

export async function GET() {
  const geminiConfigured = Boolean((process.env.GEMINI_API_KEY ?? '').trim());
  const githubConfigured = Boolean((process.env.GITHUB_USERNAME ?? 'Harshal2605-M').trim());

  return NextResponse.json({
    status: 'ok',
    gemini_configured: geminiConfigured,
    github_configured: githubConfigured,
  });
}
