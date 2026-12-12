import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getAuthUser } from '@/lib/auth';
import { saveUser, deleteUser, getUserById } from '@/lib/db';
import { resolveUserModules } from '@/lib/modules';

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getAuthUser(req);
    if (!user || user.role !== 'superadmin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const existing = await getUserById(id);
    if (!existing) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    const body = await req.json();
    let updatedPassword = undefined;
    if (body.password && body.password.trim() !== '') {
      updatedPassword = await bcrypt.hash(body.password, 10);
    }

    const nextRole = body.role || existing.role;
    const updated = await saveUser({
      ...existing,
      ...body,
      _id: id,
      role: nextRole,
      designationLabel:
        body.designationLabel !== undefined
          ? body.designationLabel
          : existing.designationLabel || (nextRole === 'superadmin' ? 'Super Admin' : 'Website Admin'),
      allowedModules: resolveUserModules(
        nextRole,
        body.allowedModules !== undefined ? body.allowedModules : existing.allowedModules
      ),
      password: updatedPassword,
      siteCode: nextRole === 'superadmin' ? null : body.siteCode ?? existing.siteCode,
    });

    return NextResponse.json({ success: true, user: updated });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getAuthUser(req);
    if (!user || user.role !== 'superadmin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Prevent deleting self
    if (user.id === id) {
      return NextResponse.json({ error: 'You cannot delete your own account' }, { status: 400 });
    }

    const success = await deleteUser(id);
    if (!success) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

