import { NextResponse } from 'next/server';
import { currentCustomer } from '../../lib/customer-auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const customer = await currentCustomer();
  return NextResponse.json({
    customer: customer ? { name: customer.name, phone: customer.phone } : null,
  }, { headers: { 'Cache-Control': 'no-store' } });
}
