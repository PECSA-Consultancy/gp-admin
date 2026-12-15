import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getAuthUser } from '@/lib/auth';
import { findUserConflict, getUsers, saveUser } from '@/lib/db';
import { resolveUserModules } from '@/lib/modules';
import {
  BCRYPT_ROUNDS,
  normalizeAndValidateEmail,
  normalizeAndValidateUsername,
  validatePasswordStrength,
} from '@/lib/userSecurity';

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    if (!user || user.role !== 'superadmin') {
      return NextResponse.json(
        { error: 'Only Super Administrators can manage user accounts' },
        { status: 403 }
      );
    }

    const users = await getUsers();
    return NextResponse.json({ users });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    if (!user || user.role !== 'superadmin') {
      return NextResponse.json(
        { error: 'Only Super Administrators can create user accounts' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const name = String(body.name || '').trim();
    if (!name) {
      return NextResponse.json({ error: 'Full name is required.' }, { status: 400 });
    }

    const usernameCheck = normalizeAndValidateUsername(body.username);
    if (usernameCheck.error) {
      return NextResponse.json({ error: usernameCheck.error }, { status: 400 });
    }

    const emailCheck = normalizeAndValidateEmail(body.email);
    if (emailCheck.error) {
      return NextResponse.json({ error: emailCheck.error }, { status: 400 });
    }

    const passwordCheck = validatePasswordStrength(body.password);
    if (passwordCheck.error) {
      return NextResponse.json({ error: passwordCheck.error }, { status: 400 });
    }

    const conflict = await findUserConflict(usernameCheck.value, emailCheck.value);
    if (conflict) {
      return NextResponse.json(
        {
          error:
            conflict === 'username'
              ? `Username "${usernameCheck.value}" is already taken.`
              : `Email "${emailCheck.value}" is already registered to another user.`,
        },
        { status: 409 }
      );
    }

    if (body.role !== 'superadmin' && !body.siteCode) {
      return NextResponse.json(
        { error: 'A specific Gram Panchayat siteCode is required for Admin role' },
        { status: 400 }
      );
    }

    const role = body.role === 'superadmin' ? 'superadmin' : 'admin';
    const hashedPassword = await bcrypt.hash(passwordCheck.value, BCRYPT_ROUNDS);
    const created = await saveUser({
      name,
      username: usernameCheck.value,
      email: emailCheck.value,
      password: hashedPassword,
      role,
      designationLabel:
        String(body.designationLabel || '').trim() ||
        (role === 'superadmin' ? 'Super Admin' : 'Website Admin'),
      allowedModules: resolveUserModules(role, body.allowedModules),
      siteCode: role === 'superadmin' ? null : body.siteCode,
      phone: String(body.phone || '').trim(),
      isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
      tokenVersion: 0,
    });

    return NextResponse.json({ success: true, user: created });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
