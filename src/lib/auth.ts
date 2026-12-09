import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { UserData, UserRole } from '@/types';
import { getWebsites } from './db';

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
  siteCode?: string | null;
  name: string;
}

export function signToken(user: UserData): string {
  const payload: TokenPayload = {
    id: user._id || '',
    username: user.username,
    email: user.email,
    role: user.role,
    siteCode: user.siteCode || null,
    name: user.name,
  };

  return jwt.sign(payload, getJwtSecret(), { expiresIn: '7d' });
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
  return verifyToken(token);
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

