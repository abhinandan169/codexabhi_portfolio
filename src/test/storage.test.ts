import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../lib/supabase', () => ({
  supabaseUrl: 'https://testproject.supabase.co',
  supabaseAnonKey: 'test-anon-key',
  isSupabaseConfigured: true,
  assertSupabaseConfigured: vi.fn(),
  supabase: {
    auth: { getSession: vi.fn() },
    storage: { from: vi.fn() },
  },
}));

import {
  validateUploadFile,
  formatFileSize,
  withCacheBust,
  extractStoragePathFromUrl,
  PORTFOLIO_BUCKET,
} from '../lib/storage';

function makeFile(name: string, type: string, sizeBytes: number): File {
  const blob = new Blob([new Uint8Array(Math.min(sizeBytes, 16))], { type });
  const file = new File([blob], name, { type });
  if (sizeBytes > 16) {
    Object.defineProperty(file, 'size', { value: sizeBytes });
  }
  return file;
}

describe('storage utilities', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects empty files and oversized files across upload kinds', () => {
    const empty = makeFile('empty.png', 'image/png', 0);
    expect(validateUploadFile(empty, 'image')).toBe('Selected file is empty.');

    const hugeImg = makeFile('big.png', 'image/png', 6 * 1024 * 1024);
    expect(validateUploadFile(hugeImg, 'image')).toBe('Image must be 5 MB or smaller.');

    const hugePdf = makeFile('big.pdf', 'application/pdf', 11 * 1024 * 1024);
    expect(validateUploadFile(hugePdf, 'pdf')).toBe('PDF document must be 10 MB or smaller.');

    const hugeVideo = makeFile('clip.mp4', 'video/mp4', 16 * 1024 * 1024);
    expect(validateUploadFile(hugeVideo, 'video')).toBe('Preview video/GIF must be 15 MB or smaller.');
  });

  it('validates MIME/extensions properly for images, PDFs, and videos', () => {
    const validPng = makeFile('avatar.png', 'image/png', 1024);
    expect(validateUploadFile(validPng, 'image')).toBeNull();

    const invalidImg = makeFile('script.exe', 'application/octet-stream', 1024);
    expect(validateUploadFile(invalidImg, 'image')).toContain('valid image file');

    const validPdf = makeFile('resume.pdf', 'application/pdf', 2048);
    expect(validateUploadFile(validPdf, 'pdf')).toBeNull();

    const invalidPdf = makeFile('notes.txt', 'text/plain', 512);
    expect(validateUploadFile(invalidPdf, 'pdf')).toContain('valid PDF document');

    const validWebm = makeFile('demo.webm', 'video/webm', 4096);
    expect(validateUploadFile(validWebm, 'video')).toBeNull();
  });

  it('formats byte sizes cleanly', () => {
    expect(formatFileSize(512)).toBe('512 B');
    expect(formatFileSize(4096)).toBe('4 KB');
    expect(formatFileSize(2.5 * 1024 * 1024)).toBe('2.50 MB');
  });

  it('extracts storage paths only from the current Supabase portfolio-media bucket', () => {
    const ownUrl = `https://testproject.supabase.co/storage/v1/object/public/${PORTFOLIO_BUCKET}/avatars/photo%201.png?v=123`;
    expect(extractStoragePathFromUrl(ownUrl)).toBe('avatars/photo 1.png');

    const externalUrl = 'https://cdn.mydomain.org/assets/photo.png';
    expect(extractStoragePathFromUrl(externalUrl)).toBeNull();

    const otherSupabase = `https://other.supabase.co/storage/v1/object/public/${PORTFOLIO_BUCKET}/avatars/pic.png`;
    expect(extractStoragePathFromUrl(otherSupabase)).toBeNull();
  });

  it('appends cache-busting query only to portfolio-media URLs', () => {
    const storageUrl = `https://testproject.supabase.co/storage/v1/object/public/${PORTFOLIO_BUCKET}/projects/cover.png`;
    expect(withCacheBust(storageUrl, '42')).toBe(`${storageUrl}?v=42`);

    const external = 'https://images.unsplash.com/photo-1';
    expect(withCacheBust(external, '42')).toBe(external);
    expect(withCacheBust('')).toBe('');
  });
});
