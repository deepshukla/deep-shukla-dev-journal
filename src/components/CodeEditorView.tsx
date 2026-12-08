import { useEffect, useState } from 'react';
import { highlightCodeLines, type HighlightedToken } from '../lib/shiki';
import type { CursorPosition, IdeTheme } from '../types/workspace';

interface CodeEditorViewProps {
  code: string;
  language: string;
  theme: IdeTheme;
  activeLine?: number;
  onCursorChange?: (pos: CursorPosition) => void;
}

export function CodeEditorView({
  code,
  language,
  theme,
  activeLine: externalActiveLine,
  onCursorChange,
}: CodeEditorViewProps) {
  const [tokenLines, setTokenLines] = useState<HighlightedToken[][] | null>(null);
  const [selectedLine, setSelectedLine] = useState<number>(externalActiveLine ?? 1);

  useEffect(() => {
    let cancelled = false;
    highlightCodeLines(code, language, theme)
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

  const rawLines = code.split('\n');

  const handleLineClick = (lineNumber: number, lineText: string) => {
    setSelectedLine(lineNumber);
    const firstNonSpace = lineText.search(/\S/);
    onCursorChange?.({
      line: lineNumber,
      column: firstNonSpace === -1 ? 1 : firstNonSpace + 1,
    });
  };

  return (
    <div className="min-w-max py-4 font-mono text-[13px] leading-[1.72]">
      {rawLines.map((rawLine, idx) => {
        const lineNumber = idx + 1;
        const isSelected = selectedLine === lineNumber;
        const tokens = tokenLines?.[idx];

        return (
          <div
            key={lineNumber}
            onClick={() => handleLineClick(lineNumber, rawLine)}
            className={`group flex cursor-text pr-6 transition-colors duration-100 ${
              isSelected
                ? 'bg-[#edf3ff] dark:bg-[#262d3d]'
                : 'hover:bg-[#f5f7fa] dark:hover:bg-[#23252a]'
            }`}
          >
            <div
              className={`mr-5 flex w-14 shrink-0 select-none items-center justify-end border-r pr-3.5 text-[12px] tabular-nums ${
                isSelected
                  ? 'border-[#c5d7fc] text-[#3574f0] font-medium dark:border-[#394b70] dark:text-[#7aa5ff]'
                  : 'border-[#ebecf0] text-[#9aa0a6] dark:border-[#2e3035] dark:text-[#5a5d66]'
              }`}
            >
              {lineNumber}
            </div>
            <div className="whitespace-pre">
              {tokens ? (
                tokens.length === 0 ? (
                  '\u00A0'
                ) : (
                  tokens.map((token, tokenIdx) => (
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
                )
              ) : (
                <span className="text-[#1f2328] dark:text-[#dfe1e5]">{rawLine || '\u00A0'}</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
