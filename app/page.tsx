import AnalyzerForm from '@/components/AnalyzerForm';

export default function Page() {
  return (
    <main>
      <h1 className="text-3xl font-bold tracking-tight">SEO Optimize AI Agent</h1>
      <p className="mt-2 text-slate-600">Enter a URL to audit and receive actionable, copy-ready optimizations.</p>
      <div className="mt-6">
        <AnalyzerForm />
      </div>
    </main>
  );
}
