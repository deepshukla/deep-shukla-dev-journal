export interface JournalHeading {
  id: string;
  text: string;
  level: number;
}

export interface JournalPost {
  slug: string;
  fileName: string;
  path: string;
  title: string;
  date: string;
  formattedDate: string;
  category: string;
  tags: string[];
  readTime: string;
  summary: string;
  content: string;
  rawMarkdown: string;
  lineCount: number;
  headings: JournalHeading[];
}

const rawJournalFiles = import.meta.glob('./journal/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[`*_~()[\]{}]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

function parseFrontmatter(raw: string): {
  meta: Record<string, string | string[]>;
  content: string;
} {
  const normalized = raw.replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) {
    return { meta: {}, content: normalized.trim() };
  }

  const [, yamlBlock, body] = match;
  const meta: Record<string, string | string[]> = {};

  for (const line of yamlBlock.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const sepIdx = trimmed.indexOf(':');
    if (sepIdx === -1) continue;

    const key = trimmed.slice(0, sepIdx).trim();
    const rawValue = trimmed.slice(sepIdx + 1).trim();

    if (rawValue.startsWith('[') && rawValue.endsWith(']')) {
      meta[key] = rawValue
        .slice(1, -1)
        .split(',')
        .map((item) => item.trim().replace(/^['"]|['"]$/g, ''))
        .filter(Boolean);
    } else {
      meta[key] = rawValue.replace(/^['"]|['"]$/g, '');
    }
  }

  return { meta, content: body.trim() };
}

function extractHeadings(markdown: string): JournalHeading[] {
  const headings: JournalHeading[] = [];
  let inFence = false;

  for (const line of markdown.split('\n')) {
    if (line.trim().startsWith('```')) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    const match = line.match(/^(#{2,3})\s+(.+)$/);
    if (match) {
      const level = match[1].length;
      const text = match[2].replace(/`/g, '').trim();
      headings.push({
        id: slugifyHeading(text),
        text,
        level,
      });
    }
  }

  return headings;
}

function formatIsoDate(dateStr: string): string {
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export const JOURNAL_POSTS: JournalPost[] = Object.entries(rawJournalFiles)
  .map(([filePath, rawMarkdown]) => {
    const fileName = filePath.split('/').pop() ?? 'untitled.md';
    const slug = fileName.replace(/\.md$/, '');
    const { meta, content } = parseFrontmatter(rawMarkdown);
    const date = typeof meta.date === 'string' ? meta.date : '2026-01-01';

    return {
      slug,
      fileName,
      path: `journal/${fileName}`,
      title: typeof meta.title === 'string' ? meta.title : slug,
      date,
      formattedDate: formatIsoDate(date),
      category: typeof meta.category === 'string' ? meta.category : 'Engineering',
      tags: Array.isArray(meta.tags) ? meta.tags : [],
      readTime: typeof meta.readTime === 'string' ? meta.readTime : '5 min read',
      summary: typeof meta.summary === 'string' ? meta.summary : '',
      content,
      rawMarkdown: rawMarkdown.replace(/\r\n/g, '\n'),
      lineCount: rawMarkdown.replace(/\r\n/g, '\n').split('\n').length,
      headings: extractHeadings(content),
    };
  })
  .sort((a, b) => b.date.localeCompare(a.date));

export const ALL_TAGS: Array<{ tag: string; count: number }> = (() => {
  const counts = new Map<string, number>();
  for (const post of JOURNAL_POSTS) {
    for (const tag of post.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
})();

export function getPostBySlug(slug: string): JournalPost | undefined {
  return JOURNAL_POSTS.find((p) => p.slug === slug);
}

export function generateRssXml(): string {
  const siteUrl = 'https://blog.deepshukla.dev';
  const lastBuildDate = new Date(`${JOURNAL_POSTS[0]?.date ?? '2026-11-18'}T09:00:00Z`).toUTCString();

  const escapeXml = (str: string) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');

  const items = JOURNAL_POSTS.map((post) => {
    const pubDate = new Date(`${post.date}T09:00:00Z`).toUTCString();
    const categories = post.tags
      .map((tag) => `      <category>${escapeXml(tag)}</category>`)
      .join('\n');

    return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${siteUrl}/journal/${post.slug}</link>
      <guid isPermaLink="true">${siteUrl}/journal/${post.slug}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${escapeXml(post.summary)}</description>
${categories}
    </item>`;
  }).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Deep Shukla — Developer Journal</title>
    <link>${siteUrl}</link>
    <description>Notes on Android, Kotlin, Jetpack Compose, performance, and mobile architecture by Deep Shukla.</description>
    <language>en-us</language>
    <managingEditor>shukla.deep86@gmail.com (Deep Shukla)</managingEditor>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${siteUrl}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;
}
