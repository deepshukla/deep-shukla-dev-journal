import { useEffect, useMemo, useRef, useState } from 'react';
import Fuse from 'fuse.js';
import { ArrowRight, RotateCcw, Search, X } from 'lucide-react';
import { ALL_TAGS, JOURNAL_POSTS, type JournalPost } from '../content/journalLoader';
import type { WorkspaceFileId } from '../types/workspace';
import { FileTypeIcon } from '../components/FileTypeIcon';

interface FindInFilesViewProps {
  initialTag: string | null;
  onClearInitialTag: () => void;
  onOpenFile: (id: WorkspaceFileId) => void;
}

interface SearchOccurrence {
  post: JournalPost;
  matchedLineNumber: number;
  snippet: string;
}

function findBestMatchingSnippet(post: JournalPost, query: string): { line: number; snippet: string } {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) {
    return { line: 1, snippet: post.summary };
  }

  const lines = post.rawMarkdown.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const lineText = lines[i].trim();
    if (lineText && lineText.toLowerCase().includes(normalizedQuery)) {
      return {
        line: i + 1,
        snippet: lineText.replace(/^#+\s*/, ''),
      };
    }
  }

  return { line: 1, snippet: post.summary };
}

function HighlightedSnippet({ text, query }: { text: string; query: string }) {
  const trimmed = query.trim();
  if (!trimmed) return <>{text}</>;

  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, idx) =>
        part.toLowerCase() === trimmed.toLowerCase() ? (
          <mark
            key={idx}
            className="rounded-xs bg-[#fde68a] px-0.5 text-[#111318] dark:bg-[#5c4814] dark:text-[#fef3c7]"
          >
            {part}
          </mark>
        ) : (
          <span key={idx}>{part}</span>
        )
      )}
    </>
  );
}

export function FindInFilesView({
  initialTag,
  onClearInitialTag,
  onOpenFile,
}: FindInFilesViewProps) {
  const [query, setQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>(initialTag ? [initialTag] : []);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (initialTag) {
      setSelectedTags([initialTag]);
      onClearInitialTag();
    }
  }, [initialTag, onClearInitialTag]);

  const fuse = useMemo(
    () =>
      new Fuse(JOURNAL_POSTS, {
        keys: [
          { name: 'title', weight: 0.4 },
          { name: 'tags', weight: 0.25 },
          { name: 'category', weight: 0.15 },
          { name: 'summary', weight: 0.12 },
          { name: 'content', weight: 0.08 },
        ],
        threshold: 0.36,
        ignoreLocation: true,
        minMatchCharLength: 2,
      }),
    []
  );

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const resetFilters = () => {
    setQuery('');
    setSelectedTags([]);
    inputRef.current?.focus();
  };

  const results: SearchOccurrence[] = useMemo(() => {
    const baseList = query.trim()
      ? fuse.search(query.trim()).map((res) => res.item)
      : JOURNAL_POSTS;

    const tagFiltered =
      selectedTags.length === 0
        ? baseList
        : baseList.filter((post) => selectedTags.every((tag) => post.tags.includes(tag)));

    return tagFiltered.map((post) => {
      const match = findBestMatchingSnippet(post, query);
      return {
        post,
        matchedLineNumber: match.line,
        snippet: match.snippet,
      };
    });
  }, [fuse, query, selectedTags]);

  return (
    <div className="mx-auto w-full max-w-4xl px-5 py-7 sm:px-8 sm:py-9">
      {/* Find in Files Search Header */}
      <div className="pb-6 border-b border-[#ebecf0] dark:border-[#2e3035]">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-[22px] font-bold tracking-tight text-[#111318] dark:text-[#f2f4f8]">
            Find in Files
          </h1>
          <span className="font-mono text-[12px] text-[#6e7480] tabular-nums dark:text-[#868a91]">
            Scope: journal/*.md · {results.length} of {JOURNAL_POSTS.length} matches
          </span>
        </div>

        {/* Search Box */}
        <div className="relative mt-4">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6e7480] dark:text-[#868a91]"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles, Kotlin snippets, Compose APIs, or topics..."
            aria-label="Search journal files"
            className="h-11 w-full rounded-md border border-[#cfd4dd] bg-[#f7f8fa] pl-10 pr-10 font-mono text-[13.5px] text-[#111318] placeholder-[#868a91] transition-colors focus:border-[#3574f0] focus:bg-white focus:outline-none dark:border-[#3e4047] dark:bg-[#26282e] dark:text-[#f2f4f8] dark:placeholder-[#767a82] dark:focus:border-[#4e86f5] dark:focus:bg-[#1e1f22]"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search query"
              className="absolute right-2.5 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded text-[#6e7480] hover:bg-[#e5e8ee] hover:text-[#1f2328] dark:text-[#9da0a8] dark:hover:bg-[#393b40] dark:hover:text-[#f2f4f8]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Topic Tag Filters */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-mono text-[11.5px] text-[#6e7480] dark:text-[#868a91]">
            Topics:
          </span>
          {ALL_TAGS.map(({ tag, count }) => {
            const isSelected = selectedTags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className={`rounded-md px-2.5 py-1 font-mono text-[12px] tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'bg-[#3574f0] font-medium text-white dark:bg-[#4e86f5]'
                    : 'bg-[#f0f2f5] text-[#4a4d55] hover:bg-[#e4e7ed] hover:text-[#1f2328] dark:bg-[#2b2d30] dark:text-[#b4b7bf] dark:hover:bg-[#393b40] dark:hover:text-[#f2f4f8]'
                }`}
              >
                #{tag} ({count})
              </button>
            );
          })}

          {(query || selectedTags.length > 0) && (
            <button
              type="button"
              onClick={resetFilters}
              className="ml-auto inline-flex items-center gap-1 rounded-md px-2 py-1 font-mono text-[11.5px] text-[#5a5d66] transition-colors hover:bg-[#f0f2f5] hover:text-[#1f2328] dark:text-[#9da0a8] dark:hover:bg-[#2b2d30] dark:hover:text-[#f2f4f8] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Results List */}
      {results.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-[15px] font-medium text-[#1f2328] dark:text-[#dfe1e5]">
            No matching files found in <code className="font-mono text-[13.5px]">journal/</code>
          </p>
          <p className="mt-1.5 text-[13.5px] text-[#5a5d66] dark:text-[#9da0a8]">
            Try broadening your keywords or removing one of the active topic filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex items-center gap-2 rounded-md bg-[#3574f0] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#2b63d4] dark:bg-[#4e86f5]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Search</span>
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#ebecf0] dark:divide-[#2e3035]">
          {results.map(({ post, matchedLineNumber, snippet }) => (
            <button
              key={post.slug}
              type="button"
              onClick={() => onOpenFile(`post:${post.slug}`)}
              className="group block w-full py-4 text-left transition-colors hover:bg-[#f7f9fc] -mx-3 px-3 rounded-md dark:hover:bg-[#25272d]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-mono text-[12px] text-[#5a5d66] dark:text-[#9da0a8]">
                  <FileTypeIcon kind="markdown" className="h-3.5 w-3.5 shrink-0" />
                  <span className="font-medium text-[#1f2328] dark:text-[#dfe1e5]">
                    {post.path}
                  </span>
                  <span className="tabular-nums text-[#868a91]">:{matchedLineNumber}</span>
                </div>

                <div className="flex items-center gap-2 font-mono text-[11.5px] text-[#6e7480] tabular-nums dark:text-[#868a91]">
                  <span>{post.formattedDate}</span>
                  <span aria-hidden="true">·</span>
                  <span>{post.readTime}</span>
                </div>
              </div>

              <div className="mt-1.5 flex items-center justify-between gap-3">
                <h2 className="text-[16px] font-semibold text-[#111318] transition-colors group-hover:text-[#3574f0] dark:text-[#f2f4f8] dark:group-hover:text-[#6b9bfa]">
                  <HighlightedSnippet text={post.title} query={query} />
                </h2>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#9aa0a6] opacity-0 transition-opacity group-hover:opacity-100 group-hover:text-[#3574f0] dark:group-hover:text-[#6b9bfa]" />
              </div>

              <p className="mt-1.5 line-clamp-2 font-mono text-[12.5px] leading-relaxed text-[#5a5d66] dark:text-[#9da0a8]">
                <HighlightedSnippet text={snippet} query={query} />
              </p>

              <div className="mt-2.5 flex flex-wrap items-center gap-2.5 font-mono text-[11.5px] text-[#6e7480] dark:text-[#868a91]">
                {post.tags.map((tag) => (
                  <span key={tag}>#{tag}</span>
                ))}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
