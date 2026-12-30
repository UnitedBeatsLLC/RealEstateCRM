'use client';
// Objection handling: browse stored playbooks, and ask for a rebuttal
// (knowledge-base match -> active AI provider -> deterministic template).
// API: /api/objections (GET list, POST ask).

import { useState, useEffect, FormEvent } from 'react';
import toast from 'react-hot-toast';
import { ShieldQuestion, Loader2, Info, MessageSquare, Sparkles, BookOpen } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { installObjectionPlaybookAction } from '@/lib/actions/objection-playbook';

type AskResponse = { response: string; type: string; relevance: number; source: string };

export default function ObjectionsPage() {
  const [objections, setObjections] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [answers, setAnswers] = useState<AskResponse[]>([]);
  const [askError, setAskError] = useState<string | null>(null);
  const [installing, setInstalling] = useState(false);

  function loadEntries() {
    fetch('/api/objections').then(r => r.json()).then(d => {
      // GET returns { entries, total } — not { objections }.
      setObjections(Array.isArray(d) ? d : d.entries || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }

  async function loadPlaybook() {
    if (installing) return;
    setInstalling(true);
    try {
      const res = await installObjectionPlaybookAction();
      if (res && res.error) {
        toast.error(res.error);
      } else {
        toast.success(`Starter playbook loaded: ${res?.installed ?? 0} added, ${res?.skipped ?? 0} already present.`);
        loadEntries();
      }
    } catch {
      toast.error('Could not load the starter playbook.');
    } finally {
      setInstalling(false);
    }
  }

  useEffect(() => {
    loadEntries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function ask(e: FormEvent) {
    e.preventDefault();
    const text = question.trim();
    if (!text || asking) return;
    setAsking(true);
    setAskError(null);
    setAnswers([]);
    try {
      const res = await fetch('/api/objections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ objection: text }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAskError(data?.error || 'Could not generate a response.');
      } else {
        setAnswers(Array.isArray(data.responses) ? data.responses : []);
      }
    } catch {
      setAskError('Could not reach the objections API.');
    } finally {
      setAsking(false);
    }
  }

  return (
    <TooltipProvider>
      <div className="p-6 max-w-4xl">
        <h1 className="text-2xl font-bold mb-2 flex items-center gap-2">
          <ShieldQuestion className="w-6 h-6 text-primary" /> Objection Handling
          <Tooltip><TooltipTrigger><Info className="w-4 h-4 text-muted-foreground" /></TooltipTrigger>
            <TooltipContent><p className="max-w-xs">AI-powered rebuttals for buyer/seller objections, with deterministic playbook templates when no AI provider is configured.</p></TooltipContent></Tooltip>
        </h1>
        <p className="text-muted-foreground mb-6 text-sm">Ask for a rebuttal, or browse stored playbooks below.</p>

        <button
          type="button"
          onClick={loadPlaybook}
          disabled={installing}
          className="mb-6 rounded-md border px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground hover:bg-muted flex items-center gap-1.5 disabled:opacity-50"
        >
          {installing ? <Loader2 className="w-4 h-4 animate-spin" /> : <BookOpen className="w-4 h-4" />}
          Load starter playbook
        </button>

        <form onSubmit={ask} className="mb-6 flex gap-2">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g. It is too expensive / I want to think about it / what do you charge?"
            className="flex-1 rounded-md border px-3 py-2 text-sm bg-background"
            aria-label="Objection to answer"
          />
          <button
            type="submit"
            disabled={asking || !question.trim()}
            className="rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm disabled:opacity-50"
          >
            {asking ? <Loader2 className="w-4 h-4 animate-spin inline" /> : <Sparkles className="w-4 h-4 inline" />} Get rebuttal
          </button>
        </form>

        {askError && <p className="text-sm text-destructive mb-4">{askError}</p>}
        {answers.length > 0 && (
          <div className="mb-6 rounded-lg border p-4 space-y-3">
            {answers.map((a, i) => (
              <div key={i}>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground">
                    {a.source === 'ai' ? 'AI response' : a.source === 'template' ? 'Playbook template' : 'From knowledge base'}
                  </span>
                </div>
                <p className="text-sm">{a.response}</p>
              </div>
            ))}
          </div>
        )}

        {loading && <div className="flex items-center gap-2 text-muted-foreground text-sm"><Loader2 className="w-4 h-4 animate-spin" /> Loading...</div>}
        {!loading && objections.length === 0 && (
          <div className="text-center py-12 border rounded-lg">
            <ShieldQuestion className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No stored playbooks yet. Load the starter playbook above, or use the box for an AI or template rebuttal.</p>
          </div>
        )}
        <div className="divide-y rounded-lg border">
          {objections.map((o: any) => (
            <div key={o.id} className="p-4">
              <div className="flex items-center gap-2 mb-1"><MessageSquare className="w-4 h-4 text-primary" /><span className="font-medium">{o.objection || o.title}</span></div>
              <p className="text-sm text-muted-foreground">{o.response || o.description}</p>
            </div>
          ))}
        </div>
      </div>
    </TooltipProvider>
  );
}
