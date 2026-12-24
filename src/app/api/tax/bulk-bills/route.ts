import { NextRequest, NextResponse } from 'next/server';
import { resolveAuthorizedContext } from '@/lib/auth';
import { apiErrorResponse } from '@/lib/apiFactory';
import { generateBulkNamuna9Bills } from '@/lib/erpDb';

export async function POST(req: NextRequest) {
  try {
    const { siteCode, errorResponse } = await resolveAuthorizedContext(req, 'tax_collector');
    if (errorResponse) return errorResponse;

    const body = (await req.json()) as { financialYear?: string };
    const financialYear = (body.financialYear || '2026-27').trim();
    const result = await generateBulkNamuna9Bills(siteCode, financialYear);
    return NextResponse.json({ success: true, financialYear, ...result });
  } catch (error: unknown) {
    return apiErrorResponse(error);
  }
}
