import { useState } from 'react';
import { Code2, Eye } from 'lucide-react';
import type { CursorPosition, IdeTheme, WorkspaceFileId } from '../types/workspace';
import { CodeEditorView } from '../components/CodeEditorView';
import { MarkdownRenderer } from '../components/MarkdownRenderer';

export const README_MD_SOURCE = `# deep-shukla

Welcome to **Deep Shukla's** personal developer journal — a static blog designed like an IntelliJ IDEA / Android Studio workspace.

Every article lives as a standalone Markdown file inside \`journal/\` with YAML frontmatter, Shiki syntax highlighting in both light and dark modes, and instant client-side search powered by Fuse.js.

## Workspace Layout

| File | Description |
| --- | --- |
| \`Journal.md\` | Chronological index of all engineering articles with topic filters |
| \`src/main/kotlin/Developer.kt\` | About Deep Shukla, technical focus areas, and career history |
| \`src/main/kotlin/FindInFiles.kts\` | Instant fuzzy search across all journal entries and tags |
| \`journal/*.md\` | Long-form technical posts on Android, Kotlin, and Jetpack Compose |
| \`rss.xml\` | Auto-generated RSS 2.0 feed ready for feed readers |

## Keyboard Shortcuts

- **Find in Files**: Press \`Cmd + Shift + F\` (or \`Cmd + K\`) to search across all articles and tags.
- **Toggle Project Tree**: Press \`Cmd + B\` to collapse or expand the left directory sidebar.
- **Split Editor Right**: Press \`Cmd + \\\\\` to open or close side-by-side Split View.
- **Close Tab**: Click the tab \`×\` icon or middle-click any open editor tab.

## Adding a New Journal Entry

Drop a new \`.md\` file into \`src/content/journal/\` with YAML frontmatter:

\`\`\`yaml
---
title: Your Article Title
date: 2026-12-01
category: Jetpack Compose
tags: [compose, android, kotlin]
readTime: 6 min read
summary: One-sentence overview shown in Journal.md and FindInFiles.kts.
---
\`\`\`

On build, the static site automatically indexes the file in the Project tree, updates \`Journal.md\`, adds it to \`FindInFiles.kts\`, and includes it in \`rss.xml\`.
`;

interface ReadmeViewProps {
  theme: IdeTheme;
  onCursorChange: (pos: CursorPosition) => void;
  onOpenFile: (id: WorkspaceFileId) => void;
  onNotify: (msg: string) => void;
}

export function ReadmeView({
  theme,
  onCursorChange,
  onOpenFile,
  onNotify,
}: ReadmeViewProps) {
  const [mode, setMode] = useState<'preview' | 'raw'>('preview');

  return (
    <div className="flex min-h-full flex-col">
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[#ebecf0] bg-white/95 px-5 py-2 backdrop-blur-sm sm:px-8 dark:border-[#2a2c31] dark:bg-[#1e1f22]/95">
        <span className="font-mono text-[12px] text-[#6e7480] dark:text-[#868a91]">
          Workspace Overview
        </span>

        <div className="inline-flex items-center rounded-md bg-[#f0f2f5] p-0.5 dark:bg-[#2b2d30]">
          <button
            type="button"
            onClick={() => setMode('preview')}
            className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 ${
              mode === 'preview'
                ? 'bg-white text-[#111318] shadow-xs dark:bg-[#393b40] dark:text-[#f2f4f8]'
                : 'text-[#5a5d66] hover:text-[#1f2328] dark:text-[#9da0a8] dark:hover:text-[#dfe1e5]'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Preview</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('raw')}
            className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 ${
              mode === 'raw'
                ? 'bg-white text-[#111318] shadow-xs dark:bg-[#393b40] dark:text-[#f2f4f8]'
                : 'text-[#5a5d66] hover:text-[#1f2328] dark:text-[#9da0a8] dark:hover:text-[#dfe1e5]'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>Raw .md</span>
          </button>
        </div>
      </div>

      {mode === 'raw' ? (
        <div className="ide-scroll flex-1 overflow-x-auto bg-white dark:bg-[#1e1f22]">
          <CodeEditorView
            code={README_MD_SOURCE}
            language="markdown"
            theme={theme}
            onCursorChange={onCursorChange}
          />
        </div>
      ) : (
        <div className="mx-auto w-full max-w-3xl px-5 py-8 sm:px-8 sm:py-10">
          <MarkdownRenderer
            markdown={README_MD_SOURCE}
            theme={theme}
            onCopyNotify={onNotify}
          />

          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#ebecf0] pt-6 dark:border-[#2e3035]">
            <button
              type="button"
              onClick={() => onOpenFile('journal-index')}
              className="rounded-md bg-[#3574f0] px-3.5 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#2b63d4] dark:bg-[#4e86f5] whitespace-nowrap shrink-0"
            >
              Open Journal.md
            </button>
            <button
              type="button"
              onClick={() => onOpenFile('developer-kt')}
              className="rounded-md border border-[#d6d9e0] px-3.5 py-2 text-[13px] font-medium text-[#2c3038] transition-colors hover:bg-[#f4f6f9] dark:border-[#3e4047] dark:text-[#dfe1e5] dark:hover:bg-[#2b2d30] whitespace-nowrap shrink-0"
            >
              Open Developer.kt
            </button>
            <button
              type="button"
              onClick={() => onOpenFile('rss-xml')}
              className="rounded-md border border-[#d6d9e0] px-3.5 py-2 text-[13px] font-medium text-[#2c3038] transition-colors hover:bg-[#f4f6f9] dark:border-[#3e4047] dark:text-[#dfe1e5] dark:hover:bg-[#2b2d30] whitespace-nowrap shrink-0"
            >
              Inspect rss.xml
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
