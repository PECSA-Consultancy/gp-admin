import { NextRequest, NextResponse } from 'next/server';
import { getWebsiteByCode, saveGrievance } from '@/lib/db';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: CORS_HEADERS });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const siteCode = body.siteCode || body.site;

    if (!siteCode) {
      return NextResponse.json(
        { error: 'siteCode is required' },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const website = await getWebsiteByCode(siteCode);
    if (!website) {
      return NextResponse.json(
        { error: `Gram Panchayat '${siteCode}' not found` },
        { status: 404, headers: CORS_HEADERS }
      );
    }

    if (!body.citizenName || !body.mobile || !body.subject || !body.description) {
      return NextResponse.json(
        { error: 'citizenName, mobile, subject, and description are required' },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const grievance = await saveGrievance({
      siteCode: website.siteCode,
      citizenName: body.citizenName,
      mobile: body.mobile,
      email: body.email || '',
      wardNumber: body.wardNumber || '',
      subject: body.subject,
      description: body.description,
      category: body.category || 'other',
      status: 'pending',
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Your inquiry/grievance has been recorded successfully. Reference ID: ' + grievance._id,
        referenceId: grievance._id,
      },
      { headers: CORS_HEADERS }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Server error' },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}

