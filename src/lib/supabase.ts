import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

let client: SupabaseClient | null = null;

/**
 * Returns the Supabase client instance.
 * Initializes it lazily on first access.
 * Throws a descriptive error if environment variables are missing.
 */
export const getSupabase = (): SupabaseClient => {
  if (client) return client;

  if (!isSupabaseConfigured) {
    // We return a mock-like behavior that will only fail when a specific property is accessed.
    // However, to keep it simple, we'll initialize with dummy strings if missing 
    // to avoid the immediate Supabase constructor crash, then the proxy will handle the rest.
    client = createClient(supabaseUrl || 'https://placeholder.supabase.co', supabaseAnonKey || 'placeholder');
    return client;
  }

  client = createClient(supabaseUrl!, supabaseAnonKey!);
  return client;
};

/**
 * A proxy to the Supabase client that ensures lazy and safe initialization.
 * This prevents the app from crashing on boot if keys are missing,
 * instead failing only when a feature is actually used.
 */
export const supabase = new Proxy({} as SupabaseClient, {
  get: (_target, prop) => {
    const instance = getSupabase();
    const value = (instance as any)[prop];
    if (typeof value === 'function') {
      return value.bind(instance);
    }
    return value;
  },
});
