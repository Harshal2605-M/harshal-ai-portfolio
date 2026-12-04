import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { buildDemoAnswer, retrieveChunks } from '@/lib/knowledgeBase';

interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      message?: string;
      history?: ChatTurn[];
    };

    const message = (body.message ?? '').trim();
    if (!message || message.length > 1200) {
      return NextResponse.json(
        { error: 'Message must be between 1 and 1200 characters.' },
        { status: 400 }
      );
    }

    const history = Array.isArray(body.history) ? body.history.slice(-6) : [];
    const chunks = retrieveChunks(message, 3);
    const sources = chunks.map((c) => c.title);
    const apiKey = (process.env.GEMINI_API_KEY ?? '').trim();

    if (!apiKey) {
      return NextResponse.json({
        reply: buildDemoAnswer(message, chunks),
        mode: 'demo',
        sources,
      });
    }

    const contextBlock = chunks.map((c) => `[${c.title}]\n${c.content}`).join('\n\n');
    const historyBlock = history
      .map((turn) => `${String(turn.role).toUpperCase()}: ${turn.content}`)
      .join('\n');

    const systemPrompt =
      'You are ASK HARSHAL AI, the official portfolio assistant for Harshal Mahajan. ' +
      'Answer ONLY using the verified portfolio context provided below. ' +
      'Do NOT invent experience, metrics, links, or skills that are not present in the context. ' +
      'Format your reply cleanly with a short bold title, concise bullet points (- **Label**: detail), and clear spacing so it is easy to scan.';

    const userPrompt = `Verified Context:\n${contextBlock}\n\nRecent Conversation:\n${historyBlock}\n\nQuestion: ${message}`;

    try {
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `${systemPrompt}\n\n${userPrompt}`,
      });

      const text = (response.text ?? '').trim();
      if (!text) throw new Error('Empty Gemini response');

      return NextResponse.json({
        reply: text,
        mode: 'live',
        sources,
      });
    } catch {
      return NextResponse.json({
        reply: buildDemoAnswer(message, chunks),
        mode: 'demo',
        sources,
      });
    }
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }
}
