export function IssueBadge({ severity }: { severity: 'low' | 'medium' | 'high' }) {
  const color = severity === 'high' ? 'bg-red-100 text-red-700' : severity === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700';
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${color}`}>
      {severity.toUpperCase()}
    </span>
  );
}
