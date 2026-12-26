import 'server-only';
import { createHmac } from 'node:crypto';
import { db } from './supabase';

// An error whose message is safe to show to the visitor.
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Wraps a route: expected errors keep their message, anything else is logged
// and hidden behind a generic one.
export function route(handler) {
  return async (request, context) => {
    try {
      if (request.method !== 'GET') assertSameOrigin(request);
      return await handler(request, context);
    } catch (err) {
      if (err instanceof HttpError) {
        return Response.json({ error: err.message }, { status: err.status });
      }
      console.error(`${request.method} ${new URL(request.url).pathname} failed:`, err);
      return Response.json({ error: 'Something went wrong' }, { status: 500 });
    }
  };
}

// Blocks other websites from submitting requests with a visitor's cookies.
function assertSameOrigin(request) {
  const origin = request.headers.get('origin');
  if (origin && URL.parse(origin)?.host !== request.headers.get('host')) {
    throw new HttpError(403, 'Request blocked');
  }
}

export async function readJson(request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') throw new HttpError(400, 'Invalid request');
  return body;
}

// Limits are stored in the database because serverless instances share no
// memory. The IP address is hashed, so it is never stored.
export async function rateLimit(request, name, max, windowSeconds) {
  const ip =
    request.headers.get('x-real-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
    'unknown';
  const visitor = createHmac('sha256', process.env.SUPABASE_SECRET_KEY).update(ip).digest('hex');

  const { data: allowed, error } = await db.rpc('check_rate_limit', {
    p_key: `${name}:${visitor}`,
    p_max: max,
    p_window_seconds: windowSeconds,
  });
  if (error) throw error;
  if (!allowed) throw new HttpError(429, 'Whoa, slow down! Please try again in a little while.');
}
