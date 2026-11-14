import { supabase, assertSupabaseConfigured, supabaseUrl } from './supabase';

export const PORTFOLIO_BUCKET = 'portfolio-media';

export type UploadKind = 'image' | 'pdf' | 'video' | 'any';

export interface UploadResult {
  /** Clean public URL without query parameters — save only this value in database columns. */
  publicUrl: string;
  /** Public URL with cache-busting query param for immediate UI preview updates. */
  cacheBustedUrl: string;
  storagePath: string;
  fileName: string;
  fileSizeLabel: string;
  mimeType: string;
}

const IMAGE_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
  'image/svg+xml',
  'image/x-icon',
  'image/vnd.microsoft.icon',
]);

const VIDEO_MIME_TYPES = new Set(['video/mp4', 'video/webm', 'image/gif']);

// Session-stable cache-bust version per asset path so images do not flicker on re-renders,
// while still refreshing across page loads and immediately after uploads.
const SESSION_ASSET_VERSION = String(Date.now());
const uploadedVersionMap = new Map<string, string>();

export function bumpMediaVersion(url?: string | null, version = String(Date.now())): void {
  if (!url) return;
  const clean = url.split('?')[0].split('#')[0];
  uploadedVersionMap.set(clean, version);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function validateUploadFile(file: File, kind: UploadKind): string | null {
  if (!file || file.size === 0) {
    return 'Selected file is empty.';
  }
  const nameLower = file.name.toLowerCase();

  if (kind === 'image') {
    const extOk = /\.(png|jpe?g|webp|gif|svg|ico)$/i.test(nameLower);
    if (!IMAGE_MIME_TYPES.has(file.type) && !extOk) {
      return 'Please select a valid image file (PNG, JPG, WebP, GIF, or SVG).';
    }
    if (file.size > 5 * 1024 * 1024) {
      return 'Image must be 5 MB or smaller.';
    }
  } else if (kind === 'pdf') {
    const extOk = nameLower.endsWith('.pdf');
    if (file.type !== 'application/pdf' && !extOk) {
      return 'Please select a valid PDF document (.pdf).';
    }
    if (file.size > 10 * 1024 * 1024) {
      return 'PDF document must be 10 MB or smaller.';
    }
  } else if (kind === 'video') {
    const extOk = /\.(mp4|webm|gif)$/i.test(nameLower);
    if (!VIDEO_MIME_TYPES.has(file.type) && !extOk) {
      return 'Please select an MP4, WebM, or GIF preview file.';
    }
    if (file.size > 15 * 1024 * 1024) {
      return 'Preview video/GIF must be 15 MB or smaller.';
    }
  } else {
    if (file.size > 15 * 1024 * 1024) {
      return 'File must be 15 MB or smaller.';
    }
  }

  return null;
}

/**
 * Extracts the storage object path inside `portfolio-media` from a public Supabase URL.
 * Returns null if the URL is external or not part of this Supabase project's bucket.
 */
export function extractStoragePathFromUrl(url?: string | null): string | null {
  if (!url || !url.trim()) return null;
  const cleanUrl = url.split('?')[0].split('#')[0];
  const marker = `/storage/v1/object/public/${PORTFOLIO_BUCKET}/`;
  const idx = cleanUrl.indexOf(marker);
  if (idx === -1) return null;
  if (supabaseUrl && !cleanUrl.startsWith(supabaseUrl)) {
    return null;
  }
  const encodedPath = cleanUrl.slice(idx + marker.length);
  try {
    return decodeURIComponent(encodedPath);
  } catch {
    return encodedPath;
  }
}

/**
 * Appends or updates `?v=<version>` when rendering stored `portfolio-media` assets in UI components
 * so visitors receive fresh files after updates without modifying saved database URLs.
 */
export function withCacheBust(url?: string | null, version?: string | number): string {
  if (!url || !url.trim()) return '';
  const trimmed = url.trim();
  if (!/^https?:\/\//i.test(trimmed)) return trimmed;
  if (!trimmed.includes(`/storage/v1/object/public/${PORTFOLIO_BUCKET}/`)) {
    return trimmed;
  }
  try {
    const u = new URL(trimmed);
    const clean = trimmed.split('?')[0].split('#')[0];
    const resolvedVersion = version
      ? String(version)
      : uploadedVersionMap.get(clean) || SESSION_ASSET_VERSION;
    if (!u.searchParams.has('v') || version || uploadedVersionMap.has(clean)) {
      u.searchParams.set('v', resolvedVersion);
    }
    return u.toString();
  } catch {
    return trimmed;
  }
}

export async function deleteStorageFileByUrl(url?: string | null): Promise<void> {
  const path = extractStoragePathFromUrl(url);
  if (!path) return;
  try {
    assertSupabaseConfigured();
    const { error } = await supabase.storage.from(PORTFOLIO_BUCKET).remove([path]);
    if (error) {
      console.warn('Could not delete old file from storage:', error.message);
    }
  } catch (err) {
    console.warn('Storage cleanup skipped:', err);
  }
}

/**
 * Uploads a file with a unique path (`upsert: false`) to `portfolio-media`.
 * Does not delete the previous file; old files are cleaned up after the database update succeeds.
 */
export async function uploadPortfolioFile(
  file: File,
  folder = 'uploads',
  options?: {
    kind?: UploadKind;
    previousUrl?: string | null;
    onProgress?: (percent: number) => void;
  }
): Promise<UploadResult> {
  assertSupabaseConfigured();

  const kind = options?.kind ?? 'any';
  const validationError = validateUploadFile(file, kind);
  if (validationError) {
    throw new Error(validationError);
  }

  options?.onProgress?.(10);

  const { data: sessionData, error: sessionErr } = await supabase.auth.getSession();
  if (sessionErr || !sessionData.session) {
    throw new Error('Your admin session has expired. Please sign in again to upload files.');
  }

  options?.onProgress?.(25);

  const sanitizedName = file.name
    .replace(/[^a-zA-Z0-9._-]+/g, '_')
    .replace(/^_+|_+$/g, '');
  const uniquePrefix = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const cleanFolder = (folder || 'uploads').replace(/^\/+|\/+$/g, '') || 'uploads';
  const storagePath = `${cleanFolder}/${uniquePrefix}_${sanitizedName || 'file'}`;

  options?.onProgress?.(50);

  const { error: uploadError } = await supabase.storage
    .from(PORTFOLIO_BUCKET)
    .upload(storagePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type || undefined,
    });

  if (uploadError) {
    throw new Error(
      `Upload failed: ${uploadError.message}. Verify bucket "${PORTFOLIO_BUCKET}" exists with public read and authenticated upload policies.`
    );
  }

  options?.onProgress?.(85);

  const { data: pubData } = supabase.storage.from(PORTFOLIO_BUCKET).getPublicUrl(storagePath);
  const publicUrl = (pubData?.publicUrl || '').split('?')[0];
  if (!publicUrl) {
    throw new Error(`Could not resolve public URL for "${storagePath}" in "${PORTFOLIO_BUCKET}".`);
  }

  const version = String(Date.now());
  bumpMediaVersion(publicUrl, version);
  const cacheBustedUrl = withCacheBust(publicUrl, version);

  options?.onProgress?.(100);

  return {
    publicUrl,
    cacheBustedUrl,
    storagePath,
    fileName: file.name,
    fileSizeLabel: formatFileSize(file.size),
    mimeType: file.type || (kind === 'pdf' ? 'application/pdf' : 'application/octet-stream'),
  };
}

export async function uploadPublicFile(
  file: File,
  folder = 'uploads',
  options?: {
    kind?: UploadKind;
    previousUrl?: string | null;
    onProgress?: (percent: number) => void;
  }
): Promise<string> {
  const result = await uploadPortfolioFile(file, folder, options);
  return result.publicUrl;
}
