import { useEffect, useRef } from 'react';
import { getPostBySlug } from '../content/journalLoader';
import type {
  CursorPosition,
  IdeTheme,
  WorkspaceFileId,
  WorkspaceTab,
} from '../types/workspace';
import { EditorTabBar } from './EditorTabBar';
import { EditorBreadcrumbBar } from './EditorBreadcrumbBar';
import { FileTypeIcon } from './FileTypeIcon';
import { JournalIndexView } from '../views/JournalIndexView';
import { ArticleView } from '../views/ArticleView';
import { DeveloperView } from '../views/DeveloperView';
import { FindInFilesView } from '../views/FindInFilesView';
import { ReadmeView } from '../views/ReadmeView';
import { RssView } from '../views/RssView';

interface EditorPaneProps {
  paneId: 'left' | 'right';
  isSplit: boolean;
  isFocused: boolean;
  openTabs: WorkspaceTab[];
  activeTab: WorkspaceTab | null;
  activeFileId: WorkspaceFileId | null;
  theme: IdeTheme;
  pendingSearchTag: string | null;
  onClearPendingSearchTag: () => void;
  onFocusPane: () => void;
  onSelectTab: (id: WorkspaceFileId) => void;
  onCloseTab: (id: WorkspaceFileId) => void;
  onOpenFile: (id: WorkspaceFileId) => void;
  onSearchTag: (tag: string) => void;
  onCursorChange: (pos: CursorPosition) => void;
  onNotify: (msg: string) => void;
  onSplitRight?: () => void;
  onSwapPanes?: () => void;
  onCloseSplit?: () => void;
}

export function EditorPane({
  paneId,
  isSplit,
  isFocused,
  openTabs,
  activeTab,
  activeFileId,
  theme,
  pendingSearchTag,
  onClearPendingSearchTag,
  onFocusPane,
  onSelectTab,
  onCloseTab,
  onOpenFile,
  onSearchTag,
  onCursorChange,
  onNotify,
  onSplitRight,
  onSwapPanes,
  onCloseSplit,
}: EditorPaneProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [activeFileId]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el || !activeFileId) return;
    const estimatedLine = Math.max(1, Math.floor(el.scrollTop / 26) + 1);
    onCursorChange({ line: estimatedLine, column: 1 });
  };

  const renderContent = () => {
    if (!activeFileId) {
      return (
        <div className="flex h-full flex-col items-center justify-center px-6 py-12 text-center select-none">
          <div className="font-mono text-[13px] font-medium text-[#5a5d66] dark:text-[#9da0a8]">
            No files are open in this editor
          </div>
          <p className="mt-2 max-w-sm text-[13px] text-[#868a91] dark:text-[#767a82]">
            Select any file from the Project tree, breadcrumb bar, or open one below.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => onOpenFile('journal-index')}
              className="inline-flex items-center gap-2 rounded-md border border-[#d6d9e0] bg-[#f7f8fa] px-3.5 py-2 font-mono text-[12.5px] text-[#1f2328] transition-colors hover:border-[#3574f0] hover:bg-white dark:border-[#393b40] dark:bg-[#2b2d30] dark:text-[#dfe1e5] dark:hover:border-[#4e86f5]"
            >
              <FileTypeIcon kind="markdown" className="h-3.5 w-3.5" />
              <span>Journal.md</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenFile('developer-kt')}
              className="inline-flex items-center gap-2 rounded-md border border-[#d6d9e0] bg-[#f7f8fa] px-3.5 py-2 font-mono text-[12.5px] text-[#1f2328] transition-colors hover:border-[#3574f0] hover:bg-white dark:border-[#393b40] dark:bg-[#2b2d30] dark:text-[#dfe1e5] dark:hover:border-[#4e86f5]"
            >
              <FileTypeIcon kind="kotlin" className="h-3.5 w-3.5" />
              <span>Developer.kt</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenFile('find-in-files')}
              className="inline-flex items-center gap-2 rounded-md border border-[#d6d9e0] bg-[#f7f8fa] px-3.5 py-2 font-mono text-[12.5px] text-[#1f2328] transition-colors hover:border-[#3574f0] hover:bg-white dark:border-[#393b40] dark:bg-[#2b2d30] dark:text-[#dfe1e5] dark:hover:border-[#4e86f5]"
            >
              <FileTypeIcon kind="kts" className="h-3.5 w-3.5" />
              <span>FindInFiles.kts</span>
            </button>
          </div>

          <div className="mt-8 space-y-1.5 font-mono text-[11.5px] text-[#868a91] dark:text-[#767a82]">
            <div>Find in Files — ⌘⇧F</div>
            <div>Toggle Project Tree — ⌘B</div>
            <div>Toggle Split View — ⌘\</div>
          </div>
        </div>
      );
    }

    if (activeFileId === 'journal-index') {
      return <JournalIndexView onOpenFile={onOpenFile} onSearchTag={onSearchTag} />;
    }

    if (activeFileId === 'developer-kt') {
      return (
        <DeveloperView
          key={`${paneId}-developer-kt`}
          theme={theme}
          onCursorChange={onCursorChange}
          onOpenFile={onOpenFile}
          onNotify={onNotify}
        />
      );
    }

    if (activeFileId === 'find-in-files') {
      return (
        <FindInFilesView
          initialTag={pendingSearchTag}
          onClearInitialTag={onClearPendingSearchTag}
          onOpenFile={onOpenFile}
        />
      );
    }

    if (activeFileId === 'readme-md') {
      return (
        <ReadmeView
          key={`${paneId}-readme-md`}
          theme={theme}
          onCursorChange={onCursorChange}
          onOpenFile={onOpenFile}
          onNotify={onNotify}
        />
      );
    }

    if (activeFileId === 'rss-xml') {
      return (
        <RssView
          key={`${paneId}-rss-xml`}
          theme={theme}
          onCursorChange={onCursorChange}
          onNotify={onNotify}
        />
      );
    }

    if (activeFileId.startsWith('post:')) {
      const slug = activeFileId.slice(5);
      const post = getPostBySlug(slug);
      if (post) {
        return (
          <ArticleView
            key={`${paneId}-${post.slug}`}
            post={post}
            theme={theme}
            onOpenFile={onOpenFile}
            onSearchTag={onSearchTag}
            onCursorChange={onCursorChange}
            onNotify={onNotify}
          />
        );
      }
    }

    return <JournalIndexView onOpenFile={onOpenFile} onSearchTag={onSearchTag} />;
  };

  return (
    <section
      aria-label={paneId === 'right' ? 'Secondary editor pane' : 'Primary editor pane'}
      onMouseDown={onFocusPane}
      onFocusCapture={onFocusPane}
      className="flex min-h-0 min-w-0 flex-1 flex-col bg-white dark:bg-[#1e1f22]"
    >
      <EditorTabBar
        openTabs={openTabs}
        activeTab={activeTab}
        isFocused={isFocused}
        isSplit={isSplit}
        paneId={paneId}
        onSelectTab={onSelectTab}
        onCloseTab={onCloseTab}
        onSplitRight={onSplitRight}
        onSwapPanes={onSwapPanes}
        onCloseSplit={onCloseSplit}
      />

      <EditorBreadcrumbBar
        activeTab={activeTab}
        onOpenFile={onOpenFile}
        onNotify={onNotify}
      />

      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="ide-scroll min-h-0 flex-1 overflow-y-auto bg-white dark:bg-[#1e1f22]"
      >
        {renderContent()}
      </div>
    </section>
  );
}
