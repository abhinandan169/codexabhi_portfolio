import React from 'react';
import { ArrowRight, Briefcase, Mail } from 'lucide-react';
import { AnimatedSectionTitle, Magnetic } from '../common/MotionPrimitives';

interface HireMeBannerProps {
  email?: string;
}

export const HireMeBanner: React.FC<HireMeBannerProps> = ({ email }) => {
  const gmailUrl = email?.trim()
    ? `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email.trim())}`
    : '#contact';

  return (
    <section data-testid="hire-me-banner" className="section-y">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-[#111111] text-white p-10 sm:p-16 relative overflow-hidden">
          {/* Top-right blurred accent glow */}
          <div
            className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[var(--accent)] blur-3xl opacity-40"
            aria-hidden="true"
          />

          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-[var(--accent)] mb-4">
              <span className="inline-block w-5 h-[2px] bg-[var(--accent)] rounded-full" />
              <span>Hire Me</span>
            </div>

            <AnimatedSectionTitle className="font-heading text-3xl sm:text-5xl font-bold leading-tight tracking-tight text-white">
              Looking for a Software Engineer who ships{' '}
              <span className="text-[var(--accent)] whitespace-nowrap">quality code?</span>
            </AnimatedSectionTitle>

            <p className="text-gray-300 text-lg mt-4 leading-relaxed max-w-2xl">
              I&apos;m currently open to Software Engineering opportunities — full-time, contract, or
              freelance. Let&apos;s chat.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Magnetic>
                <a
                  href="#contact"
                  data-testid="hire-banner-contact-btn"
                  className="btn-primary !py-3.5 !px-7 text-sm sm:text-base shadow-lg"
                >
                  <Briefcase size={17} />
                  <span>Get in touch</span>
                  <ArrowRight size={17} />
                </a>
              </Magnetic>

              <a
                href={gmailUrl}
                target={gmailUrl.startsWith('http') ? '_blank' : undefined}
                rel={gmailUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
                data-testid="hire-banner-email-btn"
                className="px-7 py-3.5 rounded-full border border-white/25 hover:border-white/50 text-white font-semibold text-sm sm:text-base transition-colors hover:bg-white/10 inline-flex items-center gap-2"
              >
                <Mail size={17} />
                <span>Email Me</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
