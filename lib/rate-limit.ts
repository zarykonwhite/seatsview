import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

// ─── Store ───────────────────────────────────────────────────────────────────

let cachedRedis: Redis | null = null;
let cachedLimiters: Map<string, Ratelimit> | null = null;

function getRedis(): Redis | null {
  if (cachedRedis) return cachedRedis;
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  cachedRedis = new Redis({ url, token });
  return cachedRedis;
}

// ─── Policy table ────────────────────────────────────────────────────────────
// Each action has a sliding window limit. Tune in code (reviewable in git).

export type RateLimitAction =
  | 'reviewCreate'
  | 'commentCreate'
  | 'like'
  | 'bookmark'
  | 'reportCreate'
  | 'venueSubmit'
  | 'profileUpdate'
  | 'uploadPresign'
  | 'searchByUser'
  | 'searchByIp'
  | 'viewByIp';

interface Policy {
  limit: number;
  windowSec: number;
  subject: 'user' | 'ip';
}

const HOUR = 3600;
const DAY = 86400;
const MINUTE = 60;

export const RATE_LIMIT_POLICIES: Record<RateLimitAction, Policy> = {
  reviewCreate:  { limit: 5,   windowSec: HOUR,  subject: 'user' },
  commentCreate: { limit: 20,  windowSec: HOUR,  subject: 'user' },
  like:          { limit: 60,  windowSec: MINUTE, subject: 'user' },
  bookmark:      { limit: 30,  windowSec: MINUTE, subject: 'user' },
  reportCreate:  { limit: 5,   windowSec: HOUR,  subject: 'user' },
  venueSubmit:   { limit: 3,   windowSec: DAY,   subject: 'user' },
  profileUpdate: { limit: 5,   windowSec: HOUR,  subject: 'user' },
  uploadPresign: { limit: 10,  windowSec: HOUR,  subject: 'user' },
  searchByUser:  { limit: 120, windowSec: MINUTE, subject: 'user' },
  searchByIp:    { limit: 60,  windowSec: MINUTE, subject: 'ip' },
  viewByIp:      { limit: 3000, windowSec: MINUTE, subject: 'ip' },
};

// ─── Limiter cache ───────────────────────────────────────────────────────────

function getLimiter(action: RateLimitAction): Ratelimit | null {
  const redis = getRedis();
  if (!redis) return null;

  if (!cachedLimiters) cachedLimiters = new Map();
  const existing = cachedLimiters.get(action);
  if (existing) return existing;

  const policy = RATE_LIMIT_POLICIES[action];
  const limiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(policy.limit, `${policy.windowSec} s`),
    prefix: `rl:${action}`,
    analytics: false,
  });
  cachedLimiters.set(action, limiter);
  return limiter;
}

// ─── Public API ──────────────────────────────────────────────────────────────

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  retryAfterSec: number;
}

/**
 * Check + consume a rate-limit token for `subject` (userId or IP).
 * Returns `allowed: true` if the request can proceed.
 *
 * If Upstash is not configured or errors → fails OPEN (allowed: true) so the
 * site stays up. Rate limiting is defense-in-depth, not the security boundary.
 */
export async function checkRateLimit(
  action: RateLimitAction,
  subject: string
): Promise<RateLimitResult> {
  const policy = RATE_LIMIT_POLICIES[action];
  const limiter = getLimiter(action);

  if (!limiter) {
    // No Upstash config — allow, log once in dev
    if (process.env.NODE_ENV === 'development') {
      console.warn(`[rate-limit] Upstash not configured — allowing ${action}`);
    }
    return { allowed: true, limit: policy.limit, remaining: policy.limit, retryAfterSec: 0 };
  }

  try {
    const res = await limiter.limit(subject);
    return {
      allowed: res.success,
      limit: policy.limit,
      remaining: Math.max(0, res.remaining),
      retryAfterSec: res.success ? 0 : Math.ceil((res.reset - Date.now()) / 1000),
    };
  } catch (err) {
    console.error('[rate-limit] Upstash error — failing open:', err);
    return { allowed: true, limit: policy.limit, remaining: policy.limit, retryAfterSec: 0 };
  }
}

/**
 * Helper for route handlers — returns a 429 Response if over limit,
 * otherwise null (caller proceeds).
 */
export async function enforceRateLimit(
  action: RateLimitAction,
  subject: string
): Promise<Response | null> {
  const result = await checkRateLimit(action, subject);

  if (result.allowed) return null;

  return Response.json(
    {
      success: false,
      error: 'Too many requests. Please try again later.',
      retryAfterSec: result.retryAfterSec,
    },
    {
      status: 429,
      headers: {
        'Retry-After': String(result.retryAfterSec),
        'X-RateLimit-Limit': String(result.limit),
        'X-RateLimit-Remaining': String(result.remaining),
      },
    }
  );
}

/** Extract the client IP from Netlify's header. */
export function getClientIp(request: Request): string {
  return (
    request.headers.get('x-nf-client-connection-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
    'unknown'
  );
}