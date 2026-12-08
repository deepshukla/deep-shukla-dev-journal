import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { highlightCodeLines, type HighlightedToken } from '../lib/shiki';
import type { IdeTheme } from '../types/workspace';

interface CodeBlockProps {
  code: string;
  language?: string;
  theme: IdeTheme;
  onCopyNotify?: (msg: string) => void;
}

function formatLanguageLabel(lang?: string): string {
  const lower = (lang ?? 'text').toLowerCase();
  switch (lower) {
    case 'kt':
    case 'kotlin':
      return 'Kotlin';
    case 'kts':
    case 'gradle':
      return 'Kotlin Script';
    case 'xml':
      return 'XML';
    case 'md':
    case 'markdown':
      return 'Markdown';
    case 'bash':
    case 'sh':
      return 'Shell';
    case 'yaml':
    case 'yml':
      return 'YAML';
    case 'json':
      return 'JSON';
    default:
      return lower === 'text' ? 'Plain Text' : lower.toUpperCase();
  }
}

export function CodeBlock({ code, language, theme, onCopyNotify }: CodeBlockProps) {
  const [tokenLines, setTokenLines] = useState<HighlightedToken[][] | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    highlightCodeLines(code.trimEnd(), language, theme)
      .then((lines) => {
        if (!cancelled) setTokenLines(lines);
      })
      .catch(() => {
        if (!cancelled) setTokenLines(null);
      });
    return () => {
      cancelled = true;
    };
  }, [code, language, theme]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code.trimEnd());
      setCopied(true);
      onCopyNotify?.('Copied code snippet to clipboard');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onCopyNotify?.('Clipboard unavailable');
    }
  };

  const fallbackLines = code.trimEnd().split('\n');

  return (
    <div className="my-5 overflow-hidden rounded-md border border-[#dfe1e5] bg-[#f7f8fa] dark:border-[#393b40] dark:bg-[#23252a]">
      <div className="flex items-center justify-between border-b border-[#ebecf0] bg-[#f0f2f5] px-3.5 py-2 dark:border-[#32343a] dark:bg-[#2b2d30]">
        <span className="font-mono text-[12px] font-medium text-[#5a5d66] dark:text-[#9da0a8]">
          {formatLanguageLabel(language)}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded px-2 py-1 font-mono text-[11px] font-medium text-[#4a4d55] transition-colors hover:bg-[#e3e6ec] hover:text-[#1f2328] focus-visible:outline-2 focus-visible:outline-[#3574f0] dark:text-[#b4b7bf] dark:hover:bg-[#393b40] dark:hover:text-[#dfe1e5] whitespace-nowrap shrink-0"
          aria-label="Copy code snippet"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#16a34a] dark:text-[#4ade80]" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      <div className="ide-scroll overflow-x-auto py-3.5">
        <div className="min-w-max font-mono text-[13px] leading-[1.68]">
          {tokenLines
            ? tokenLines.map((line, lineIdx) => (
                <div key={lineIdx} className="flex px-3.5 hover:bg-black/[0.025] dark:hover:bg-white/[0.03]">
                  <span
                    className="mr-4 inline-block w-6 shrink-0 select-none text-right text-[12px] text-[#9aa0a6] tabular-nums dark:text-[#5a5d66]"
                    aria-hidden="true"
                  >
                    {lineIdx + 1}
                  </span>
                  <span className="whitespace-pre">
                    {line.length === 0 ? (
                      '\u00A0'
                    ) : (
                      line.map((token, tokenIdx) => (
                        <span
                          key={tokenIdx}
                          style={{
                            color: token.color,
                            fontStyle: token.fontStyle === 1 ? 'italic' : undefined,
                            fontWeight: token.fontStyle === 2 ? 600 : undefined,
                          }}
                        >
                          {token.content}
                        </span>
                      ))
                    )}
                  </span>
                </div>
              ))
            : fallbackLines.map((line, lineIdx) => (
                <div key={lineIdx} className="flex px-3.5">
                  <span
                    className="mr-4 inline-block w-6 shrink-0 select-none text-right text-[12px] text-[#9aa0a6] tabular-nums dark:text-[#5a5d66]"
                    aria-hidden="true"
                  >
                    {lineIdx + 1}
                  </span>
                  <span className="whitespace-pre text-[#1f2328] dark:text-[#dfe1e5]">
                    {line || '\u00A0'}
                  </span>
                </div>
              ))}
        </div>
      </div>
    </div>
  );
}
