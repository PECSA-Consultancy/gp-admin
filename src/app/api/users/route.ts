import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getAuthUser } from '@/lib/auth';
import { getUsers, saveUser } from '@/lib/db';
import { resolveUserModules } from '@/lib/modules';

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
    if (!body.username || !body.email || !body.password || !body.name) {
      return NextResponse.json(
        { error: 'name, username, email, and password are required' },
        { status: 400 }
      );
    }

    if (body.role === 'admin' && !body.siteCode) {
      return NextResponse.json(
        { error: 'A specific Gram Panchayat siteCode is required for Admin role' },
        { status: 400 }
      );
    }

    const role = body.role === 'superadmin' ? 'superadmin' : 'admin';
    const hashedPassword = await bcrypt.hash(body.password, 10);
    const created = await saveUser({
      name: body.name,
      username: body.username.toLowerCase().trim(),
      email: body.email.toLowerCase().trim(),
      password: hashedPassword,
      role,
      designationLabel:
        body.designationLabel || (role === 'superadmin' ? 'Super Admin' : 'Website Admin'),
      allowedModules: resolveUserModules(role, body.allowedModules),
      siteCode: role === 'superadmin' ? null : body.siteCode,
      phone: body.phone || '',
      isActive: body.isActive !== undefined ? body.isActive : true,
    });

    return NextResponse.json({ success: true, user: created });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

