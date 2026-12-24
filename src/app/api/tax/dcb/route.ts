import { NextRequest, NextResponse } from 'next/server';
import { resolveAuthorizedContext } from '@/lib/auth';
import { apiErrorResponse } from '@/lib/apiFactory';
import { getTaxDcbLedger } from '@/lib/erpDb';

export async function GET(req: NextRequest) {
  try {
    const { siteCode, errorResponse } = await resolveAuthorizedContext(req, 'tax_collector');
    if (errorResponse) return errorResponse;

    const financialYear = req.nextUrl.searchParams.get('financialYear') || '2026-27';
    const dcb = await getTaxDcbLedger(siteCode, financialYear);
    return NextResponse.json({ success: true, ...dcb });
  } catch (error: unknown) {
    return apiErrorResponse(error);
  }
}
