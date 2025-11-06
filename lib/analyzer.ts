import * as cheerio from 'cheerio';

export type Severity = 'low' | 'medium' | 'high';

export interface AnalysisMetrics {
  title: string | null;
  titleLength: number;
  metaDescription: string | null;
  metaDescriptionLength: number;
  canonical: string | null;
  robots: string | null;
  lang: string | null;
  h1Count: number;
  imagesMissingAlt: number;
  ogTagCount: number;
  twitterTagCount: number;
  viewport: string | null;
}

export interface Issue {
  id: string;
  severity: Severity;
  message: string;
  recommendation: string;
}

export interface GeneratedAssets {
  title: string;
  description: string;
  tags: string; // HTML block
}

export interface AnalysisResult {
  url: string;
  score: number; // 0-100
  metrics: AnalysisMetrics;
  issues: Issue[];
  generated: GeneratedAssets;
}

function normalizeUrl(inputUrl: string): string {
  try {
    const url = new URL(inputUrl);
    if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Invalid protocol');
    return url.toString();
  } catch {
    const withHttps = 'https://' + inputUrl.replace(/^https?:\/\//, '');
    const url = new URL(withHttps);
    return url.toString();
  }
}

function clamp(str: string, max: number): string {
  if (str.length <= max) return str;
  const cut = str.slice(0, max);
  const idx = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf(' '));
  return (idx > 40 ? cut.slice(0, idx) : cut).trim() + '?';
}

function scoreFromIssues(issues: Issue[]): number {
  let score = 100;
  for (const issue of issues) {
    if (issue.severity === 'high') score -= 12;
    if (issue.severity === 'medium') score -= 6;
    if (issue.severity === 'low') score -= 2;
  }
  return Math.max(0, Math.min(100, score));
}

function buildGeneratedAssets(metrics: AnalysisMetrics, pageUrl: string, keywords?: string): GeneratedAssets {
  const hostname = (() => { try { return new URL(pageUrl).hostname.replace(/^www\./, ''); } catch { return 'your site'; } })();
  const primary = metrics.title?.trim() || metrics.metaDescription?.split(/[\.\-\|]/)[0]?.trim() || hostname;
  const kws = (keywords || '').split(',').map(s => s.trim()).filter(Boolean);
  const titleBase = primary ? `${primary}` : `Page on ${hostname}`;
  const kwSuffix = kws.length ? ` | ${kws.slice(0, 2).join(' ? ')}` : '';
  const proposedTitle = clamp(titleBase + kwSuffix, 60);

  const descSource = metrics.metaDescription?.trim() || metrics.title?.trim() || `Learn more about ${hostname}.`;
  const proposedDescription = clamp(descSource + (kws.length ? ` ? ${kws.slice(0, 3).join(', ')}` : ''), 155);

  const tags = [
    `<title>${proposedTitle}</title>`,
    `<meta name="description" content="${proposedDescription}">`,
    metrics.canonical ? `<link rel="canonical" href="${metrics.canonical}">` : `<link rel="canonical" href="${pageUrl}">`,
    `<meta property="og:title" content="${proposedTitle}">`,
    `<meta property="og:description" content="${proposedDescription}">`,
    `<meta property="og:url" content="${pageUrl}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${proposedTitle}">`,
    `<meta name="twitter:description" content="${proposedDescription}">`,
  ].join('\n');

  return {
    title: proposedTitle,
    description: proposedDescription,
    tags,
  };
}

export async function analyzeHtml(pageUrl: string, html: string, keywords?: string): Promise<AnalysisResult> {
  const $ = cheerio.load(html);

  const title = $('title').first().text() || null;
  const metaDescription = $('meta[name="description"]').attr('content') || null;
  const canonical = $('link[rel="canonical"]').attr('href') || null;
  const robots = $('meta[name="robots"]').attr('content') || null;
  const lang = $('html').attr('lang') || null;
  const h1Count = $('h1').length;
  const imagesMissingAlt = $('img').toArray().filter(img => !($(img).attr('alt') || '').trim()).length;
  const ogTagCount = $('meta[property^="og:"]').length;
  const twitterTagCount = $('meta[name^="twitter:"]').length;
  const viewport = $('meta[name="viewport"]').attr('content') || null;

  const metrics: AnalysisMetrics = {
    title,
    titleLength: title ? title.length : 0,
    metaDescription,
    metaDescriptionLength: metaDescription ? metaDescription.length : 0,
    canonical,
    robots,
    lang,
    h1Count,
    imagesMissingAlt,
    ogTagCount,
    twitterTagCount,
    viewport,
  };

  const issues: Issue[] = [];
  if (!title) issues.push({ id: 'title-missing', severity: 'high', message: 'Missing <title> tag', recommendation: 'Add a concise, keyword-focused title under 60 characters.' });
  else if (metrics.titleLength < 15) issues.push({ id: 'title-short', severity: 'medium', message: 'Title is very short', recommendation: 'Expand title to better describe the page (40?60 chars).' });
  else if (metrics.titleLength > 60) issues.push({ id: 'title-long', severity: 'medium', message: 'Title may be truncated in SERPs', recommendation: 'Shorten title to under ~60 characters.' });

  if (!metaDescription) issues.push({ id: 'desc-missing', severity: 'high', message: 'Missing meta description', recommendation: 'Add a compelling description of 120?155 characters.' });
  else if (metrics.metaDescriptionLength < 70) issues.push({ id: 'desc-short', severity: 'low', message: 'Meta description is short', recommendation: 'Elaborate to 120?155 characters to drive clicks.' });
  else if (metrics.metaDescriptionLength > 165) issues.push({ id: 'desc-long', severity: 'low', message: 'Meta description may be truncated', recommendation: 'Trim to ~155 characters.' });

  if (h1Count === 0) issues.push({ id: 'h1-missing', severity: 'high', message: 'Missing H1 heading', recommendation: 'Include a single clear H1 describing the page.' });
  else if (h1Count > 1) issues.push({ id: 'h1-multiple', severity: 'low', message: 'Multiple H1 headings detected', recommendation: 'Prefer a single H1 for clarity.' });

  if (imagesMissingAlt > 0) issues.push({ id: 'img-alt', severity: imagesMissingAlt > 5 ? 'medium' : 'low', message: `${imagesMissingAlt} image(s) missing alt text`, recommendation: 'Provide descriptive alt attributes for images.' });

  if (ogTagCount === 0) issues.push({ id: 'og-missing', severity: 'low', message: 'Open Graph tags missing', recommendation: 'Add og:title, og:description, og:url for social sharing.' });
  if (twitterTagCount === 0) issues.push({ id: 'tw-missing', severity: 'low', message: 'Twitter Card tags missing', recommendation: 'Add twitter:card, twitter:title, twitter:description.' });

  if (!canonical) issues.push({ id: 'canonical-missing', severity: 'low', message: 'Canonical link is missing', recommendation: 'Add <link rel="canonical" href="?"> to define the canonical URL.' });
  if (!lang) issues.push({ id: 'lang-missing', severity: 'low', message: 'HTML lang attribute missing', recommendation: 'Set <html lang="en"> or appropriate language.' });
  if (!viewport) issues.push({ id: 'viewport-missing', severity: 'medium', message: 'Viewport meta missing', recommendation: 'Add <meta name="viewport" content="width=device-width, initial-scale=1"> for mobile.' });
  if (robots?.toLowerCase().includes('noindex')) issues.push({ id: 'noindex', severity: 'high', message: 'Page set to noindex', recommendation: 'Remove noindex unless intentionally excluding from search.' });

  const score = scoreFromIssues(issues);
  const generated = buildGeneratedAssets(metrics, pageUrl, keywords);

  return { url: pageUrl, score, metrics, issues, generated };
}

export async function fetchAndAnalyze(rawUrl: string, keywords?: string): Promise<AnalysisResult> {
  const pageUrl = normalizeUrl(rawUrl);
  const res = await fetch(pageUrl, {
    headers: {
      'User-Agent': 'SEO-Agent/1.0 (+https://agentic-ca8b0595.vercel.app)'
    },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch (${res.status})`);
  }
  const html = await res.text();
  return analyzeHtml(pageUrl, html, keywords);
}
