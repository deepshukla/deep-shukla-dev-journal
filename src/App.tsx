import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FolderTree, Rss, Search } from 'lucide-react';
import { getPostBySlug, JOURNAL_POSTS } from './content/journalLoader';
import type {
  CursorPosition,
  IdeTheme,
  WorkspaceFileId,
  WorkspaceTab,
} from './types/workspace';
import { TopWindowBar } from './components/TopWindowBar';
import { ProjectTree } from './components/ProjectTree';
import { EditorTabBar } from './components/EditorTabBar';
import { StatusBar } from './components/StatusBar';
import { FileTypeIcon } from './components/FileTypeIcon';
import { JournalIndexView } from './views/JournalIndexView';
import { ArticleView } from './views/ArticleView';
import { DeveloperView } from './views/DeveloperView';
import { FindInFilesView } from './views/FindInFilesView';
import { ReadmeView } from './views/ReadmeView';
import { RssView } from './views/RssView';

function resolveTabMeta(id: WorkspaceFileId): WorkspaceTab | null {
  switch (id) {
    case 'journal-index':
      return {
        id,
        name: 'Journal.md',
        path: 'Journal.md',
        breadcrumbs: ['deep-shukla', 'Journal.md'],
        icon: 'markdown',
        languageLabel: 'Markdown',
        indentLabel: '2 spaces',
      };
    case 'developer-kt':
      return {
        id,
        name: 'Developer.kt',
        path: 'src/main/kotlin/Developer.kt',
        breadcrumbs: ['deep-shukla', 'src', 'main', 'kotlin', 'Developer.kt'],
        icon: 'kotlin',
        languageLabel: 'Kotlin',
        indentLabel: '4 spaces',
      };
    case 'find-in-files':
      return {
        id,
        name: 'FindInFiles.kts',
        path: 'src/main/kotlin/FindInFiles.kts',
        breadcrumbs: ['deep-shukla', 'src', 'main', 'kotlin', 'FindInFiles.kts'],
        icon: 'kts',
        languageLabel: 'Kotlin Script',
        indentLabel: '4 spaces',
      };
    case 'readme-md':
      return {
        id,
        name: 'README.md',
        path: 'README.md',
        breadcrumbs: ['deep-shukla', 'README.md'],
        icon: 'markdown',
        languageLabel: 'Markdown',
        indentLabel: '2 spaces',
      };
    case 'rss-xml':
      return {
        id,
        name: 'rss.xml',
        path: 'rss.xml',
        breadcrumbs: ['deep-shukla', 'rss.xml'],
        icon: 'xml',
        languageLabel: 'XML',
        indentLabel: '2 spaces',
      };
    default: {
      if (id.startsWith('post:')) {
        const slug = id.slice(5);
        const post = getPostBySlug(slug);
        if (!post) return null;
        return {
          id,
          name: post.fileName,
          path: post.path,
          breadcrumbs: ['deep-shukla', 'journal', post.fileName],
          icon: 'markdown',
          languageLabel: 'Markdown',
          indentLabel: '2 spaces',
        };
      }
      return null;
    }
  }
}

function readInitialFileFromHash(): WorkspaceFileId {
  const hash = window.location.hash.replace(/^#/, '');
  if (hash === 'developer') return 'developer-kt';
  if (hash === 'search') return 'find-in-files';
  if (hash === 'readme') return 'readme-md';
  if (hash === 'rss') return 'rss-xml';
  if (hash.startsWith('post/')) {
    const slug = hash.slice(5);
    if (getPostBySlug(slug)) return `post:${slug}`;
  }
  return 'journal-index';
}

function fileIdToHash(id: WorkspaceFileId | null): string {
  if (!id || id === 'journal-index') return '#journal';
  if (id === 'developer-kt') return '#developer';
  if (id === 'find-in-files') return '#search';
  if (id === 'readme-md') return '#readme';
  if (id === 'rss-xml') return '#rss';
  if (id.startsWith('post:')) return `#post/${id.slice(5)}`;
  return '#journal';
}

export default function App() {
  const [theme, setTheme] = useState<IdeTheme>(() => {
    try {
      const saved = window.localStorage.getItem('ds-ide-theme');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // Ignore storage access errors
    }
    return 'light';
  });

  const initialActive = useMemo(() => readInitialFileFromHash(), []);

  const [openTabIds, setOpenTabIds] = useState<WorkspaceFileId[]>(() => {
    const base: WorkspaceFileId[] = ['journal-index', 'developer-kt', 'find-in-files'];
    return base.includes(initialActive) ? base : [...base, initialActive];
  });

  const [activeFileId, setActiveFileId] = useState<WorkspaceFileId | null>(initialActive);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [cursor, setCursor] = useState<CursorPosition>({ line: 1, column: 1 });
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [pendingSearchTag, setPendingSearchTag] = useState<string | null>(null);

  const editorScrollRef = useRef<HTMLDivElement>(null);
  const statusTimerRef = useRef<number | null>(null);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem('ds-ide-theme', theme);
    } catch {
      // Ignore storage write errors
    }
  }, [theme]);

  // Sync URL hash for shareable links
  useEffect(() => {
    const nextHash = fileIdToHash(activeFileId);
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
  }, [activeFileId]);

  const notify = useCallback((msg: string) => {
    setStatusMessage(msg);
    if (statusTimerRef.current !== null) {
      window.clearTimeout(statusTimerRef.current);
    }
    statusTimerRef.current = window.setTimeout(() => {
      setStatusMessage(null);
    }, 2600);
  }, []);

  const openFile = useCallback((id: WorkspaceFileId) => {
    setOpenTabIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setActiveFileId(id);
    setCursor({ line: 1, column: 1 });
    if (editorScrollRef.current) {
      editorScrollRef.current.scrollTop = 0;
    }
  }, []);

  const closeTab = useCallback(
    (id: WorkspaceFileId) => {
      setOpenTabIds((prev) => {
        const index = prev.indexOf(id);
        if (index === -1) return prev;
        const next = prev.filter((item) => item !== id);

        if (activeFileId === id) {
          if (next.length === 0) {
            setActiveFileId(null);
          } else {
            const fallbackIndex = Math.min(index, next.length - 1);
            setActiveFileId(next[fallbackIndex]);
          }
          setCursor({ line: 1, column: 1 });
        }

        return next;
      });
    },
    [activeFileId]
  );

  const handleSearchTag = useCallback(
    (tag: string) => {
      setPendingSearchTag(tag);
      openFile('find-in-files');
    },
    [openFile]
  );

  // Global IDE keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.shiftKey && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        openFile('find-in-files');
      } else if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openFile('find-in-files');
      } else if (mod && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setSidebarOpen((prev) => !prev);
      } else if (e.key === 'Escape' && mobileDrawerOpen) {
        setMobileDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileDrawerOpen, openFile]);

  const openTabs = useMemo(
    () =>
      openTabIds
        .map((id) => resolveTabMeta(id))
        .filter((tab): tab is WorkspaceTab => tab !== null),
    [openTabIds]
  );

  const activeTab = useMemo(
    () => (activeFileId ? resolveTabMeta(activeFileId) : null),
    [activeFileId]
  );

  // Dynamically update bottom status bar line number on editor scroll
  const handleEditorScroll = () => {
    const el = editorScrollRef.current;
    if (!el || !activeFileId) return;
    const estimatedLine = Math.max(1, Math.floor(el.scrollTop / 26) + 1);
    setCursor((prev) => (prev.line === estimatedLine ? prev : { line: estimatedLine, column: 1 }));
  };

  const renderActiveEditor = () => {
    if (!activeFileId) {
      return (
        <div className="flex h-full flex-col items-center justify-center px-6 py-12 text-center select-none">
          <div className="font-mono text-[13px] font-medium text-[#5a5d66] dark:text-[#9da0a8]">
            No files are open in the editor
          </div>
          <p className="mt-2 max-w-sm text-[13px] text-[#868a91] dark:text-[#767a82]">
            Select any file from the Project tree or jump directly to one of the workspace entry points below.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => openFile('journal-index')}
              className="inline-flex items-center gap-2 rounded-md border border-[#d6d9e0] bg-[#f7f8fa] px-3.5 py-2 font-mono text-[12.5px] text-[#1f2328] transition-colors hover:border-[#3574f0] hover:bg-white dark:border-[#393b40] dark:bg-[#2b2d30] dark:text-[#dfe1e5] dark:hover:border-[#4e86f5]"
            >
              <FileTypeIcon kind="markdown" className="h-3.5 w-3.5" />
              <span>Journal.md</span>
            </button>
            <button
              type="button"
              onClick={() => openFile('developer-kt')}
              className="inline-flex items-center gap-2 rounded-md border border-[#d6d9e0] bg-[#f7f8fa] px-3.5 py-2 font-mono text-[12.5px] text-[#1f2328] transition-colors hover:border-[#3574f0] hover:bg-white dark:border-[#393b40] dark:bg-[#2b2d30] dark:text-[#dfe1e5] dark:hover:border-[#4e86f5]"
            >
              <FileTypeIcon kind="kotlin" className="h-3.5 w-3.5" />
              <span>Developer.kt</span>
            </button>
            <button
              type="button"
              onClick={() => openFile('find-in-files')}
              className="inline-flex items-center gap-2 rounded-md border border-[#d6d9e0] bg-[#f7f8fa] px-3.5 py-2 font-mono text-[12.5px] text-[#1f2328] transition-colors hover:border-[#3574f0] hover:bg-white dark:border-[#393b40] dark:bg-[#2b2d30] dark:text-[#dfe1e5] dark:hover:border-[#4e86f5]"
            >
              <FileTypeIcon kind="kts" className="h-3.5 w-3.5" />
              <span>FindInFiles.kts</span>
            </button>
          </div>

          <div className="mt-8 space-y-1.5 font-mono text-[11.5px] text-[#868a91] dark:text-[#767a82]">
            <div>Find in Files — ⌘⇧F</div>
            <div>Toggle Project Tree — ⌘B</div>
          </div>
        </div>
      );
    }

    if (activeFileId === 'journal-index') {
      return <JournalIndexView onOpenFile={openFile} onSearchTag={handleSearchTag} />;
    }

    if (activeFileId === 'developer-kt') {
      return (
        <DeveloperView
          theme={theme}
          onCursorChange={setCursor}
          onOpenFile={openFile}
          onNotify={notify}
        />
      );
    }

    if (activeFileId === 'find-in-files') {
      return (
        <FindInFilesView
          initialTag={pendingSearchTag}
          onClearInitialTag={() => setPendingSearchTag(null)}
          onOpenFile={openFile}
        />
      );
    }

    if (activeFileId === 'readme-md') {
      return (
        <ReadmeView
          theme={theme}
          onCursorChange={setCursor}
          onOpenFile={openFile}
          onNotify={notify}
        />
      );
    }

    if (activeFileId === 'rss-xml') {
      return <RssView theme={theme} onCursorChange={setCursor} onNotify={notify} />;
    }

    if (activeFileId.startsWith('post:')) {
      const slug = activeFileId.slice(5);
      const post = getPostBySlug(slug);
      if (post) {
        return (
          <ArticleView
            key={post.slug}
            post={post}
            theme={theme}
            onOpenFile={openFile}
            onSearchTag={handleSearchTag}
            onCursorChange={setCursor}
            onNotify={notify}
          />
        );
      }
    }

    return <JournalIndexView onOpenFile={openFile} onSearchTag={handleSearchTag} />;
  };

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-[#f7f8fa] text-[#1f2328] dark:bg-[#1e1f22] dark:text-[#dfe1e5]">
      {/* Persistent Top Window Chrome */}
      <TopWindowBar
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        onOpenMobileDrawer={() => setMobileDrawerOpen(true)}
        onOpenFile={openFile}
      />

      {/* Main Workspace Area */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Desktop Left Vertical Tool Window Stripe (IntelliJ New UI) */}
        <div
          aria-label="Tool windows"
          className="hidden w-10 shrink-0 flex-col items-center gap-1.5 border-r border-[#dfe1e5] bg-[#f7f8fa] py-2 select-none md:flex dark:border-[#32343a] dark:bg-[#2b2d30]"
        >
          <button
            type="button"
            onClick={() => setSidebarOpen((prev) => !prev)}
            title="Project Files (⌘B)"
            aria-label="Toggle Project tool window"
            aria-pressed={sidebarOpen}
            className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
              sidebarOpen
                ? 'bg-[#d4e2ff] text-[#3574f0] dark:bg-[#2e436e] dark:text-[#7aa5ff]'
                : 'text-[#5a5d66] hover:bg-[#e8eaef] hover:text-[#1f2328] dark:text-[#9da0a8] dark:hover:bg-[#393b40] dark:hover:text-[#dfe1e5]'
            }`}
          >
            <FolderTree className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => openFile('find-in-files')}
            title="Find in Files (⌘⇧F)"
            aria-label="Open Find in Files"
            aria-pressed={activeFileId === 'find-in-files'}
            className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
              activeFileId === 'find-in-files'
                ? 'bg-[#d4e2ff] text-[#3574f0] dark:bg-[#2e436e] dark:text-[#7aa5ff]'
                : 'text-[#5a5d66] hover:bg-[#e8eaef] hover:text-[#1f2328] dark:text-[#9da0a8] dark:hover:bg-[#393b40] dark:hover:text-[#dfe1e5]'
            }`}
          >
            <Search className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => openFile('rss-xml')}
            title="RSS Feed (rss.xml)"
            aria-label="Open RSS Feed"
            aria-pressed={activeFileId === 'rss-xml'}
            className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
              activeFileId === 'rss-xml'
                ? 'bg-[#d4e2ff] text-[#3574f0] dark:bg-[#2e436e] dark:text-[#7aa5ff]'
                : 'text-[#5a5d66] hover:bg-[#e8eaef] hover:text-[#1f2328] dark:text-[#9da0a8] dark:hover:bg-[#393b40] dark:hover:text-[#dfe1e5]'
            }`}
          >
            <Rss className="h-4 w-4" />
          </button>
        </div>

        {/* Desktop Collapsible Project Tree Panel */}
        {sidebarOpen && (
          <div className="hidden w-[264px] shrink-0 border-r border-[#dfe1e5] md:block dark:border-[#32343a]">
            <ProjectTree activeFileId={activeFileId} onOpenFile={openFile} />
          </div>
        )}

        {/* Mobile Slide-Over Project Tree Drawer (< 768px) */}
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <div
              className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
              onClick={() => setMobileDrawerOpen(false)}
              aria-hidden="true"
            />
            <div className="relative z-10 flex h-full w-[285px] max-w-[85vw] flex-col border-r border-[#dfe1e5] bg-[#f7f8fa] shadow-xl dark:border-[#32343a] dark:bg-[#2b2d30]">
              <ProjectTree
                activeFileId={activeFileId}
                onOpenFile={openFile}
                onCloseMobile={() => setMobileDrawerOpen(false)}
                isMobileDrawer
              />
            </div>
          </div>
        )}

        {/* Right Editor Pane */}
        <div className="flex min-w-0 flex-1 flex-col bg-white dark:bg-[#1e1f22]">
          <EditorTabBar
            openTabs={openTabs}
            activeTab={activeTab}
            onSelectTab={openFile}
            onCloseTab={closeTab}
            onOpenFile={openFile}
          />

          <main
            ref={editorScrollRef}
            onScroll={handleEditorScroll}
            className="ide-scroll min-h-0 flex-1 overflow-y-auto bg-white dark:bg-[#1e1f22]"
          >
            {renderActiveEditor()}
          </main>
        </div>
      </div>

      {/* Persistent Bottom Status Bar */}
      <StatusBar
        activeTab={activeTab}
        cursor={cursor}
        statusMessage={statusMessage}
        postCount={JOURNAL_POSTS.length}
        onBranchClick={() => openFile('readme-md')}
      />
    </div>
  );
}
