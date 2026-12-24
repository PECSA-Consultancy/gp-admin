import { NextRequest, NextResponse } from 'next/server';
import { resolveAuthorizedContext } from '@/lib/auth';
import { apiErrorResponse } from '@/lib/apiFactory';
import { recordTaxPaymentAndReceipt } from '@/lib/erpDb';
import type { Namuna10ReceiptItems } from '@/types';

export async function POST(req: NextRequest) {
  try {
    const { siteCode, user, errorResponse } = await resolveAuthorizedContext(req, 'tax_collector');
    if (errorResponse) return errorResponse;

    const body = (await req.json()) as {
      propertyId?: string;
      financialYear?: string;
      billId?: string;
      billNumber?: string;
      bookNumber?: string;
      receiptNumber?: string;
      entryDate?: string;
      paymentMode?: 'cash' | 'upi' | 'cheque' | 'dd' | 'online';
      transactionRef?: string;
      officerName?: string;
      amountInWords?: { en: string; mr: string };
      receiptItems?: Namuna10ReceiptItems;
    };

    if (!body.propertyId || !body.receiptItems) {
      return NextResponse.json(
        { error: 'Property ID and receipt amounts are required.' },
        { status: 400 }
      );
    }

    const receipt = await recordTaxPaymentAndReceipt({
      siteCode,
      propertyId: body.propertyId,
      financialYear: body.financialYear || '2026-27',
      billId: body.billId,
      billNumber: body.billNumber,
      bookNumber: body.bookNumber,
      receiptNumber: body.receiptNumber,
      entryDate: body.entryDate,
      paymentMode: body.paymentMode || 'cash',
      transactionRef: body.transactionRef,
      officerName: body.officerName || user?.name,
      amountInWords: body.amountInWords,
      receiptItems: body.receiptItems,
    });

    return NextResponse.json({ success: true, receipt });
  } catch (error: unknown) {
    return apiErrorResponse(error);
  }
}
