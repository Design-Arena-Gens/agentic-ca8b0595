import { IssueBadge } from './IssueBadge';

export function ResultSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="text-xl font-semibold mb-3 text-slate-800">{title}</h2>
      <div className="rounded-lg border border-slate-200 p-4 bg-white shadow-sm">{children}</div>
    </section>
  );
}

export function IssueItem({ issue }: { issue: { id: string; severity: 'low' | 'medium' | 'high'; message: string; recommendation: string } }) {
  return (
    <div className="flex items-start gap-3 py-2">
      <IssueBadge severity={issue.severity} />
      <div>
        <p className="font-medium text-slate-900">{issue.message}</p>
        <p className="text-sm text-slate-600">{issue.recommendation}</p>
      </div>
    </div>
  );
}
