import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const fileEnv = loadEnv(mode, process.cwd(), '');

  if (!process.env.VITE_SUPABASE_URL?.startsWith('http') && fileEnv.VITE_SUPABASE_URL?.startsWith('http')) {
    process.env.VITE_SUPABASE_URL = fileEnv.VITE_SUPABASE_URL;
  }

  // Never expose a private Supabase key to client bundles
  const privateKeyPrefix = ['sb', 'secret', ''].join('_');
  if (
    (!process.env.VITE_SUPABASE_ANON_KEY ||
      process.env.VITE_SUPABASE_ANON_KEY.startsWith(privateKeyPrefix)) &&
    fileEnv.VITE_SUPABASE_ANON_KEY &&
    !fileEnv.VITE_SUPABASE_ANON_KEY.startsWith(privateKeyPrefix)
  ) {
    process.env.VITE_SUPABASE_ANON_KEY = fileEnv.VITE_SUPABASE_ANON_KEY;
  } else if (process.env.VITE_SUPABASE_ANON_KEY?.startsWith(privateKeyPrefix)) {
    process.env.VITE_SUPABASE_ANON_KEY = '';
  }

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
