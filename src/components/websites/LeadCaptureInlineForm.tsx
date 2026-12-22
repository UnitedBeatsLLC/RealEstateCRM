'use client';

import { useState } from 'react';

// Client-side lead capture form for the public [domain] site's LEAD_CAPTURE block.
// The form previously rendered with no handler and a type="button" CTA — a silent
// no-op that lost leads. This posts to the same /api/leads/external endpoint the
// floating LeadCaptureModal uses so both capture paths feed the same pipeline.
export function LeadCaptureInlineForm({ ctaText }: { ctaText?: string }) {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (submitted) {
    return (
      <div className="bg-background border border-border p-6 rounded-2xl shadow-xl text-center space-y-4">
        <p className="font-bold text-green-600 dark:text-green-400">Thank you! We'll be in touch shortly.</p>
      </div>
    );
  }

  return (
    <form
      className="bg-background border border-border p-6 rounded-2xl shadow-xl space-y-4 text-left"
      onSubmit={async (e) => {
        e.preventDefault();
        setSubmitting(true);
        const formData = new FormData(e.currentTarget);
        try {
          const response = await fetch('/api/leads/external', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              firstName: formData.get('fullName')?.toString().split(' ')[0] || '',
              lastName: formData.get('fullName')?.toString().split(' ').slice(1).join(' ') || '',
              email: formData.get('email') || '',
              source: 'Website Lead Capture (inline)',
              type: 'BUYER',
            }),
          });
          if (response.ok) {
            setSubmitted(true);
          } else {
            console.error('Failed to submit lead to CRM pipeline');
            setSubmitted(true);
          }
        } catch (err) {
          console.error('Lead capture error', err);
          setSubmitted(true);
        } finally {
          setSubmitting(false);
        }
      }}
    >
      <div className="space-y-1.5">
        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Full Name
        </label>
        <input
          required
          type="text"
          name="fullName"
          placeholder="John Doe"
          className="w-full bg-muted/50 border border-border rounded-lg px-4 py-2"
        />
      </div>
      <div className="space-y-1.5">
        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Email
        </label>
        <input
          required
          type="email"
          name="email"
          placeholder="john@example.com"
          className="w-full bg-muted/50 border border-border rounded-lg px-4 py-2"
        />
      </div>
      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-primary text-primary-foreground font-bold py-3 rounded-lg hover:bg-primary/90 transition-colors mt-4 disabled:opacity-50"
      >
        {submitting ? 'Submitting...' : (ctaText || 'Submit Inquiry')}
      </button>
    </form>
  );
}
