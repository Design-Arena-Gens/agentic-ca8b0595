"use client";

import { useState } from 'react';
import { ResultSection, IssueItem } from './ResultSection';

export default function AnalyzerForm() {
  const [url, setUrl] = useState('');
  const [keywords, setKeywords] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<any | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const resp = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, keywords }),
      });
      if (!resp.ok) {
        const data = await resp.json().catch(() => ({}));
        throw new Error(data?.error || 'Failed to analyze page.');
      }
      const data = await resp.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message || 'Unexpected error.');
    } finally {
      setLoading(false);
    }
  }

  function copy(text: string) {
    navigator.clipboard.writeText(text);
  }

  return (
    <div>
      <form onSubmit={onSubmit} className="rounded-xl border border-slate-200 p-4 bg-slate-50">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-slate-700">Page URL</label>
            <input value={url} onChange={(e) => setUrl(e.target.value)} type="url" required placeholder="https://example.com/page" className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Target keywords (optional)</label>
            <input value={keywords} onChange={(e) => setKeywords(e.target.value)} type="text" placeholder="e.g. seo audit tool, page optimizer" className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500" />
          </div>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <button disabled={loading} type="submit" className="inline-flex items-center gap-2 rounded-md bg-brand-600 px-4 py-2 text-white hover:bg-brand-700 disabled:opacity-60">
            {loading ? 'Analyzing?' : 'Analyze page'}
          </button>
          {error && <span className="text-sm text-red-600">{error}</span>}
        </div>
      </form>

      {result && (
        <div className="mt-8">
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold">SEO Score: {result.score}/100</h2>
              <div className="text-sm text-slate-600">Analyzed: {result.url}</div>
            </div>
            <div className="mt-2 h-3 w-full rounded-full bg-slate-200">
              <div className="h-3 rounded-full bg-emerald-500" style={{ width: `${result.score}%` }} />
            </div>
          </div>

          <ResultSection title="Key Metrics">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
              <div className="rounded-md border p-3"><div className="text-slate-500">Title</div><div className="font-medium break-words">{result.metrics.title || '?'}</div><div className="text-slate-500 mt-1">{result.metrics.titleLength} chars</div></div>
              <div className="rounded-md border p-3"><div className="text-slate-500">Meta description</div><div className="font-medium break-words">{result.metrics.metaDescription || '?'}</div><div className="text-slate-500 mt-1">{result.metrics.metaDescriptionLength} chars</div></div>
              <div className="rounded-md border p-3"><div className="text-slate-500">H1 count</div><div className="font-medium">{result.metrics.h1Count}</div></div>
              <div className="rounded-md border p-3"><div className="text-slate-500">Images missing alt</div><div className="font-medium">{result.metrics.imagesMissingAlt}</div></div>
              <div className="rounded-md border p-3"><div className="text-slate-500">Open Graph tags</div><div className="font-medium">{result.metrics.ogTagCount}</div></div>
              <div className="rounded-md border p-3"><div className="text-slate-500">Twitter tags</div><div className="font-medium">{result.metrics.twitterTagCount}</div></div>
              <div className="rounded-md border p-3"><div className="text-slate-500">Canonical</div><div className="font-medium break-words">{result.metrics.canonical || '?'}</div></div>
              <div className="rounded-md border p-3"><div className="text-slate-500">Lang</div><div className="font-medium">{result.metrics.lang || '?'}</div></div>
            </div>
          </ResultSection>

          <ResultSection title="Issues & Recommendations">
            {result.issues.length === 0 ? (
              <div className="text-sm text-emerald-700">No critical issues found. Great work!</div>
            ) : (
              <div className="divide-y">
                {result.issues.map((it: any) => (
                  <IssueItem key={it.id} issue={it} />
                ))}
              </div>
            )}
          </ResultSection>

          <ResultSection title="AI Agent Suggestions: Copy & Apply">
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between">
                  <div className="font-medium">Proposed <title></title></div>
                  <button onClick={() => copy(result.generated.title)} className="text-sm text-brand-700 hover:underline">Copy</button>
                </div>
                <div className="mt-1 rounded-md border bg-slate-50 p-3 text-sm break-words">{result.generated.title || '?'}</div>
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <div className="font-medium">Proposed meta description</div>
                  <button onClick={() => copy(result.generated.description)} className="text-sm text-brand-700 hover:underline">Copy</button>
                </div>
                <div className="mt-1 rounded-md border bg-slate-50 p-3 text-sm break-words">{result.generated.description || '?'}</div>
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <div className="font-medium">Copy-paste tags</div>
                  <button onClick={() => copy(result.generated.tags)} className="text-sm text-brand-700 hover:underline">Copy</button>
                </div>
                <pre className="mt-1 rounded-md border bg-slate-50 p-3 text-xs overflow-auto whitespace-pre-wrap">{result.generated.tags}</pre>
              </div>
            </div>
          </ResultSection>
        </div>
      )}
    </div>
  );
}
