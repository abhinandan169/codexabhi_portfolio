import React, { useState } from 'react';
import { Testimonial } from '../../types';
import { ChevronLeft, ChevronRight, Star, Quote } from 'lucide-react';
import { withCacheBust } from '../../lib/storage';
import { AnimatedSectionTitle } from '../common/MotionPrimitives';

interface TestimonialsProps {
  testimonials: Testimonial[];
}

export const Testimonials: React.FC<TestimonialsProps> = ({ testimonials }) => {
  const published = testimonials.filter((t) => t.status === 'published');
  const [currentIndex, setCurrentIndex] = useState(0);

  if (published.length === 0) return null;

  const current = published[currentIndex];

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? published.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === published.length - 1 ? 0 : prev + 1));
  };

  return (
    <section data-testid="testimonials-section" className="section-y relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <div className="mb-2">
              <span className="eyebrow-label">Testimonials</span>
            </div>
            <AnimatedSectionTitle className="font-heading text-3xl sm:text-5xl font-bold text-[var(--text)] tracking-tight">
              What people <span className="text-[var(--accent)]">say about my work.</span>
            </AnimatedSectionTitle>
          </div>

          {/* Carousel Navigation Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrev}
              data-testid="testimonial-prev-btn"
              aria-label="Previous testimonial"
              className="p-3 rounded-full border border-[var(--border)] text-[var(--text)] hover:bg-[var(--bg-alt)] hover:border-[var(--accent)] transition-all"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={handleNext}
              data-testid="testimonial-next-btn"
              aria-label="Next testimonial"
              className="p-3 rounded-full border border-[var(--border)] text-[var(--text)] hover:bg-[var(--bg-alt)] hover:border-[var(--accent)] transition-all"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {/* Carousel Card */}
        <div className="card-soft p-8 sm:p-12 bg-[var(--bg-alt)] border border-[var(--border)] rounded-3xl relative overflow-hidden">
          <Quote
            size={80}
            className="absolute top-6 right-8 text-[var(--accent)] opacity-10 pointer-events-none"
          />

          <div className="flex flex-col lg:flex-row lg:items-center gap-8 relative z-10">
            {/* Avatar & Author Info */}
            <div className="flex items-center gap-4 lg:flex-col lg:items-start shrink-0">
              {current.avatar ? (
                <img
                  src={withCacheBust(current.avatar)}
                  alt={current.name}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover border-2 border-[var(--border)] shadow-md"
                />
              ) : (
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[var(--accent-light)] text-[var(--accent)] border-2 border-[var(--border)] shadow-md flex items-center justify-center font-heading font-bold text-xl">
                  {(current.name || 'A').slice(0, 2).toUpperCase()}
                </div>
              )}
              <div>
                <h3 className="font-heading font-bold text-lg text-[var(--text)]">{current.name}</h3>
                <p className="text-xs font-semibold text-[var(--accent)]">{current.role}</p>
                <p className="text-xs font-mono text-[var(--text-muted)]">{current.company}</p>
              </div>
            </div>

            {/* Testimonial Quote */}
            <div className="flex-1 lg:pl-8 lg:border-l lg:border-[var(--border)]">
              {/* Star Rating */}
              <div className="flex items-center gap-1 mb-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={16}
                    className={
                      i < current.rating
                        ? 'text-amber-500 fill-amber-500'
                        : 'text-gray-300 dark:text-gray-700'
                    }
                  />
                ))}
              </div>

              <blockquote className="text-lg sm:text-xl text-[var(--text)] font-medium leading-relaxed italic">
                "{current.content}"
              </blockquote>
            </div>
          </div>

          {/* Dots Indicator */}
          <div className="flex items-center justify-center gap-2 mt-8 pt-6 border-t border-[var(--border-soft)]">
            {published.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  currentIndex === idx ? 'w-8 bg-[var(--accent)]' : 'w-2 bg-[var(--border)] hover:bg-[var(--text-muted)]'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
