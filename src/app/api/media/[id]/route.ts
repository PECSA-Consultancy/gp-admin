import { NextRequest, NextResponse, connection } from 'next/server';
import { getMediaAssetById } from '@/lib/db';
import { PUBLIC_CORS_HEADERS } from '@/lib/publicContent';

export async function OPTIONS() {
  return NextResponse.json({}, { headers: PUBLIC_CORS_HEADERS });
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await connection();
    const { id } = await context.params;
    const asset = await getMediaAssetById(id);

    if (!asset) {
      return NextResponse.json(
        { error: 'Media asset not found' },
        { status: 404, headers: PUBLIC_CORS_HEADERS }
      );
    }

    const headers: Record<string, string> = {
      ...PUBLIC_CORS_HEADERS,
      'Content-Type': asset.mimeType,
      'Content-Length': String(asset.data.length),
      'Content-Disposition': `inline; filename="${asset.filename}"`,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    };

    if (asset.mimeType === 'image/svg+xml') {
      headers['Content-Security-Policy'] = "default-src 'none'; sandbox";
    }

    return new NextResponse(new Uint8Array(asset.data), {
      status: 200,
      headers,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load media';
    return NextResponse.json({ error: message }, { status: 500, headers: PUBLIC_CORS_HEADERS });
  }
}
