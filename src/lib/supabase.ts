import { createClient, SupabaseClient } from '@supabase/supabase-js';

export const supabaseUrl: string = (import.meta.env.VITE_SUPABASE_URL || '').trim();
export const supabaseAnonKey: string = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

export const isSupabaseConfigured: boolean = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl.startsWith('http') &&
    supabaseAnonKey.length > 20
);

export function assertSupabaseConfigured(): void {
  if (!isSupabaseConfigured) {
    throw new Error(
      'Backend not connected. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment variables.'
    );
  }
}

const NOT_CONFIGURED_ERROR = {
  message: 'Backend not connected. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
  code: 'SUPABASE_NOT_CONFIGURED',
};

function createUnconfiguredClient(): SupabaseClient {
  const queryProxy = (): any =>
    new Proxy(
      () => Promise.resolve({ data: null, error: NOT_CONFIGURED_ERROR }),
      {
        get(_target, prop) {
          if (prop === 'then') {
            return (resolve: (val: unknown) => void) =>
              Promise.resolve({ data: null, error: NOT_CONFIGURED_ERROR }).then(resolve);
          }
          return queryProxy();
        },
        apply() {
          return queryProxy();
        },
      }
    );

  const authStub = {
    getSession: async () => ({ data: { session: null }, error: null }),
    onAuthStateChange: () => ({
      data: { subscription: { unsubscribe: () => {} } },
    }),
    signInWithPassword: async () => ({
      data: { session: null, user: null },
      error: NOT_CONFIGURED_ERROR,
    }),
    signOut: async () => ({ error: null }),
    resetPasswordForEmail: async () => ({ data: {}, error: NOT_CONFIGURED_ERROR }),
    updateUser: async () => ({ data: { user: null }, error: NOT_CONFIGURED_ERROR }),
  };

  const storageStub = {
    from: () => ({
      upload: async () => ({ data: null, error: NOT_CONFIGURED_ERROR }),
      remove: async () => ({ data: null, error: NOT_CONFIGURED_ERROR }),
      getPublicUrl: () => ({ data: { publicUrl: '' } }),
    }),
  };

  return {
    auth: authStub,
    storage: storageStub,
    from: () => queryProxy(),
    rpc: async () => ({ data: null, error: NOT_CONFIGURED_ERROR }),
  } as unknown as SupabaseClient;
}

export const supabase: SupabaseClient = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : createUnconfiguredClient();

export function createAnonSupabaseClient(): SupabaseClient {
  if (!isSupabaseConfigured) {
    return createUnconfiguredClient();
  }
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
      storageKey: 'sb-anon-diagnostic-client',
    },
  });
}
