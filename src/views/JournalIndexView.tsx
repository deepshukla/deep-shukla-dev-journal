import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { ALL_TAGS, JOURNAL_POSTS } from '../content/journalLoader';
import type { WorkspaceFileId } from '../types/workspace';
import { FileTypeIcon } from '../components/FileTypeIcon';

interface JournalIndexViewProps {
  onOpenFile: (id: WorkspaceFileId) => void;
  onSearchTag: (tag: string) => void;
}

export function JournalIndexView({ onOpenFile, onSearchTag }: JournalIndexViewProps) {
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const filteredPosts = useMemo(() => {
    if (!selectedTag) return JOURNAL_POSTS;
    return JOURNAL_POSTS.filter((post) => post.tags.includes(selectedTag));
  }, [selectedTag]);

  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-8 sm:px-8 sm:py-10">
      {/* Editorial Intro Header */}
      <header className="pb-7 border-b border-[#ebecf0] dark:border-[#2e3035]">
        <div className="flex flex-wrap items-center gap-2 font-mono text-[12px] text-[#6e7480] dark:text-[#868a91]">
          <span>Deep Shukla</span>
          <span aria-hidden="true">·</span>
          <span>Android &amp; Kotlin Engineer</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{JOURNAL_POSTS.length} articles</span>
        </div>

        <h1 className="mt-2.5 text-[28px] font-bold tracking-tight text-[#111318] sm:text-[34px] dark:text-[#f2f4f8] [text-wrap:balance]">
          Engineering Journal
        </h1>

        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#4a4d55] dark:text-[#b4b7bf]">
          Field notes on Jetpack Compose internals, Kotlin coroutines, offline-first mobile
          architecture, and keeping Android apps fast at scale. Every post lives as a local
          Markdown file inside <code className="font-mono text-[13px] text-[#1f2328] dark:text-[#dfe1e5]">journal/</code>.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onOpenFile('developer-kt')}
            className="inline-flex items-center gap-2 rounded-md bg-[#3574f0] px-3.5 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#2b63d4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3574f0] dark:bg-[#4e86f5] dark:hover:bg-[#3d76e8] whitespace-nowrap shrink-0"
          >
            <span>Open Developer.kt</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onOpenFile('find-in-files')}
            className="inline-flex items-center gap-2 rounded-md border border-[#d6d9e0] bg-white px-3.5 py-2 text-[13px] font-medium text-[#2c3038] transition-colors hover:bg-[#f4f6f9] focus-visible:outline-2 focus-visible:outline-[#3574f0] dark:border-[#3e4047] dark:bg-[#26282e] dark:text-[#dfe1e5] dark:hover:bg-[#32343a] whitespace-nowrap shrink-0"
          >
            <Search className="h-3.5 w-3.5 text-[#6e7480] dark:text-[#9da0a8]" />
            <span>Search Articles</span>
          </button>
        </div>
      </header>

      {/* Interactive Topic Filter Bar */}
      <section aria-label="Filter articles by topic" className="py-5 border-b border-[#ebecf0] dark:border-[#2e3035]">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedTag(null)}
            className={`rounded-md px-2.5 py-1.5 font-mono text-[12px] transition-colors whitespace-nowrap shrink-0 ${
              selectedTag === null
                ? 'bg-[#1f2328] font-medium text-white dark:bg-[#dfe1e5] dark:text-[#1e1f22]'
                : 'bg-[#f0f2f5] text-[#4a4d55] hover:bg-[#e4e7ed] hover:text-[#1f2328] dark:bg-[#2b2d30] dark:text-[#b4b7bf] dark:hover:bg-[#393b40] dark:hover:text-[#f2f4f8]'
            }`}
          >
            All ({JOURNAL_POSTS.length})
          </button>

          {ALL_TAGS.map(({ tag, count }) => {
            const active = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(active ? null : tag)}
                className={`rounded-md px-2.5 py-1.5 font-mono text-[12px] tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#3574f0] font-medium text-white dark:bg-[#4e86f5]'
                    : 'bg-[#f0f2f5] text-[#4a4d55] hover:bg-[#e4e7ed] hover:text-[#1f2328] dark:bg-[#2b2d30] dark:text-[#b4b7bf] dark:hover:bg-[#393b40] dark:hover:text-[#f2f4f8]'
                }`}
              >
                #{tag} ({count})
              </button>
            );
          })}
        </div>
      </section>

      {/* Journal Entries List */}
      <section aria-label="Journal articles" className="divide-y divide-[#ebecf0] dark:divide-[#2e3035]">
        {filteredPosts.map((post) => (
          <article key={post.slug} className="group py-6 first:pt-6">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[12px] text-[#6e7480] tabular-nums dark:text-[#868a91]">
              <time dateTime={post.date}>{post.formattedDate}</time>
              <span aria-hidden="true">·</span>
              <span>{post.category}</span>
              <span aria-hidden="true">·</span>
              <span>{post.readTime}</span>
            </div>

            <h2 className="mt-2 text-[19px] font-semibold tracking-tight text-[#111318] dark:text-[#f2f4f8]">
              <button
                type="button"
                onClick={() => onOpenFile(`post:${post.slug}`)}
                className="text-left transition-colors group-hover:text-[#3574f0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3574f0] dark:group-hover:text-[#6b9bfa]"
              >
                {post.title}
              </button>
            </h2>

            <p className="mt-2 text-[14.5px] leading-relaxed text-[#4a4d55] dark:text-[#b4b7bf]">
              {post.summary}
            </p>

            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5 font-mono text-[12px] text-[#6e7480] dark:text-[#868a91]">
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

              <button
                type="button"
                onClick={() => onOpenFile(`post:${post.slug}`)}
                className="inline-flex items-center gap-1.5 font-mono text-[12px] text-[#5a5d66] transition-colors hover:text-[#3574f0] dark:text-[#9da0a8] dark:hover:text-[#6b9bfa] whitespace-nowrap shrink-0"
              >
                <FileTypeIcon kind="markdown" className="h-3.5 w-3.5" />
                <span>{post.fileName}</span>
              </button>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
