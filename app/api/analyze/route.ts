import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { fetchAndAnalyze } from '@/lib/analyzer';

const BodySchema = z.object({
  url: z.string().min(4),
  keywords: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const json = await req.json().catch(() => ({}));
    const body = BodySchema.safeParse(json);
    if (!body.success) {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }

    const { url, keywords } = body.data;

    const result = await fetchAndAnalyze(url, keywords);
    return NextResponse.json(result, { status: 200 });
  } catch (err: any) {
    const message = typeof err?.message === 'string' ? err.message : 'Internal error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
