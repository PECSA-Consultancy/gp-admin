import { NextRequest, NextResponse } from 'next/server';
import { resolveAuthorizedContext } from '@/lib/auth';
import { saveMediaAsset } from '@/lib/db';

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB (fits Netlify serverless & MongoDB 16 MB BSON)

const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
  'image/svg+xml',
  'image/avif',
  'image/x-icon',
  'image/vnd.microsoft.icon',
  'application/pdf',
]);

const EXT_TO_MIME: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
  svg: 'image/svg+xml',
  avif: 'image/avif',
  ico: 'image/x-icon',
  pdf: 'application/pdf',
};

function sanitizeFilename(name: string): string {
  const cleaned = name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120);
  return cleaned || 'upload';
}

export async function POST(req: NextRequest) {
  try {
    const auth = await resolveAuthorizedContext(req);
    if (auth.errorResponse) return auth.errorResponse;

    const formData = await req.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No file selected for upload.' }, { status: 400 });
    }

    if (file.size === 0) {
      return NextResponse.json({ error: 'Uploaded file is empty.' }, { status: 400 });
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: 'File exceeds maximum 4 MB size limit. Please upload a smaller or compressed file.' },
        { status: 413 }
      );
    }

    const filename = sanitizeFilename(file.name);
    const ext = filename.split('.').pop()?.toLowerCase() || '';
    const mimeType =
      file.type && ALLOWED_MIME_TYPES.has(file.type.toLowerCase())
        ? file.type.toLowerCase() === 'image/jpg'
          ? 'image/jpeg'
          : file.type.toLowerCase()
        : EXT_TO_MIME[ext] || '';

    if (!mimeType || !ALLOWED_MIME_TYPES.has(mimeType)) {
      return NextResponse.json(
        { error: 'Unsupported file format. Allowed: PNG, JPG, WEBP, GIF, SVG, AVIF, ICO, PDF.' },
        { status: 415 }
      );
    }

    const requestedSite = String(formData.get('siteCode') || '').trim();
    const effectiveSiteCode =
      auth.user?.role === 'superadmin' && requestedSite ? requestedSite : auth.siteCode;

    const buffer = Buffer.from(await file.arrayBuffer());
    const saved = await saveMediaAsset({
      siteCode: effectiveSiteCode || 'global',
      filename,
      mimeType,
      size: buffer.length,
      data: buffer,
      uploadedBy: auth.user?.username || '',
    });

    const url = `/api/media/${saved._id}`;
    return NextResponse.json({
      success: true,
      id: saved._id,
      url,
      publicUrl: `${req.nextUrl.origin}${url}`,
      filename: saved.filename,
      mimeType: saved.mimeType,
      size: saved.size,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Upload failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
