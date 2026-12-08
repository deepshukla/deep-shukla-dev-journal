import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Code2, Eye, Link2 } from 'lucide-react';
import { JOURNAL_POSTS, type JournalPost } from '../content/journalLoader';
import type { CursorPosition, IdeTheme, WorkspaceFileId } from '../types/workspace';
import { CodeEditorView } from '../components/CodeEditorView';
import { MarkdownRenderer } from '../components/MarkdownRenderer';

interface ArticleViewProps {
  post: JournalPost;
  theme: IdeTheme;
  onOpenFile: (id: WorkspaceFileId) => void;
  onSearchTag: (tag: string) => void;
  onCursorChange: (pos: CursorPosition) => void;
  onNotify: (msg: string) => void;
}

export function ArticleView({
  post,
  theme,
  onOpenFile,
  onSearchTag,
  onCursorChange,
  onNotify,
}: ArticleViewProps) {
  const [mode, setMode] = useState<'preview' | 'raw'>('preview');
  const [linkCopied, setLinkCopied] = useState(false);

  const postIndex = JOURNAL_POSTS.findIndex((p) => p.slug === post.slug);
  const newerPost = postIndex > 0 ? JOURNAL_POSTS[postIndex - 1] : null;
  const olderPost =
    postIndex >= 0 && postIndex < JOURNAL_POSTS.length - 1
      ? JOURNAL_POSTS[postIndex + 1]
      : null;

  const handleCopyLink = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#post/${post.slug}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setLinkCopied(true);
      onNotify(`Copied link to ${post.fileName}`);
      window.setTimeout(() => setLinkCopied(false), 1800);
    } catch {
      onNotify('Clipboard unavailable');
    }
  };

  const handleJumpToHeading = (id: string) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="flex min-h-full flex-col">
      {/* Editor Sub-Toolbar (Preview / Raw Markdown + Copy Link) */}
      <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[#ebecf0] bg-white/95 px-5 py-2 backdrop-blur-sm sm:px-8 dark:border-[#2a2c31] dark:bg-[#1e1f22]/95">
        <button
          type="button"
          onClick={() => onOpenFile('journal-index')}
          className="inline-flex items-center gap-1.5 font-mono text-[12px] text-[#5a5d66] transition-colors hover:text-[#1f2328] dark:text-[#9da0a8] dark:hover:text-[#f2f4f8] whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Journal.md</span>
        </button>

        <div className="flex items-center gap-2 shrink-0">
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

          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex h-7 items-center gap-1.5 rounded-md border border-[#dfe1e5] px-2.5 text-[12px] font-medium text-[#4a4d55] transition-colors hover:bg-[#f4f6f9] hover:text-[#1f2328] dark:border-[#393b40] dark:text-[#b4b7bf] dark:hover:bg-[#2b2d30] dark:hover:text-[#f2f4f8] whitespace-nowrap shrink-0"
            title="Copy article link"
          >
            {linkCopied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#16a34a] dark:text-[#4ade80]" />
                <span className="hidden sm:inline">Copied</span>
              </>
            ) : (
              <>
                <Link2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Copy Link</span>
              </>
            )}
          </button>
        </div>
      </div>

      {mode === 'raw' ? (
        <div className="ide-scroll flex-1 overflow-x-auto bg-white dark:bg-[#1e1f22]">
          <CodeEditorView
            code={post.rawMarkdown}
            language="markdown"
            theme={theme}
            onCursorChange={onCursorChange}
          />
        </div>
      ) : (
        <div className="mx-auto flex w-full max-w-5xl items-start gap-10 px-5 py-8 sm:px-8 sm:py-10">
          {/* Primary Article Column */}
          <article className="min-w-0 flex-1 max-w-[72ch]">
            <header className="pb-7 mb-7 border-b border-[#ebecf0] dark:border-[#2e3035]">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[12px] text-[#6e7480] tabular-nums dark:text-[#868a91]">
                <time dateTime={post.date}>{post.formattedDate}</time>
                <span aria-hidden="true">·</span>
                <span>{post.category}</span>
                <span aria-hidden="true">·</span>
                <span>{post.readTime}</span>
              </div>

              <h1 className="mt-3 text-[26px] font-bold tracking-tight leading-[1.22] text-[#111318] sm:text-[32px] dark:text-[#f2f4f8] [text-wrap:balance]">
                {post.title}
              </h1>

              <p className="mt-3.5 text-[15.5px] leading-relaxed text-[#4a4d55] dark:text-[#b4b7bf]">
                {post.summary}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3 font-mono text-[12px] text-[#5a5d66] dark:text-[#9da0a8]">
                {post.tags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => onSearchTag(tag)}
                    className="transition-colors hover:text-[#3574f0] hover:underline underline-offset-2 dark:hover:text-[#6b9bfa]"
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            </header>

            <MarkdownRenderer
              markdown={post.content}
              theme={theme}
              onCopyNotify={onNotify}
            />

            {/* Footer Prev/Next Navigation */}
            <nav
              aria-label="Adjacent journal articles"
              className="mt-12 grid grid-cols-1 gap-4 border-t border-[#ebecf0] pt-7 sm:grid-cols-2 dark:border-[#2e3035]"
            >
              {newerPost ? (
                <button
                  type="button"
                  onClick={() => onOpenFile(`post:${newerPost.slug}`)}
                  className="group flex flex-col items-start rounded-md border border-[#e3e5ea] p-4 text-left transition-colors hover:border-[#3574f0] hover:bg-[#f7f9fc] dark:border-[#32343a] dark:hover:border-[#4e86f5] dark:hover:bg-[#25272d]"
                >
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#6e7480] dark:text-[#868a91]">
                    <ArrowLeft className="h-3 w-3" />
                    Newer Entry
                  </span>
                  <span className="mt-1.5 text-[13.5px] font-semibold text-[#1f2328] transition-colors group-hover:text-[#3574f0] dark:text-[#dfe1e5] dark:group-hover:text-[#6b9bfa]">
                    {newerPost.title}
                  </span>
                </button>
              ) : (
                <div />
              )}

              {olderPost && (
                <button
                  type="button"
                  onClick={() => onOpenFile(`post:${olderPost.slug}`)}
                  className="group flex flex-col items-end rounded-md border border-[#e3e5ea] p-4 text-right transition-colors hover:border-[#3574f0] hover:bg-[#f7f9fc] dark:border-[#32343a] dark:hover:border-[#4e86f5] dark:hover:bg-[#25272d]"
                >
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#6e7480] dark:text-[#868a91]">
                    Older Entry
                    <ArrowRight className="h-3 w-3" />
                  </span>
                  <span className="mt-1.5 text-[13.5px] font-semibold text-[#1f2328] transition-colors group-hover:text-[#3574f0] dark:text-[#dfe1e5] dark:group-hover:text-[#6b9bfa]">
                    {olderPost.title}
                  </span>
                </button>
              )}
            </nav>
          </article>

          {/* Structure / Outline Rail (Desktop xl+) */}
          {post.headings.length > 0 && (
            <aside
              aria-label="Article structure"
              className="sticky top-16 hidden w-56 shrink-0 border-l border-[#ebecf0] pl-5 xl:block dark:border-[#2e3035]"
            >
              <div className="text-[12px] font-semibold text-[#343942] dark:text-[#ced0d6]">
                Structure
              </div>
              <ul className="mt-3 space-y-2">
                {post.headings.map((h) => (
                  <li key={h.id} className={h.level === 3 ? 'pl-3' : ''}>
                    <button
                      type="button"
                      onClick={() => handleJumpToHeading(h.id)}
                      className="text-left text-[12.5px] leading-snug text-[#5a5d66] transition-colors hover:text-[#3574f0] dark:text-[#9da0a8] dark:hover:text-[#6b9bfa]"
                    >
                      {h.text}
                    </button>
                  </li>
                ))}
              </ul>
            </aside>
          )}
        </div>
      )}
    </div>
  );
}
