import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

const mockGetSession = vi.fn();
const mockOnAuthStateChange = vi.fn();
const mockLogin = vi.fn();

vi.mock('../lib/supabase', () => ({
  isSupabaseConfigured: true,
  assertSupabaseConfigured: vi.fn(),
  supabaseUrl: 'https://testproject.supabase.co',
  supabaseAnonKey: 'test-anon-key',
  supabase: {
    auth: {
      getSession: (...args: unknown[]) => mockGetSession(...args),
      onAuthStateChange: (...args: unknown[]) => mockOnAuthStateChange(...args),
    },
  },
}));

vi.mock('../services/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../services/api')>();
  return {
    ...actual,
    api: {
      ...actual.api,
      login: (...args: unknown[]) => mockLogin(...args),
      getTheme: vi.fn().mockResolvedValue(actual.defaultTheme),
    },
  };
});

vi.mock('sonner', () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn(),
    info: vi.fn(),
  },
}));

import { AdminLayout } from '../layouts/AdminLayout';
import { AdminLoginPage } from '../pages/admin/AdminLoginPage';
import { ConfirmDialog } from '../components/admin/ConfirmDialog';
import { ThemeProvider } from '../context/ThemeContext';

describe('Admin authentication guard & ConfirmDialog safety', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockOnAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: vi.fn() } },
    });
  });

  it('redirects unauthenticated visitors from /admin/system-check to /admin/login with ?redirect=', async () => {
    mockGetSession.mockResolvedValue({ data: { session: null } });

    render(
      <ThemeProvider>
        <MemoryRouter initialEntries={['/admin/system-check']}>
          <Routes>
            <Route path="/admin/*" element={<AdminLayout />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
          </Routes>
        </MemoryRouter>
      </ThemeProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('login-input-email')).toBeInTheDocument();
    });
  });

  it('submits credentials on AdminLoginPage and navigates to safe redirect path', async () => {
    const user = userEvent.setup();
    mockGetSession.mockResolvedValue({ data: { session: null } });
    mockLogin.mockResolvedValue({ success: true });

    render(
      <MemoryRouter initialEntries={['/admin/login?redirect=%2Fadmin%2Fsystem-check']}>
        <Routes>
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin/system-check" element={<div data-testid="dest-system-check">Target</div>} />
          <Route path="/admin" element={<div data-testid="dest-admin">Admin</div>} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByTestId('login-input-email')).toBeInTheDocument();
    });

    await user.type(screen.getByTestId('login-input-email'), 'owner@portfolio.dev');
    await user.type(screen.getByTestId('login-input-password'), 'secret-pass-123');
    await user.click(screen.getByTestId('login-submit-btn'));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith('owner@portfolio.dev', 'secret-pass-123');
    });
    expect(await screen.findByTestId('dest-system-check')).toBeInTheDocument();
  });

  it('prevents duplicate onConfirm calls on ConfirmDialog while async action is running', async () => {
    const user = userEvent.setup();
    let resolveConfirm!: () => void;
    const onConfirm = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveConfirm = resolve;
        })
    );

    render(
      <ConfirmDialog
        isOpen={true}
        title="Delete Item"
        message="Are you sure?"
        onConfirm={onConfirm}
        onCancel={vi.fn()}
      />
    );

    const submitBtn = screen.getByTestId('confirm-dialog-submit');
    await user.click(submitBtn);
    await user.click(submitBtn);

    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(submitBtn).toBeDisabled();

    resolveConfirm();
    await waitFor(() => {
      expect(submitBtn).not.toBeDisabled();
    });
  });
});
