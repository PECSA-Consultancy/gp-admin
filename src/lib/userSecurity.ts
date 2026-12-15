export const BCRYPT_ROUNDS = 12;

const USERNAME_PATTERN = /^[a-z0-9_.-]{3,32}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeAndValidateUsername(raw: unknown): {
  value: string;
  error?: string;
} {
  const value = String(raw || '').trim().toLowerCase();
  if (!USERNAME_PATTERN.test(value)) {
    return {
      value,
      error:
        'Username / Login ID must be 3–32 characters using only lowercase letters, numbers, dots (.), underscores (_), or hyphens (-).',
    };
  }
  return { value };
}

export function normalizeAndValidateEmail(raw: unknown): {
  value: string;
  error?: string;
} {
  const value = String(raw || '').trim().toLowerCase();
  if (!EMAIL_PATTERN.test(value)) {
    return {
      value,
      error: 'Please enter a valid email address.',
    };
  }
  return { value };
}

export function validatePasswordStrength(raw: unknown): {
  value: string;
  error?: string;
} {
  const value = String(raw || '');
  if (value.trim().length < 8) {
    return {
      value,
      error: 'Password must be at least 8 characters long.',
    };
  }
  return { value };
}
