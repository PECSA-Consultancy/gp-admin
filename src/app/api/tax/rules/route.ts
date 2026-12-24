import { NextRequest, NextResponse } from 'next/server';
import { resolveAuthorizedContext } from '@/lib/auth';
import { apiErrorResponse } from '@/lib/apiFactory';
import { getTaxRuleConfig, saveTaxRuleConfig } from '@/lib/erpDb';
import type { TaxRuleConfigData } from '@/types';

export async function GET(req: NextRequest) {
  try {
    const { siteCode, errorResponse } = await resolveAuthorizedContext(req, 'tax_collector');
    if (errorResponse) return errorResponse;

    const financialYear = req.nextUrl.searchParams.get('financialYear') || '2026-27';
    const rules = await getTaxRuleConfig(siteCode, financialYear);
    return NextResponse.json({ success: true, rules });
  } catch (error: unknown) {
    return apiErrorResponse(error);
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { siteCode, errorResponse } = await resolveAuthorizedContext(req, 'tax_collector');
    if (errorResponse) return errorResponse;

    const body = (await req.json()) as Partial<TaxRuleConfigData>;
    const saved = await saveTaxRuleConfig({
      ...(body as TaxRuleConfigData),
      siteCode,
      financialYear: body.financialYear || '2026-27',
    });
    return NextResponse.json({ success: true, rules: saved });
  } catch (error: unknown) {
    return apiErrorResponse(error);
  }
}
