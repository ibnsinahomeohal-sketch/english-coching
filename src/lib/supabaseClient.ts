import { createClient } from '@supabase/supabase-js';

const sanitizeEnv = (value: unknown) =>
  typeof value === 'string' ? value.trim().replace(/^["']|["']$/g, '') : '';

const isValidHttpUrl = (value: string) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const supabaseUrl = sanitizeEnv(import.meta.env.VITE_SUPABASE_URL).replace(/\/+$/, '');
const supabaseAnonKey = sanitizeEnv(import.meta.env.VITE_SUPABASE_ANON_KEY);

export const isPlaceholder =
  !supabaseUrl ||
  !supabaseAnonKey ||
  supabaseUrl.includes('placeholder.supabase.co') ||
  !isValidHttpUrl(supabaseUrl);

if (isPlaceholder) {
  console.warn(
    'Supabase Configuration Warning: \n' +
    'The app is currently using placeholder credentials. \n' +
    'To connect your database, please go to the "Secrets" panel and set: \n' +
    '1. VITE_SUPABASE_URL (from your Supabase project settings) \n' +
    '2. VITE_SUPABASE_ANON_KEY (from your Supabase project settings)'
  );
}

// Ensure we have a valid-ish URL for the client to prevent immediate initialization errors
const finalUrl = isPlaceholder ? 'https://placeholder-project.supabase.co' : supabaseUrl;
const finalKey = isPlaceholder ? 'placeholder-key' : supabaseAnonKey;

const REFRESH_RETRY_COOLDOWN_MS = 30_000;
let refreshUnreachableUntil = 0;
let lastNetworkWarnAt = 0;

const createNetworkErrorResponse = (urlString: string, originalError: unknown) => {
  const detail = originalError instanceof Error ? originalError.message : String(originalError || 'Network error');
  const isStorage = urlString.includes('/storage/v1/');
  const payload = isStorage
    ? {
        statusCode: '503',
        error: 'Service Unavailable',
        message: 'Unable to reach Supabase server. Please check your internet connection or Supabase URL.'
      }
    : {
        error: 'service_unavailable',
        error_description: 'Unable to reach Supabase server. Please check your internet connection or Supabase URL.',
        message: 'Unable to reach Supabase server. Please check your internet connection or Supabase URL.',
        code: 'NETWORK_ERROR',
        details: detail,
        hint: null
      };

  return new Response(JSON.stringify(payload), {
    status: 503,
    statusText: 'Service Unavailable',
    headers: { 'Content-Type': 'application/json' }
  });
};

// Provide a mock fetch in placeholder mode and graceful 503 handling for network failures
// so @supabase/supabase-js doesn't emit uncaught "TypeError: Failed to fetch" console errors
const customFetch = async (url: RequestInfo | URL, options?: RequestInit): Promise<Response> => {
  const urlString = typeof url === 'string' ? url : url instanceof URL ? url.toString() : url.url;

  if (isPlaceholder) {
    const isAuth = urlString.includes('/auth/v1/');
    const isStorage = urlString.includes('/storage/v1/');

    let mockData: any = [];
    if (isAuth) {
      mockData = { session: null, user: null };
    } else if (isStorage) {
      mockData = {};
    }

    return new Response(JSON.stringify(mockData), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  const isTokenRefresh = urlString.includes('/auth/v1/token') && urlString.includes('grant_type=refresh_token');
  if (isTokenRefresh && Date.now() < refreshUnreachableUntil) {
    return createNetworkErrorResponse(urlString, 'Cooldown active after network error');
  }

  try {
    const response = await fetch(url, options);
    if (isTokenRefresh) {
      refreshUnreachableUntil = 0;
    }
    return response;
  } catch (err) {
    if (options?.signal?.aborted) {
      throw err;
    }

    if (isTokenRefresh) {
      refreshUnreachableUntil = Date.now() + REFRESH_RETRY_COOLDOWN_MS;
    }

    const now = Date.now();
    if (now - lastNetworkWarnAt > REFRESH_RETRY_COOLDOWN_MS) {
      lastNetworkWarnAt = now;
      console.warn(
        'Supabase network request failed (the project may be paused, unreachable, or VITE_SUPABASE_URL may be invalid):',
        err instanceof Error ? err.message : err
      );
    }

    return createNetworkErrorResponse(urlString, err);
  }
};

export const supabase = createClient(finalUrl, finalKey, {
  auth: {
    // In placeholder mode, disable session persistence to avoid local storage lock errors in iframe
    persistSession: !isPlaceholder,
    autoRefreshToken: !isPlaceholder,
    detectSessionInUrl: !isPlaceholder,
  },
  global: {
    fetch: customFetch
  }
});
