import React, { useState } from 'react';
import { Profile, SocialLink } from '../../types';
import { Mail, Phone, MapPin, Send, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../../services/api';
import confetti from 'canvas-confetti';
import { AnimatedSectionTitle, Magnetic } from '../common/MotionPrimitives';

interface ContactProps {
  profile: Profile;
  socialLinks?: SocialLink[];
}

export const Contact: React.FC<ContactProps> = ({ profile }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const validateForm = () => {
    const errs: Record<string, string> = {};
    if (!formData.name.trim()) {
      errs.name = 'Name is required';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim() || !emailRegex.test(formData.email.trim())) {
      errs.email = 'Valid email is required';
    }
    if (!formData.message.trim()) {
      errs.message = 'Message is required';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Honeypot check: If filled, bot triggered the hidden field
    if (honeypot.trim()) {
      setIsSubmitting(true);
      setTimeout(() => {
        setIsSubmitting(false);
        setSubmitted(true);
        toast.success('Message sent! I will get back to you soon.');
      }, 400);
      return;
    }

    if (!validateForm()) {
      toast.error('Please fill in name, email and message');
      return;
    }

    setIsSubmitting(true);
    try {
      await api.addMessage({
        name: formData.name.trim(),
        email: formData.email.trim(),
        subject: formData.subject.trim() || 'Portfolio Message',
        message: formData.message.trim(),
      });

      try {
        confetti({
          particleCount: 50,
          spread: 65,
          origin: { y: 0.6 },
          colors: ['#E53935', '#111111', '#FF7A70', '#FFFFFF'],
        });
      } catch {
        // ignore confetti errors
      }

      setSubmitted(true);
      toast.success('Message sent! I will get back to you soon.');
      setFormData({ name: '', email: '', subject: '', message: '' });
      setErrors({});
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to send. Try again.';
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const hasEmail = Boolean(profile.email && profile.email.trim());
  const hasPhone = Boolean(profile.phone && profile.phone.trim());
  const hasLocation = Boolean(profile.location && profile.location.trim());

  return (
    <section
      id="contact"
      data-testid="contact-section"
      className="section-y relative bg-[#FAFAFA] dark:bg-[var(--bg-alt)] border-t border-[var(--border)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Heading & Optional Contact Info */}
          <div className="lg:col-span-5">
            <div className="mb-2">
              <span className="eyebrow-label">Contact</span>
            </div>

            <AnimatedSectionTitle className="font-heading text-3xl sm:text-5xl font-bold text-[var(--text)] tracking-tight mb-5">
              Get in <span className="text-[var(--accent)]">touch.</span>
            </AnimatedSectionTitle>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed mb-8">
              Have a project in mind? Want to say hi? Drop me a message.
            </p>

            {(hasEmail || hasPhone || hasLocation) && (
              <div className="space-y-4">
                {hasEmail && (
                  <div className="flex items-center gap-4">
                    <div className="w-11 h-11 rounded-2xl bg-[var(--accent-light)] text-[var(--accent)] flex items-center justify-center shrink-0">
                      <Mail size={19} />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] block">
                        Email
                      </span>
                      <a
                        href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(profile.email.trim())}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm sm:text-base font-semibold text-[var(--text)] hover:text-[var(--accent)] transition-colors break-all"
                      >
                        {profile.email}
                      </a>
                    </div>
                  </div>
                )}

                {hasPhone && (
                  <div className="flex items-center gap-4">
                    <div className="w-11 h-11 rounded-2xl bg-[var(--accent-light)] text-[var(--accent)] flex items-center justify-center shrink-0">
                      <Phone size={19} />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] block">
                        Phone
                      </span>
                      <span className="text-sm sm:text-base font-semibold text-[var(--text)]">
                        {profile.phone}
                      </span>
                    </div>
                  </div>
                )}

                {hasLocation && (
                  <div className="flex items-center gap-4">
                    <div className="w-11 h-11 rounded-2xl bg-[var(--accent-light)] text-[var(--accent)] flex items-center justify-center shrink-0">
                      <MapPin size={19} />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] block">
                        Location
                      </span>
                      <span className="text-sm sm:text-base font-semibold text-[var(--text)]">
                        {profile.location}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Column: Contact Form */}
          <div className="lg:col-span-7">
            <div className="card-soft glow-card p-6 sm:p-8 bg-white dark:bg-[#141416] border border-[var(--border)] shadow-lg">
              {submitted ? (
                <div className="py-10 text-center animate-in fade-in zoom-in-95 duration-300">
                  <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 mx-auto flex items-center justify-center mb-4">
                    <CheckCircle2 size={32} />
                  </div>
                  <h3 className="font-heading font-bold text-2xl text-[var(--text)] mb-2 tracking-tight">
                    Message sent!
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto mb-6 leading-relaxed">
                    Thanks for reaching out. I will get back to you soon.
                  </p>

                  <button
                    onClick={() => setSubmitted(false)}
                    data-testid="contact-reset-btn"
                    className="btn-secondary text-xs !py-2.5 !px-5"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  {/* Honeypot Spam Protection */}
                  <div className="hidden" aria-hidden="true" style={{ display: 'none' }}>
                    <label htmlFor="_hp_check">Leave empty</label>
                    <input
                      id="_hp_check"
                      type="text"
                      name="_hp_security_check"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <input
                        type="text"
                        required
                        aria-label="Your name"
                        data-testid="contact-input-name"
                        value={formData.name}
                        onChange={(e) => {
                          setFormData({ ...formData, name: e.target.value });
                          if (errors.name) setErrors({ ...errors, name: '' });
                        }}
                        placeholder="Your name"
                        className={`input-x ${errors.name ? 'border-red-500 ring-2 ring-red-100 dark:ring-red-950/40' : ''}`}
                      />
                    </div>

                    <div>
                      <input
                        type="email"
                        required
                        aria-label="Your email"
                        data-testid="contact-input-email"
                        value={formData.email}
                        onChange={(e) => {
                          setFormData({ ...formData, email: e.target.value });
                          if (errors.email) setErrors({ ...errors, email: '' });
                        }}
                        placeholder="Your email"
                        className={`input-x ${errors.email ? 'border-red-500 ring-2 ring-red-100 dark:ring-red-950/40' : ''}`}
                      />
                    </div>
                  </div>

                  <div>
                    <input
                      type="text"
                      aria-label="Subject"
                      data-testid="contact-input-subject"
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      placeholder="Subject"
                      className="input-x"
                    />
                  </div>

                  <div>
                    <textarea
                      required
                      rows={6}
                      aria-label="Your message"
                      data-testid="contact-input-message"
                      value={formData.message}
                      onChange={(e) => {
                        setFormData({ ...formData, message: e.target.value });
                        if (errors.message) setErrors({ ...errors, message: '' });
                      }}
                      placeholder="Your message..."
                      className={`input-x resize-none ${errors.message ? 'border-red-500 ring-2 ring-red-100 dark:ring-red-950/40' : ''}`}
                    />
                  </div>

                  <Magnetic className="w-full">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      data-testid="contact-submit-btn"
                      className="w-full btn-primary !py-3.5 text-base flex items-center justify-center gap-2 cursor-pointer shadow-md hover:shadow-lg disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <span className="flex items-center gap-2">
                          <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                          <span>Sending...</span>
                        </span>
                      ) : (
                        <>
                          <Send size={17} />
                          <span>Send Message</span>
                        </>
                      )}
                    </button>
                  </Magnetic>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
