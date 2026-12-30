'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { submitLandingPageLeadAction } from '@/lib/actions/website';

/**
 * Blog post lead-capture CTA form (Tick AF, 2026-12-30).
 * Rendered on tenant blog posts whose `hasCta` flag is set. Submits through the
 * same public capture action as the landing pages (Tick T): Contact + Lead with
 * source attribution and Smart Plan auto-enrollment, wrapped so an enrollment
 * failure cannot fail the visitor submission.
 */
export default function BlogLeadCaptureForm({
  workspaceId,
  postTitle,
}: {
  workspaceId: string;
  postTitle: string;
}) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !email.trim()) {
      toast.error('Name and email are required.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await submitLandingPageLeadAction(workspaceId, postTitle, {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        type: 'BUYER',
      }, 'Blog Post');
      if (res && res.error) {
        toast.error(res.error);
        return;
      }
      setDone(true);
      toast.success('Thanks! Your request has been received.');
    } catch {
      toast.error('Could not submit your request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="mt-12 rounded-2xl border border-primary/30 bg-primary/5 p-8 text-center">
        <p className="text-lg font-bold text-foreground">Thanks - we received your request.</p>
        <p className="text-sm text-muted-foreground mt-2">
          Our team will reach out to you shortly.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-12 rounded-2xl border border-border bg-muted/30 p-8">
      <h2 className="text-xl font-black text-foreground">Interested in this topic?</h2>
      <p className="text-sm text-muted-foreground mt-1 mb-5">
        Tell us how to reach you and our team will follow up.
      </p>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <input
          type="text"
          required
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          placeholder="First name"
          className="bg-background border border-border/60 rounded-xl px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        />
        <input
          type="text"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          placeholder="Last name"
          className="bg-background border border-border/60 rounded-xl px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          className="bg-background border border-border/60 rounded-xl px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        />
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Phone (optional)"
          className="bg-background border border-border/60 rounded-xl px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        />
        <button
          type="submit"
          disabled={submitting}
          className="sm:col-span-2 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-sm px-4 py-2.5 rounded-xl transition-colors cursor-pointer disabled:opacity-60"
        >
          {submitting ? 'Sending...' : 'Request Information'}
        </button>
      </form>
    </div>
  );
}
