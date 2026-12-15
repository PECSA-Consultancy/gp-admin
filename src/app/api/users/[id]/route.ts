import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getAuthUser, setAuthCookies, signToken } from '@/lib/auth';
import { saveUser, deleteUser, getUserById, findUserConflict } from '@/lib/db';
import { resolveUserModules } from '@/lib/modules';
import {
  BCRYPT_ROUNDS,
  normalizeAndValidateEmail,
  normalizeAndValidateUsername,
  validatePasswordStrength,
} from '@/lib/userSecurity';

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const actor = await getAuthUser(req);
    if (!actor || actor.role !== 'superadmin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const existing = await getUserById(id);
    if (!existing) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    const body = await req.json();
    const isSelf = actor.id === id;

    if (isSelf) {
      if (body.isActive === false) {
        return NextResponse.json(
          { error: 'You cannot disable your own active Super Admin account.' },
          { status: 400 }
        );
      }
      if (body.role && body.role !== 'superadmin') {
        return NextResponse.json(
          { error: 'You cannot demote your own active Super Admin account.' },
          { status: 400 }
        );
      }
    }

    let nextUsername = existing.username;
    if (body.username !== undefined) {
      const usernameCheck = normalizeAndValidateUsername(body.username);
      if (usernameCheck.error) {
        return NextResponse.json({ error: usernameCheck.error }, { status: 400 });
      }
      nextUsername = usernameCheck.value;
    }

    let nextEmail = existing.email;
    if (body.email !== undefined) {
      const emailCheck = normalizeAndValidateEmail(body.email);
      if (emailCheck.error) {
        return NextResponse.json({ error: emailCheck.error }, { status: 400 });
      }
      nextEmail = emailCheck.value;
    }

    if (nextUsername !== existing.username || nextEmail !== existing.email) {
      const conflict = await findUserConflict(nextUsername, nextEmail, id);
      if (conflict) {
        return NextResponse.json(
          {
            error:
              conflict === 'username'
                ? `Username "${nextUsername}" is already in use by another account.`
                : `Email "${nextEmail}" is already in use by another account.`,
          },
          { status: 409 }
        );
      }
    }

    let updatedPassword: string | undefined;
    if (typeof body.password === 'string' && body.password !== '') {
      const pwCheck = validatePasswordStrength(body.password);
      if (pwCheck.error) {
        return NextResponse.json({ error: pwCheck.error }, { status: 400 });
      }
      updatedPassword = await bcrypt.hash(pwCheck.value, BCRYPT_ROUNDS);
    }

    const nextRole = body.role === 'superadmin' ? 'superadmin' : body.role === 'admin' ? 'admin' : existing.role;
    const nextIsActive = body.isActive !== undefined ? Boolean(body.isActive) : existing.isActive;

    const credentialsOrAccessChanged =
      Boolean(updatedPassword) ||
      nextUsername !== existing.username ||
      nextRole !== existing.role ||
      !nextIsActive;

    const nextTokenVersion = credentialsOrAccessChanged
      ? (existing.tokenVersion ?? 0) + 1
      : existing.tokenVersion ?? 0;

    const updated = await saveUser({
      ...existing,
      name: body.name !== undefined ? String(body.name).trim() || existing.name : existing.name,
      username: nextUsername,
      email: nextEmail,
      role: nextRole,
      isActive: nextIsActive,
      designationLabel:
        body.designationLabel !== undefined
          ? String(body.designationLabel).trim()
          : existing.designationLabel || (nextRole === 'superadmin' ? 'Super Admin' : 'Website Admin'),
      allowedModules: resolveUserModules(
        nextRole,
        body.allowedModules !== undefined ? body.allowedModules : existing.allowedModules
      ),
      password: updatedPassword,
      siteCode: nextRole === 'superadmin' ? null : body.siteCode ?? existing.siteCode,
      phone: body.phone !== undefined ? String(body.phone).trim() : existing.phone,
      tokenVersion: nextTokenVersion,
    });

    const res = NextResponse.json({ success: true, user: updated });

    // If Super Admin updated their own credentials/ID, refresh their session cookie cleanly
    if (isSelf && credentialsOrAccessChanged && updated.isActive) {
      const freshToken = signToken(updated);
      setAuthCookies(res, freshToken);
    }

    return res;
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
