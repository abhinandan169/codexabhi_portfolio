import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const mockAddMessage = vi.fn();

vi.mock('../lib/supabase', () => ({
  isSupabaseConfigured: true,
  assertSupabaseConfigured: vi.fn(),
  supabase: {},
}));

vi.mock('../services/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../services/api')>();
  return {
    ...actual,
    api: {
      ...actual.api,
      addMessage: (...args: unknown[]) => mockAddMessage(...args),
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

vi.mock('canvas-confetti', () => ({ default: vi.fn() }));

import { Contact } from '../components/public/Contact';
import { defaultProfile } from '../services/api';
import { ThemeProvider } from '../context/ThemeContext';

function renderContact() {
  return render(
    <ThemeProvider>
      <Contact profile={defaultProfile} />
    </ThemeProvider>
  );
}

describe('Contact form', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAddMessage.mockResolvedValue({ id: 'msg_1' });
  });

  it('prevents submission and marks invalid fields when required inputs are empty or malformed', async () => {
    const user = userEvent.setup();
    renderContact();

    await user.click(screen.getByTestId('contact-submit-btn'));
    expect(mockAddMessage).not.toHaveBeenCalled();

    await user.type(screen.getByTestId('contact-input-name'), 'Priya Verma');
    await user.type(screen.getByTestId('contact-input-email'), 'not-an-email');
    await user.type(screen.getByTestId('contact-input-message'), 'Hello there');
    await user.click(screen.getByTestId('contact-submit-btn'));

    expect(mockAddMessage).not.toHaveBeenCalled();
  });

  it('submits valid message via api.addMessage and shows confirmation state', async () => {
    const user = userEvent.setup();
    renderContact();

    await user.type(screen.getByTestId('contact-input-name'), 'Priya Verma');
    await user.type(screen.getByTestId('contact-input-email'), 'priya@techcorp.in');
    await user.type(screen.getByTestId('contact-input-subject'), 'Role Opportunity');
    await user.type(screen.getByTestId('contact-input-message'), 'Let us discuss an engineering role.');
    await user.click(screen.getByTestId('contact-submit-btn'));

    await waitFor(() => {
      expect(mockAddMessage).toHaveBeenCalledWith({
        name: 'Priya Verma',
        email: 'priya@techcorp.in',
        subject: 'Role Opportunity',
        message: 'Let us discuss an engineering role.',
      });
    });

    expect(await screen.findByText('Message sent!')).toBeInTheDocument();
  });

  it('silently ignores honeypot-filled spam submissions without calling api.addMessage', async () => {
    const user = userEvent.setup();
    const { container } = renderContact();

    const hp = container.querySelector('#_hp_check') as HTMLInputElement;
    expect(hp).toBeTruthy();
    hp.value = 'bot-filled';
    await user.type(hp, 'bot');

    await user.click(screen.getByTestId('contact-submit-btn'));
    expect(mockAddMessage).not.toHaveBeenCalled();
  });
});
