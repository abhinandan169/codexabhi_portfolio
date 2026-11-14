import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockRemoveStorage = vi.fn().mockResolvedValue({ error: null });
const mockFrom = vi.fn();

vi.mock('../lib/supabase', () => ({
  supabaseUrl: 'https://testproject.supabase.co',
  supabaseAnonKey: 'test-anon-key',
  isSupabaseConfigured: true,
  assertSupabaseConfigured: vi.fn(),
  supabase: {
    from: (...args: unknown[]) => mockFrom(...args),
    storage: {
      from: () => ({
        remove: mockRemoveStorage,
      }),
    },
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null }, error: null }),
    },
  },
}));

import { api, validateBackupPayload } from '../services/api';

function makeQueryChain(result: { data?: unknown; error?: unknown } = { data: [], error: null }) {
  const chain: Record<string, any> = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    neq: vi.fn().mockResolvedValue({ error: result.error ?? null }),
    order: vi.fn().mockReturnThis(),
    limit: vi.fn().mockResolvedValue(result),
    maybeSingle: vi.fn().mockResolvedValue(result),
    upsert: vi.fn().mockResolvedValue({ error: result.error ?? null }),
    insert: vi.fn().mockResolvedValue({ error: result.error ?? null }),
    update: vi.fn().mockReturnThis(),
    delete: vi.fn().mockReturnThis(),
    then: (resolve: (val: unknown) => void) => resolve(result),
  };
  return chain;
}

describe('api data layer & backup validation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetches and maps projects cleanly', async () => {
    const projectChain = makeQueryChain({
      data: [
        {
          id: 'p1',
          slug: 'smart-cli',
          title: 'Smart CLI',
          description: 'Fast developer CLI',
          category: 'Python',
          tech: ['Python', 'Click'],
          pinned: true,
          hidden: false,
          status: 'published',
        },
      ],
      error: null,
    });
    mockFrom.mockReturnValue(projectChain);

    const list = await api.getProjects();
    expect(list).toHaveLength(1);
    expect(list[0].title).toBe('Smart CLI');
    expect(list[0].pinned).toBe(true);
    expect(list[0].tech).toEqual(['Python', 'Click']);
  });

  it('saves project with auto-slug and cleans replaced storage image only after upsert succeeds', async () => {
    const oldUrl =
      'https://testproject.supabase.co/storage/v1/object/public/portfolio-media/projects/old-cover.png';
    const newUrl =
      'https://testproject.supabase.co/storage/v1/object/public/portfolio-media/projects/new-cover.png';

    const projectsSelectPrevChain = makeQueryChain({
      data: { image: oldUrl, preview_video: '', preview_gif: '' },
      error: null,
    });
    const projectsUpsertChain = makeQueryChain({ data: [], error: null });
    const projectsListChain = makeQueryChain({
      data: [{ id: 'p1', slug: 'my-cool-app', title: 'My Cool App', image: newUrl, status: 'published' }],
      error: null,
    });
    const activityChain = makeQueryChain({ data: null, error: null });

    let projectsCallCount = 0;
    mockFrom.mockImplementation((table: string) => {
      if (table === 'activity_logs') return activityChain;
      if (table === 'projects') {
        projectsCallCount += 1;
        if (projectsCallCount === 1) return projectsSelectPrevChain;
        if (projectsCallCount === 2) return projectsUpsertChain;
        return projectsListChain;
      }
      return makeQueryChain();
    });

    const result = await api.saveProject({
      id: 'p1',
      slug: '',
      title: 'My Cool App',
      description: 'Desc',
      category: 'Python',
      tech: ['Python'],
      image: newUrl,
      github_url: '',
      live_url: '',
      pinned: false,
      hidden: false,
      status: 'published',
      date: '2026',
    });

    expect(projectsUpsertChain.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'p1', slug: 'my-cool-app', image: newUrl }),
      { onConflict: 'id' }
    );
    expect(mockRemoveStorage).toHaveBeenCalledWith(['projects/old-cover.png']);
    expect(result[0].image).toBe(newUrl);
  });

  it('inserts contact message with created id into messages table', async () => {
    const msgChain = makeQueryChain({ error: null });
    mockFrom.mockImplementation((table: string) => {
      if (table === 'messages') return msgChain;
      return makeQueryChain();
    });

    const saved = await api.addMessage({
      name: 'Rohan Sharma',
      email: 'rohan@company.in',
      subject: 'Hiring Inquiry',
      message: 'Would love to connect.',
    });

    expect(saved.id).toMatch(/^msg_/);
    expect(saved.read).toBe(false);
    expect(msgChain.insert).toHaveBeenCalledTimes(1);
    expect(msgChain.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        id: saved.id,
        name: 'Rohan Sharma',
        email: 'rohan@company.in',
        subject: 'Hiring Inquiry',
        message: 'Would love to connect.',
        read: false,
        starred: false,
      })
    );
  });

  it('validates backup payloads and aborts importBackup without touching DB when JSON is invalid', async () => {
    expect(validateBackupPayload('').valid).toBe(false);
    expect(validateBackupPayload('{bad json').valid).toBe(false);
    expect(validateBackupPayload(JSON.stringify({ skills: [] })).valid).toBe(false);
    expect(validateBackupPayload(JSON.stringify({ profile: { name: 'Abhinandan' }, skills: 'invalid' })).valid).toBe(
      false
    );

    const badRes = await api.importBackup(JSON.stringify({ profile: null }), 'replace');
    expect(badRes.success).toBe(false);
    expect(mockFrom).not.toHaveBeenCalled();

    const validJson = JSON.stringify({
      profile: { name: 'Abhinandan Kumar' },
      projects: [{ id: '1', title: 'Alpha' }],
    });
    const validation = validateBackupPayload(validJson);
    expect(validation.valid).toBe(true);
    expect(validation.summary?.projects).toBe(1);
  });
});
