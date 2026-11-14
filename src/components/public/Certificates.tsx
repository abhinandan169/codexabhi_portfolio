import React, { useState } from 'react';
import { Certificate } from '../../types';
import { Award, ExternalLink, Calendar, X } from 'lucide-react';
import { withCacheBust } from '../../lib/storage';
import { AnimatedSectionTitle, Tilt3D } from '../common/MotionPrimitives';

interface CertificatesProps {
  certificates: Certificate[];
}

export const Certificates: React.FC<CertificatesProps> = ({ certificates }) => {
  const published = certificates.filter((c) => c.status === 'published');
  const [activeCert, setActiveCert] = useState<Certificate | null>(null);

  return (
    <section id="certificates" data-testid="certificates-section" className="section-y relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <div className="mb-2">
              <span className="eyebrow-label">Certificates</span>
            </div>
            <AnimatedSectionTitle className="font-heading text-3xl sm:text-5xl font-bold text-[var(--text)] tracking-tight">
              Courses &amp; <span className="text-[var(--accent)]">certificates.</span>
            </AnimatedSectionTitle>
          </div>
          <p className="text-sm text-[var(--text-secondary)] max-w-sm">
            Courses and training I completed in Python, SQL, and coding fundamentals.
          </p>
        </div>

        {published.length === 0 ? (
          <div className="text-center py-12 rounded-2xl border border-[var(--border)] bg-[var(--bg-alt)] text-sm text-[var(--text-secondary)]">
            Nothing here yet
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {published.map((cert) => (
            <Tilt3D
              key={cert.id}
              data-testid={`certificate-card-${cert.id}`}
              className="card-soft glow-card flex flex-col justify-between group"
            >
              <div className="overflow-hidden rounded-[inherit] flex flex-col justify-between h-full">
                <div>
                  <div
                    className="aspect-[16/10] w-full overflow-hidden bg-[var(--bg-alt)] border-b border-[var(--border)] cursor-pointer relative flex items-center justify-center"
                    onClick={() => setActiveCert(cert)}
                  >
                    {cert.image ? (
                      <img
                        src={withCacheBust(cert.image)}
                        alt={cert.title}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center gap-2 text-[var(--text-muted)] p-6">
                        <div className="w-12 h-12 rounded-2xl bg-[var(--accent-light)] text-[var(--accent)] flex items-center justify-center">
                          <Award size={24} />
                        </div>
                        <span className="text-xs font-mono">{cert.issue_date || 'Certificate'}</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="px-3 py-1.5 rounded-full bg-white text-[var(--text)] text-xs font-semibold shadow-lg">
                        View Credential
                      </span>
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="flex items-center gap-2 mb-2 text-xs font-mono text-[var(--text-muted)]">
                      <Award size={14} className="text-[var(--accent)]" />
                      <span>{cert.issuer}</span>
                    </div>

                    <h3
                      onClick={() => setActiveCert(cert)}
                      className="font-heading font-bold text-lg text-[var(--text)] mb-3 group-hover:text-[var(--accent)] transition-colors cursor-pointer"
                    >
                      {cert.title}
                    </h3>

                    <div className="flex items-center gap-1.5 text-xs font-mono text-[var(--text-secondary)]">
                      <Calendar size={13} className="text-[var(--text-muted)]" />
                      <span>{cert.issue_date}</span>
                    </div>
                  </div>
                </div>

                {cert.credential_url && cert.credential_url.trim() !== '' && (
                  <div className="p-6 pt-0 border-t border-[var(--border-soft)] mt-4">
                    <a
                      href={cert.credential_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid={`cert-verify-${cert.id}`}
                      className="w-full btn-secondary text-xs !py-2 !px-4 justify-between"
                    >
                      <span>Verify Credential</span>
                      <ExternalLink size={14} />
                    </a>
                  </div>
                )}
              </div>
            </Tilt3D>
          ))}
        </div>
        )}
      </div>

      {/* Certificate Lightbox Modal */}
      {activeCert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="card-soft max-w-2xl w-full bg-white dark:bg-[#141416] border border-[var(--border)] p-6 sm:p-8 relative shadow-2xl">
            <button
              onClick={() => setActiveCert(null)}
              className="absolute top-4 right-4 p-2 rounded-full border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors"
            >
              <X size={18} />
            </button>

            {activeCert.image && (
              <div className="mb-4 rounded-xl overflow-hidden aspect-[16/10] border border-[var(--border)]">
                <img
                  src={withCacheBust(activeCert.image)}
                  alt={activeCert.title}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="text-xs font-mono text-[var(--accent)] font-semibold mb-1">
              {activeCert.issuer}
            </div>
            <h3 className="font-heading font-bold text-2xl text-[var(--text)] mb-2">
              {activeCert.title}
            </h3>
            <p className="text-xs font-mono text-[var(--text-muted)] mb-6">
              Issued: {activeCert.issue_date}
            </p>

            <div className="flex justify-end gap-3 pt-4 border-t border-[var(--border-soft)]">
              <button onClick={() => setActiveCert(null)} className="btn-secondary text-xs">
                Close
              </button>
              {activeCert.credential_url && activeCert.credential_url.trim() !== '' && (
                <a
                  href={activeCert.credential_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary text-xs"
                >
                  <span>Open Verification Page</span>
                  <ExternalLink size={14} />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
