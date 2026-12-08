import { createHighlighter, type Highlighter } from 'shiki';
import type { IdeTheme } from '../types/workspace';

let highlighterPromise: Promise<Highlighter> | null = null;

const SUPPORTED_LANGS = [
  'kotlin',
  'xml',
  'markdown',
  'bash',
  'yaml',
  'json',
] as const;

type SupportedLang = (typeof SUPPORTED_LANGS)[number];

export function getShikiHighlighter(): Promise<Highlighter> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      themes: ['github-light', 'one-dark-pro'],
      langs: [...SUPPORTED_LANGS],
    });
  }
  return highlighterPromise;
}

function normalizeLanguage(lang?: string): SupportedLang | 'text' {
  const lower = (lang ?? '').trim().toLowerCase();
  switch (lower) {
    case 'kt':
    case 'kts':
    case 'kotlin':
    case 'gradle':
      return 'kotlin';
    case 'xml':
    case 'rss':
    case 'html':
      return 'xml';
    case 'md':
    case 'mdx':
    case 'markdown':
      return 'markdown';
    case 'sh':
    case 'shell':
    case 'bash':
    case 'zsh':
      return 'bash';
    case 'yml':
    case 'yaml':
      return 'yaml';
    case 'json':
      return 'json';
    default:
      return 'text';
  }
}

export async function highlightCodeHtml(
  code: string,
  lang: string | undefined,
  theme: IdeTheme
): Promise<string> {
  const highlighter = await getShikiHighlighter();
  const normalized = normalizeLanguage(lang);
  const shikiTheme = theme === 'dark' ? 'one-dark-pro' : 'github-light';

  return highlighter.codeToHtml(code, {
    lang: normalized,
    theme: shikiTheme,
  });
}

export interface HighlightedToken {
  content: string;
  color?: string;
  fontStyle?: number;
}

export async function highlightCodeLines(
  code: string,
  lang: string | undefined,
  theme: IdeTheme
): Promise<HighlightedToken[][]> {
  const highlighter = await getShikiHighlighter();
  const normalized = normalizeLanguage(lang);
  const shikiTheme = theme === 'dark' ? 'one-dark-pro' : 'github-light';

  const result = highlighter.codeToTokens(code, {
    lang: normalized,
    theme: shikiTheme,
  });

  return result.tokens.map((lineTokens) =>
    lineTokens.map((token) => ({
      content: token.content,
      color: token.color,
      fontStyle: token.fontStyle,
    }))
  );
}
