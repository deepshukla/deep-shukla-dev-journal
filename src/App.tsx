import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Columns2, FolderTree, Rss, Search } from 'lucide-react';
import { getPostBySlug, JOURNAL_POSTS } from './content/journalLoader';
import type {
  CursorPosition,
  IdeTheme,
  WorkspaceFileId,
  WorkspaceTab,
} from './types/workspace';
import { TopWindowBar } from './components/TopWindowBar';
import { ProjectTree } from './components/ProjectTree';
import { EditorPane } from './components/EditorPane';
import { StatusBar } from './components/StatusBar';

type PaneId = 'left' | 'right';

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

function pickCompanionFile(current: WorkspaceFileId | null): WorkspaceFileId {
  if (!current || current === 'journal-index') return 'developer-kt';
  if (current === 'developer-kt') {
    const firstPost = JOURNAL_POSTS[0];
    return firstPost ? `post:${firstPost.slug}` : 'journal-index';
  }
  if (current.startsWith('post:')) {
    const currentSlug = current.slice(5);
    const otherPost = JOURNAL_POSTS.find((p) => p.slug !== currentSlug);
    return otherPost ? `post:${otherPost.slug}` : 'developer-kt';
  }
  return 'developer-kt';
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

  // Left (primary) editor group state
  const [leftTabIds, setLeftTabIds] = useState<WorkspaceFileId[]>(() => {
    const base: WorkspaceFileId[] = ['journal-index', 'developer-kt', 'find-in-files'];
    return base.includes(initialActive) ? base : [...base, initialActive];
  });
  const [leftActiveId, setLeftActiveId] = useState<WorkspaceFileId | null>(initialActive);

  // Right (secondary split) editor group state
  const [splitOpen, setSplitOpen] = useState(false);
  const [rightTabIds, setRightTabIds] = useState<WorkspaceFileId[]>([]);
  const [rightActiveId, setRightActiveId] = useState<WorkspaceFileId | null>(null);
  const [focusedPane, setFocusedPane] = useState<PaneId>('left');
  const [splitRatio, setSplitRatio] = useState<number>(50);
  const [isDraggingSplit, setIsDraggingSplit] = useState(false);

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [leftCursor, setLeftCursor] = useState<CursorPosition>({ line: 1, column: 1 });
  const [rightCursor, setRightCursor] = useState<CursorPosition>({ line: 1, column: 1 });
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [pendingSearchTag, setPendingSearchTag] = useState<string | null>(null);

  const splitContainerRef = useRef<HTMLDivElement>(null);
  const statusTimerRef = useRef<number | null>(null);

  const focusedFileId =
    splitOpen && focusedPane === 'right' ? rightActiveId : leftActiveId;
  const focusedCursor =
    splitOpen && focusedPane === 'right' ? rightCursor : leftCursor;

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

  // Sync URL hash with focused pane file
  useEffect(() => {
    const nextHash = fileIdToHash(focusedFileId);
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
  }, [focusedFileId]);

  const notify = useCallback((msg: string) => {
    setStatusMessage(msg);
    if (statusTimerRef.current !== null) {
      window.clearTimeout(statusTimerRef.current);
    }
    statusTimerRef.current = window.setTimeout(() => {
      setStatusMessage(null);
    }, 2600);
  }, []);

  const openFileInPane = useCallback((pane: PaneId, id: WorkspaceFileId) => {
    if (pane === 'right') {
      setSplitOpen(true);
      setRightTabIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
      setRightActiveId(id);
      setRightCursor({ line: 1, column: 1 });
      setFocusedPane('right');
    } else {
      setLeftTabIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
      setLeftActiveId(id);
      setLeftCursor({ line: 1, column: 1 });
      setFocusedPane('left');
    }
  }, []);

  const openFileInFocusedPane = useCallback(
    (id: WorkspaceFileId) => {
      const targetPane: PaneId = splitOpen ? focusedPane : 'left';
      openFileInPane(targetPane, id);
    },
    [focusedPane, openFileInPane, splitOpen]
  );

  const openInSplitRight = useCallback(
    (id: WorkspaceFileId) => {
      openFileInPane('right', id);
      const tab = resolveTabMeta(id);
      if (tab) notify(`Opened ${tab.name} in Split Right`);
    },
    [notify, openFileInPane]
  );

  const closeSplit = useCallback(() => {
    setLeftTabIds((prevLeft) => {
      const merged = [...prevLeft];
      for (const tabId of rightTabIds) {
        if (!merged.includes(tabId)) {
          merged.push(tabId);
        }
      }
      return merged;
    });
    if (!leftActiveId && rightActiveId) {
      setLeftActiveId(rightActiveId);
    }
    setSplitOpen(false);
    setRightTabIds([]);
    setRightActiveId(null);
    setFocusedPane('left');
    notify('Closed Split View');
  }, [leftActiveId, notify, rightActiveId, rightTabIds]);

  const toggleSplit = useCallback(() => {
    if (splitOpen) {
      closeSplit();
      return;
    }
    const targetFile = pickCompanionFile(leftActiveId);
    setSplitOpen(true);
    setRightTabIds([targetFile]);
    setRightActiveId(targetFile);
    setRightCursor({ line: 1, column: 1 });
    setFocusedPane('right');
    const tab = resolveTabMeta(targetFile);
    notify(tab ? `Split Right · ${tab.name}` : 'Split View enabled');
  }, [closeSplit, leftActiveId, notify, splitOpen]);

  const splitLeftActiveRight = useCallback(() => {
    const targetFile = leftActiveId ?? pickCompanionFile(null);
    openFileInPane('right', targetFile);
    const tab = resolveTabMeta(targetFile);
    notify(tab ? `Opened ${tab.name} in Split Right` : 'Split View enabled');
  }, [leftActiveId, notify, openFileInPane]);

  const swapPanes = useCallback(() => {
    if (!splitOpen) return;
    setLeftTabIds(rightTabIds);
    setLeftActiveId(rightActiveId);
    setRightTabIds(leftTabIds);
    setRightActiveId(leftActiveId);
    setLeftCursor(rightCursor);
    setRightCursor(leftCursor);
    setFocusedPane((prev) => (prev === 'left' ? 'right' : 'left'));
    notify('Swapped Left & Right editors');
  }, [
    leftActiveId,
    leftCursor,
    leftTabIds,
    notify,
    rightActiveId,
    rightCursor,
    rightTabIds,
    splitOpen,
  ]);

  const closeTabInPane = useCallback(
    (pane: PaneId, id: WorkspaceFileId) => {
      if (pane === 'right') {
        const index = rightTabIds.indexOf(id);
        if (index === -1) return;
        const next = rightTabIds.filter((item) => item !== id);

        if (next.length === 0) {
          setRightTabIds([]);
          setRightActiveId(null);
          setSplitOpen(false);
          setFocusedPane('left');
        } else {
          setRightTabIds(next);
          if (rightActiveId === id) {
            const fallbackIndex = Math.min(index, next.length - 1);
            setRightActiveId(next[fallbackIndex]);
            setRightCursor({ line: 1, column: 1 });
          }
        }
        return;
      }

      const index = leftTabIds.indexOf(id);
      if (index === -1) return;
      const next = leftTabIds.filter((item) => item !== id);

      if (next.length === 0 && splitOpen && rightTabIds.length > 0) {
        // Promote right pane to left when left pane becomes empty
        setLeftTabIds(rightTabIds);
        setLeftActiveId(rightActiveId);
        setLeftCursor(rightCursor);
        setRightTabIds([]);
        setRightActiveId(null);
        setSplitOpen(false);
        setFocusedPane('left');
        return;
      }

      setLeftTabIds(next);
      if (leftActiveId === id) {
        if (next.length === 0) {
          setLeftActiveId(null);
        } else {
          const fallbackIndex = Math.min(index, next.length - 1);
          setLeftActiveId(next[fallbackIndex]);
        }
        setLeftCursor({ line: 1, column: 1 });
      }
    },
    [leftActiveId, leftTabIds, rightActiveId, rightCursor, rightTabIds, splitOpen]
  );

  const handleSearchTag = useCallback(
    (tag: string) => {
      setPendingSearchTag(tag);
      openFileInFocusedPane('find-in-files');
    },
    [openFileInFocusedPane]
  );

  // Drag-to-resize split pane ratio on desktop
  useEffect(() => {
    if (!isDraggingSplit) return;

    const handleMouseMove = (e: MouseEvent) => {
      const container = splitContainerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0) return;
      const rawPercent = ((e.clientX - rect.left) / rect.width) * 100;
      const clamped = Math.min(72, Math.max(28, rawPercent));
      setSplitRatio(clamped);
    };

    const handleMouseUp = () => {
      setIsDraggingSplit(false);
    };

    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDraggingSplit]);

  // Global IDE keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.shiftKey && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        openFileInFocusedPane('find-in-files');
      } else if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openFileInFocusedPane('find-in-files');
      } else if (mod && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setSidebarOpen((prev) => !prev);
      } else if (mod && e.key === '\\') {
        e.preventDefault();
        toggleSplit();
      } else if (e.key === 'Escape' && mobileDrawerOpen) {
        setMobileDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileDrawerOpen, openFileInFocusedPane, toggleSplit]);

  const leftTabs = useMemo(
    () =>
      leftTabIds
        .map((id) => resolveTabMeta(id))
        .filter((tab): tab is WorkspaceTab => tab !== null),
    [leftTabIds]
  );

  const rightTabs = useMemo(
    () =>
      rightTabIds
        .map((id) => resolveTabMeta(id))
        .filter((tab): tab is WorkspaceTab => tab !== null),
    [rightTabIds]
  );

  const leftActiveTab = useMemo(
    () => (leftActiveId ? resolveTabMeta(leftActiveId) : null),
    [leftActiveId]
  );

  const rightActiveTab = useMemo(
    () => (rightActiveId ? resolveTabMeta(rightActiveId) : null),
    [rightActiveId]
  );

  const focusedActiveTab =
    splitOpen && focusedPane === 'right' ? rightActiveTab : leftActiveTab;

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-[#f7f8fa] text-[#1f2328] dark:bg-[#1e1f22] dark:text-[#dfe1e5]">
      {/* Persistent Top Window Chrome */}
      <TopWindowBar
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        splitOpen={splitOpen}
        onToggleSplit={toggleSplit}
        onOpenMobileDrawer={() => setMobileDrawerOpen(true)}
        onOpenFile={openFileInFocusedPane}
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
            onClick={() => openFileInFocusedPane('find-in-files')}
            title="Find in Files (⌘⇧F)"
            aria-label="Open Find in Files"
            aria-pressed={focusedFileId === 'find-in-files'}
            className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
              focusedFileId === 'find-in-files'
                ? 'bg-[#d4e2ff] text-[#3574f0] dark:bg-[#2e436e] dark:text-[#7aa5ff]'
                : 'text-[#5a5d66] hover:bg-[#e8eaef] hover:text-[#1f2328] dark:text-[#9da0a8] dark:hover:bg-[#393b40] dark:hover:text-[#dfe1e5]'
            }`}
          >
            <Search className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={toggleSplit}
            title="Toggle Split View (⌘\)"
            aria-label="Toggle Split View"
            aria-pressed={splitOpen}
            className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
              splitOpen
                ? 'bg-[#d4e2ff] text-[#3574f0] dark:bg-[#2e436e] dark:text-[#7aa5ff]'
                : 'text-[#5a5d66] hover:bg-[#e8eaef] hover:text-[#1f2328] dark:text-[#9da0a8] dark:hover:bg-[#393b40] dark:hover:text-[#dfe1e5]'
            }`}
          >
            <Columns2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => openFileInFocusedPane('rss-xml')}
            title="RSS Feed (rss.xml)"
            aria-label="Open RSS Feed"
            aria-pressed={focusedFileId === 'rss-xml'}
            className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
              focusedFileId === 'rss-xml'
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
            <ProjectTree
              activeFileId={focusedFileId}
              onOpenFile={openFileInFocusedPane}
              onOpenInSplitRight={openInSplitRight}
            />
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
                activeFileId={focusedFileId}
                onOpenFile={openFileInFocusedPane}
                onOpenInSplitRight={openInSplitRight}
                onCloseMobile={() => setMobileDrawerOpen(false)}
                isMobileDrawer
              />
            </div>
          </div>
        )}

        {/* Main Editor Area (Single or Resizable Side-by-Side Split View) */}
        <main
          ref={splitContainerRef}
          className="flex min-h-0 min-w-0 flex-1 flex-col md:flex-row bg-white dark:bg-[#1e1f22]"
        >
          {/* Left / Primary Editor Pane */}
          <div
            style={splitOpen ? { flexBasis: `${splitRatio}%` } : undefined}
            className={`flex min-h-0 min-w-0 flex-col ${
              splitOpen ? 'h-1/2 md:h-full md:shrink-0 md:grow-0' : 'flex-1'
            }`}
          >
            <EditorPane
              paneId="left"
              isSplit={splitOpen}
              isFocused={!splitOpen || focusedPane === 'left'}
              openTabs={leftTabs}
              activeTab={leftActiveTab}
              activeFileId={leftActiveId}
              theme={theme}
              pendingSearchTag={focusedPane === 'left' ? pendingSearchTag : null}
              onClearPendingSearchTag={() => setPendingSearchTag(null)}
              onFocusPane={() => setFocusedPane('left')}
              onSelectTab={(id) => openFileInPane('left', id)}
              onCloseTab={(id) => closeTabInPane('left', id)}
              onOpenFile={(id) => openFileInPane('left', id)}
              onSearchTag={(tag) => {
                setPendingSearchTag(tag);
                openFileInPane('left', 'find-in-files');
              }}
              onCursorChange={setLeftCursor}
              onNotify={notify}
              onSplitRight={splitLeftActiveRight}
            />
          </div>

          {/* Interactive IntelliJ Split Divider + Right Secondary Editor Pane */}
          {splitOpen && (
            <>
              {/* Desktop Horizontal Resize Splitter */}
              <div
                role="separator"
                aria-orientation="vertical"
                aria-label="Resize split editors"
                aria-valuenow={Math.round(splitRatio)}
                aria-valuemin={28}
                aria-valuemax={72}
                tabIndex={0}
                title="Drag to resize · Double-click to reset 50/50"
                onMouseDown={(e) => {
                  e.preventDefault();
                  setIsDraggingSplit(true);
                }}
                onDoubleClick={() => {
                  setSplitRatio(50);
                  notify('Reset split ratio to 50 / 50');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    setSplitRatio((prev) => Math.max(28, prev - 4));
                  } else if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    setSplitRatio((prev) => Math.min(72, prev + 4));
                  }
                }}
                className={`group relative hidden w-[5px] shrink-0 cursor-col-resize items-center justify-center transition-colors focus-visible:outline-none md:flex ${
                  isDraggingSplit
                    ? 'bg-[#3574f0]/20 dark:bg-[#4e86f5]/25'
                    : 'bg-transparent hover:bg-[#3574f0]/15 dark:hover:bg-[#4e86f5]/20'
                }`}
              >
                <span
                  className={`h-full w-px transition-colors ${
                    isDraggingSplit
                      ? 'bg-[#3574f0] dark:bg-[#4e86f5]'
                      : 'bg-[#dfe1e5] group-hover:bg-[#3574f0] dark:bg-[#32343a] dark:group-hover:bg-[#4e86f5]'
                  }`}
                />
              </div>

              {/* Mobile Horizontal Divider */}
              <div className="h-px w-full shrink-0 bg-[#dfe1e5] md:hidden dark:bg-[#32343a]" />

              {/* Right / Secondary Editor Pane */}
              <div className="flex h-1/2 min-h-0 min-w-0 flex-1 flex-col md:h-full">
                <EditorPane
                  paneId="right"
                  isSplit={splitOpen}
                  isFocused={focusedPane === 'right'}
                  openTabs={rightTabs}
                  activeTab={rightActiveTab}
                  activeFileId={rightActiveId}
                  theme={theme}
                  pendingSearchTag={focusedPane === 'right' ? pendingSearchTag : null}
                  onClearPendingSearchTag={() => setPendingSearchTag(null)}
                  onFocusPane={() => setFocusedPane('right')}
                  onSelectTab={(id) => openFileInPane('right', id)}
                  onCloseTab={(id) => closeTabInPane('right', id)}
                  onOpenFile={(id) => openFileInPane('right', id)}
                  onSearchTag={(tag) => {
                    setPendingSearchTag(tag);
                    openFileInPane('right', 'find-in-files');
                  }}
                  onCursorChange={setRightCursor}
                  onNotify={notify}
                  onSwapPanes={swapPanes}
                  onCloseSplit={closeSplit}
                />
              </div>
            </>
          )}
        </main>
      </div>

      {/* Persistent Bottom Status Bar */}
      <StatusBar
        activeTab={focusedActiveTab}
        cursor={focusedCursor}
        statusMessage={statusMessage}
        postCount={JOURNAL_POSTS.length}
        onBranchClick={() => openFileInFocusedPane('readme-md')}
      />
    </div>
  );
}
