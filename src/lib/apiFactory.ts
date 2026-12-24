import { NextRequest, NextResponse } from 'next/server';
import { resolveAuthorizedContext } from '@/lib/auth';
import { completeBilingualFields } from '@/lib/translate';
import type { ModuleKey } from '@/types';

export function apiErrorResponse(
  error: unknown,
  status = 500,
  headers?: Record<string, string>
): NextResponse {
  if (
    typeof error === 'object' &&
    error !== null &&
    (error as { code?: number }).code === 11000
  ) {
    return NextResponse.json(
      { error: 'A duplicate record with the same identifier already exists for this Gram Panchayat.' },
      { status: 409, headers }
    );
  }
  const message = error instanceof Error ? error.message : 'Server error';
  return NextResponse.json({ error: message }, { status, headers });
}

interface BilingualPayloadShape {
  title?: { en?: string; mr?: string };
  name?: { en?: string; mr?: string };
}

export function hasBilingualValue(
  field: { en?: string; mr?: string } | undefined | null
): boolean {
  return Boolean(field?.en?.trim() || field?.mr?.trim());
}

interface CollectionFactoryOptions<TData> {
  moduleKey: ModuleKey;
  listKey: string;
  itemKey: string;
  bilingualFields: string[];
  getList: (siteCode: string) => Promise<TData[]>;
  saveItem: (item: TData) => Promise<TData>;
  validateCreate?: (rawBody: Record<string, unknown>) => string | null;
  prepareCreate?: (body: Record<string, unknown>) => Record<string, unknown>;
}

export function createTenantCollectionHandlers<TData>(
  options: CollectionFactoryOptions<TData>
) {
  const {
    moduleKey,
    listKey,
    itemKey,
    bilingualFields,
    getList,
    saveItem,
    validateCreate,
    prepareCreate,
  } = options;

  async function GET(req: NextRequest) {
    try {
      const { siteCode, errorResponse } = await resolveAuthorizedContext(req, moduleKey);
      if (errorResponse) return errorResponse;

      const items = await getList(siteCode);
      return NextResponse.json({ [listKey]: items });
    } catch (error: unknown) {
      return apiErrorResponse(error);
    }
  }

  async function POST(req: NextRequest) {
    try {
      const { siteCode, errorResponse } = await resolveAuthorizedContext(req, moduleKey);
      if (errorResponse) return errorResponse;

      const rawBody = (await req.json()) as Record<string, unknown>;
      if (validateCreate) {
        const validationError = validateCreate(rawBody);
        if (validationError) {
          return NextResponse.json({ error: validationError }, { status: 400 });
        }
      }

      const translated = await completeBilingualFields(rawBody, bilingualFields);
      const prepared = prepareCreate ? prepareCreate(translated) : translated;
      const created = await saveItem({
        ...prepared,
        siteCode,
      } as TData);

      return NextResponse.json({ success: true, [itemKey]: created });
    } catch (error: unknown) {
      return apiErrorResponse(error);
    }
  }

  return { GET, POST };
}

interface ItemFactoryOptions<TData> {
  moduleKey: ModuleKey;
  itemKey: string;
  notFoundMessage: string;
  bilingualFields: string[];
  saveItem: (item: TData) => Promise<TData>;
  deleteItem: (id: string, siteCode?: string) => Promise<boolean>;
}

export function createTenantItemHandlers<TData>(options: ItemFactoryOptions<TData>) {
  const { moduleKey, itemKey, notFoundMessage, bilingualFields, saveItem, deleteItem } = options;

  async function PUT(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
  ) {
    try {
      const { id } = await params;
      const { siteCode, errorResponse } = await resolveAuthorizedContext(req, moduleKey);
      if (errorResponse) return errorResponse;

      const rawBody = (await req.json()) as Record<string, unknown>;
      const translated = await completeBilingualFields(rawBody, bilingualFields);
      const updated = await saveItem({
        ...translated,
        _id: id,
        siteCode,
      } as TData);

      return NextResponse.json({ success: true, [itemKey]: updated });
    } catch (error: unknown) {
      return apiErrorResponse(error);
    }
  }

  async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
  ) {
    try {
      const { id } = await params;
      const { siteCode, errorResponse } = await resolveAuthorizedContext(req, moduleKey);
      if (errorResponse) return errorResponse;

      const success = await deleteItem(id, siteCode);
      if (!success) {
        return NextResponse.json({ error: notFoundMessage }, { status: 404 });
      }

      return NextResponse.json({ success: true });
    } catch (error: unknown) {
      return apiErrorResponse(error);
    }
  }

  return { PUT, DELETE };
}

export function requireTitleField(label: string) {
  return (rawBody: Record<string, unknown>) =>
    hasBilingualValue((rawBody as BilingualPayloadShape).title)
      ? null
      : `${label} title is required`;
}

export function requireNameField(label: string) {
  return (rawBody: Record<string, unknown>) =>
    hasBilingualValue((rawBody as BilingualPayloadShape).name)
      ? null
      : `${label} name is required`;
}
