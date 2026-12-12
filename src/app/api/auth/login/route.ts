import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getUserWithPassword } from '@/lib/db';
import { signToken, setAuthCookies } from '@/lib/auth';
import { resolveUserModules } from '@/lib/modules';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { username, password } = body;

    if (!username || !password) {
      return NextResponse.json(
        { error: 'Username or email and password are required' },
        { status: 400 }
      );
    }

    const user = await getUserWithPassword(username);
    if (!user) {
      return NextResponse.json(
        { error: 'Invalid credentials. Please check your username and password.' },
        { status: 401 }
      );
    }

    if (!user.isActive) {
      return NextResponse.json(
        { error: 'Account is deactivated. Please contact Super Administrator.' },
        { status: 403 }
      );
    }

    // Verify password (supports bcrypt or fallback plain comparison for demo credentials)
    const isMatch =
      user.password?.startsWith('$2')
        ? await bcrypt.compare(password, user.password)
        : user.password === password;

    if (!isMatch) {
      return NextResponse.json(
        { error: 'Invalid credentials. Please check your username and password.' },
        { status: 401 }
      );
    }

    const token = signToken(user);
    const activeSite = user.role === 'admin' ? user.siteCode || undefined : undefined;

    const res = NextResponse.json({
      success: true,
      message: 'Login successful',
      user: {
        id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
        role: user.role,
        designationLabel: user.designationLabel || (user.role === 'superadmin' ? 'Super Admin' : 'Website Admin'),
        allowedModules: resolveUserModules(user.role, user.allowedModules),
        siteCode: user.siteCode,
      },
      token,
    });

    setAuthCookies(res, token, activeSite);
    return res;
  } catch (error: unknown) {
    console.error('Login error:', error);
    const msg = error instanceof Error ? error.message : 'Internal server error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

