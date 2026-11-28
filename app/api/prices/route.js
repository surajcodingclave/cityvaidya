import { NextResponse } from 'next/server';
import { getPrices } from '../../lib/site-content';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return NextResponse.json(await getPrices(), { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ message: 'Prices unavailable.' }, { status: 503 });
  }
}
