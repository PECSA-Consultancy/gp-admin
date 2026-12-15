import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { ModuleKey, UserData, UserRole } from '@/types';
import { getUserById, getWebsites } from './db';
import { hasModuleAccess, resolveUserModules } from './modules';

const DEV_FALLBACK_JWT_SECRET = 'grampanchayat-supersecret-jwt-key-2026';
const TOKEN_COOKIE = 'gp_token';
const ACTIVE_SITE_COOKIE = 'gp_active_site';

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET?.trim();
  if (secret) return secret;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET environment variable must be set in production');
  }
  return DEV_FALLBACK_JWT_SECRET;
}

export interface TokenPayload {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  designationLabel?: string;
  allowedModules?: ModuleKey[];
  siteCode?: string | null;
  name: string;
  tokenVersion?: number;
}

export function signToken(user: UserData): string {
  const payload: TokenPayload = {
    id: user._id || '',
    username: user.username,
    email: user.email,
    role: user.role,
    designationLabel: user.designationLabel || (user.role === 'superadmin' ? 'Super Admin' : 'Website Admin'),
    allowedModules: resolveUserModules(user.role, user.allowedModules),
    siteCode: user.siteCode || null,
    name: user.name,
    tokenVersion: user.tokenVersion ?? 0,
  };

  return jwt.sign(payload, getJwtSecret(), { expiresIn: '7d' });
}

export function requireModuleAccess(
  user: TokenPayload,
  moduleKey: ModuleKey
): NextResponse | null {
  if (hasModuleAccess(user, moduleKey)) {
    return null;
  }
  return NextResponse.json(
    { error: `Access denied: '${moduleKey}' module is not enabled for your account.` },
    { status: 403 }
  );
}

/**
 * Verifies auth, refreshes admin permissions from DB so Superadmin updates apply immediately,
 * enforces module permission when provided, and resolves tenant siteCode.
 */
export async function resolveAuthorizedContext(
  req: NextRequest,
  moduleKey?: ModuleKey
): Promise<{
  user?: TokenPayload;
  siteCode: string;
  errorResponse?: NextResponse;
}> {
  const tokenUser = await getAuthUser(req);
  if (!tokenUser) {
    return {
      siteCode: '',
      errorResponse: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    };
  }

  let effectiveUser = tokenUser;
  if (tokenUser.id) {
    const dbUser = await getUserById(tokenUser.id);
    if (dbUser) {
      if (!dbUser.isActive) {
        return {
          siteCode: '',
          errorResponse: NextResponse.json(
            { error: 'Account is deactivated. Please contact Super Administrator.' },
            { status: 403 }
          ),
        };
      }
      effectiveUser = {
        ...tokenUser,
        role: dbUser.role,
        siteCode: dbUser.siteCode,
        designationLabel: dbUser.designationLabel || tokenUser.designationLabel,
        allowedModules: resolveUserModules(dbUser.role, dbUser.allowedModules),
      };
    }
  }

  if (moduleKey) {
    const moduleErr = requireModuleAccess(effectiveUser, moduleKey);
    if (moduleErr) {
      return { siteCode: '', errorResponse: moduleErr };
    }
  }

  const { siteCode, errorResponse } = await resolveTargetSite(req, effectiveUser);
  return { user: effectiveUser, siteCode, errorResponse };
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, getJwtSecret()) as TokenPayload;
  } catch {
    return null;
  }
}

/**
 * Extracts the authenticated user from cookies or Authorization header
 */
export async function getAuthUser(req: NextRequest): Promise<TokenPayload | null> {
  let token = req.cookies.get(TOKEN_COOKIE)?.value;

  if (!token) {
    const authHeader = req.headers.get('authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    }
  }

  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload) return null;

  if (payload.id) {
    const dbUser = await getUserById(payload.id);
    if (!dbUser || !dbUser.isActive) {
      return null;
    }
    if ((dbUser.tokenVersion ?? 0) !== (payload.tokenVersion ?? 0)) {
      return null;
    }
    return {
      ...payload,
      name: dbUser.name,
      username: dbUser.username,
      email: dbUser.email,
      role: dbUser.role,
      siteCode: dbUser.siteCode,
      designationLabel: dbUser.designationLabel || payload.designationLabel,
      allowedModules: resolveUserModules(dbUser.role, dbUser.allowedModules),
      tokenVersion: dbUser.tokenVersion ?? 0,
    };
  }

  return payload;
}

/**
 * Determines which website the request should act upon.
 * If user is SUPERADMIN -> accepts query param `siteCode`, header `x-site-code`, or cookie `gp_active_site`.
 * If user is ADMIN -> strictly forces user.siteCode (throws 403 if admin tries to access other sites).
 */
export async function resolveTargetSite(
  req: NextRequest,
  user: TokenPayload
): Promise<{ siteCode: string; errorResponse?: NextResponse }> {
  // If user is Admin, they can ONLY access their own assigned siteCode
  if (user.role === 'admin') {
    if (!user.siteCode) {
      return {
        siteCode: '',
        errorResponse: NextResponse.json(
          { error: 'Admin has no assigned Gram Panchayat siteCode' },
          { status: 403 }
        ),
      };
    }

    // Verify if admin tried to pass a different siteCode
    const url = new URL(req.url);
    const requestedSite =
      url.searchParams.get('siteCode') || req.headers.get('x-site-code');

    if (requestedSite && requestedSite.toLowerCase() !== user.siteCode.toLowerCase()) {
      return {
        siteCode: '',
        errorResponse: NextResponse.json(
          { error: `Unauthorized: You only have access to manage ${user.siteCode}` },
          { status: 403 }
        ),
      };
    }

    return { siteCode: user.siteCode };
  }

  // If user is Superadmin, allow switching sites
  const url = new URL(req.url);
  let targetSite =
    url.searchParams.get('siteCode') ||
    req.headers.get('x-site-code') ||
    req.cookies.get(ACTIVE_SITE_COOKIE)?.value;

  if (!targetSite) {
    // Default to first active website
    const websites = await getWebsites();
    targetSite = websites[0]?.siteCode || 'gpgankhaira';
  }

  return { siteCode: targetSite };
}

export function setAuthCookies(res: NextResponse, token: string, activeSiteCode?: string) {
  res.cookies.set(TOKEN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });

  if (activeSiteCode) {
    res.cookies.set(ACTIVE_SITE_COOKIE, activeSiteCode, {
      httpOnly: false, // Accessible to client-side header selector
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });
  }
}

export function clearAuthCookies(res: NextResponse) {
  res.cookies.set(TOKEN_COOKIE, '', {
    httpOnly: true,
    path: '/',
    maxAge: 0,
  });
}

