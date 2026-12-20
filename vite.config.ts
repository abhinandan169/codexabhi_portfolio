import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig, loadEnv } from 'vite';

function readDotEnvFile(envPath: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!fs.existsSync(envPath)) return out;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    const val = line.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
    out[key] = val;
  }
  return out;
}

export default defineConfig(({ mode }) => {
  const mergedEnv = loadEnv(mode, process.cwd(), '');
  const dotEnv = {
    ...readDotEnvFile(path.resolve(process.cwd(), '.env')),
    ...readDotEnvFile(path.resolve(process.cwd(), `.env.${mode}`)),
    ...readDotEnvFile(path.resolve(process.cwd(), '.env.local')),
  };

  const urlCandidates = [
    process.env.VITE_SUPABASE_URL,
    mergedEnv.VITE_SUPABASE_URL,
    dotEnv.VITE_SUPABASE_URL,
  ];
  const resolvedSupabaseUrl =
    urlCandidates.map((v) => (v || '').trim()).find((v) => v.startsWith('http')) || '';

  // Never expose a private Supabase key to client bundles
  const privateKeyPrefix = ['sb', 'secret', ''].join('_');
  const isSafePublicKey = (val: string) =>
    val.length > 20 && !val.startsWith(privateKeyPrefix);
  const keyCandidates = [
    process.env.VITE_SUPABASE_ANON_KEY,
    mergedEnv.VITE_SUPABASE_ANON_KEY,
    dotEnv.VITE_SUPABASE_ANON_KEY,
  ];
  const resolvedSupabaseAnonKey =
    keyCandidates.map((v) => (v || '').trim()).find(isSafePublicKey) || '';

  return {
    plugins: [react(), tailwindcss()],
    define: {
      'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(resolvedSupabaseUrl),
      'import.meta.env.VITE_SUPABASE_ANON_KEY': JSON.stringify(resolvedSupabaseAnonKey),
    },
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      port: 3000,
      host: '0.0.0.0',
      allowedHosts: true,
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
