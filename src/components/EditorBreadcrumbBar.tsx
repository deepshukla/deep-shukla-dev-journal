import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronRight, Copy } from 'lucide-react';
import { JOURNAL_POSTS } from '../content/journalLoader';
import type { FileIconKind, WorkspaceFileId, WorkspaceTab } from '../types/workspace';
import { FileTypeIcon } from './FileTypeIcon';

interface EditorBreadcrumbBarProps {
  activeTab: WorkspaceTab | null;
  onOpenFile: (id: WorkspaceFileId) => void;
  onNotify: (msg: string) => void;
}

type DirectoryKey = 'deep-shukla' | 'src' | 'main' | 'kotlin' | 'journal';

interface MenuEntry {
  kind: 'folder' | 'file';
  label: string;
  icon: FileIconKind;
  folderKey?: DirectoryKey;
  fileId?: WorkspaceFileId;
}

function getDirectoryEntries(dir: DirectoryKey): MenuEntry[] {
  switch (dir) {
    case 'deep-shukla':
      return [
        { kind: 'folder', label: 'src', icon: 'folder', folderKey: 'src' },
        { kind: 'folder', label: 'journal', icon: 'folder', folderKey: 'journal' },
        { kind: 'file', label: 'Journal.md', icon: 'markdown', fileId: 'journal-index' },
        { kind: 'file', label: 'README.md', icon: 'markdown', fileId: 'readme-md' },
        { kind: 'file', label: 'rss.xml', icon: 'xml', fileId: 'rss-xml' },
      ];
    case 'src':
      return [{ kind: 'folder', label: 'main', icon: 'folder', folderKey: 'main' }];
    case 'main':
      return [{ kind: 'folder', label: 'kotlin', icon: 'folder', folderKey: 'kotlin' }];
    case 'kotlin':
      return [
        { kind: 'file', label: 'Developer.kt', icon: 'kotlin', fileId: 'developer-kt' },
        { kind: 'file', label: 'FindInFiles.kts', icon: 'kts', fileId: 'find-in-files' },
      ];
    case 'journal':
      return JOURNAL_POSTS.map((post) => ({
        kind: 'file',
        label: post.fileName,
        icon: 'markdown',
        fileId: `post:${post.slug}`,
      }));
  }
}

function isDirectoryKey(segment: string): segment is DirectoryKey {
  return (
    segment === 'deep-shukla' ||
    segment === 'src' ||
    segment === 'main' ||
    segment === 'kotlin' ||
    segment === 'journal'
  );
}

function getParentDirectoryForTab(tab: WorkspaceTab): DirectoryKey {
  if (tab.breadcrumbs.length >= 2) {
    const parent = tab.breadcrumbs[tab.breadcrumbs.length - 2];
    if (isDirectoryKey(parent)) return parent;
  }
  return 'deep-shukla';
}

export function EditorBreadcrumbBar({
  activeTab,
  onOpenFile,
  onNotify,
}: EditorBreadcrumbBarProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [menuDir, setMenuDir] = useState<DirectoryKey>('deep-shukla');
  const [menuLeft, setMenuLeft] = useState<number>(12);
  const [copiedPath, setCopiedPath] = useState(false);

  const barRef = useRef<HTMLDivElement>(null);

  const segments = useMemo(
    () => (activeTab ? activeTab.breadcrumbs : ['deep-shukla']),
    [activeTab]
  );

  // Close dropdown when switching active file
  useEffect(() => {
    setOpenIndex(null);
  }, [activeTab?.id]);

  // Dismiss dropdown on outside click or Escape
  useEffect(() => {
    if (openIndex === null) return;

    const handleMouseDown = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenIndex(null);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenIndex(null);
      }
    };

    document.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [openIndex]);

  const handleSegmentClick = (
    index: number,
    segment: string,
    isLeafFile: boolean,
    buttonEl: HTMLButtonElement
  ) => {
    if (openIndex === index) {
      setOpenIndex(null);
      return;
    }

    let targetDir: DirectoryKey = 'deep-shukla';
    if (isLeafFile && activeTab) {
      targetDir = getParentDirectoryForTab(activeTab);
    } else if (isDirectoryKey(segment)) {
      targetDir = segment;
    }

    if (barRef.current) {
      const barRect = barRef.current.getBoundingClientRect();
      const btnRect = buttonEl.getBoundingClientRect();
      const maxLeft = Math.max(12, barRect.width - 256);
      const computedLeft = Math.min(Math.max(8, btnRect.left - barRect.left), maxLeft);
      setMenuLeft(computedLeft);
    }

    setMenuDir(targetDir);
    setOpenIndex(index);
  };

  const handleCopyPath = async () => {
    if (!activeTab) return;
    try {
      await navigator.clipboard.writeText(activeTab.path);
      setCopiedPath(true);
      onNotify(`Copied path: ${activeTab.path}`);
      window.setTimeout(() => setCopiedPath(false), 1800);
    } catch {
      onNotify('Clipboard unavailable');
    }
  };

  const menuEntries = useMemo(() => getDirectoryEntries(menuDir), [menuDir]);

  return (
    <nav
      ref={barRef}
      aria-label="File path breadcrumb navigation"
      className="relative z-20 flex h-8 shrink-0 select-none items-center justify-between gap-2 border-b border-[#dfe1e5] bg-[#fbfcfd] px-3 font-mono text-[12px] text-[#5a5d66] dark:border-[#32343a] dark:bg-[#23252a] dark:text-[#9da0a8]"
    >
      {/* Scrollable Horizontal Path Hierarchy */}
      <ol className="ide-scroll flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto py-0.5">
        {segments.map((segment, index) => {
          const isLast = index === segments.length - 1;
          const isLeafFile = Boolean(activeTab && isLast);
          const isMenuOpen = openIndex === index;

          return (
            <li
              key={`${segment}-${index}`}
              className="flex items-center gap-0.5 whitespace-nowrap shrink-0"
            >
              {index > 0 && (
                <ChevronRight
                  className="h-3.5 w-3.5 shrink-0 text-[#9aa0a6] dark:text-[#656973]"
                  aria-hidden="true"
                />
              )}
              <button
                type="button"
                aria-expanded={isMenuOpen}
                aria-haspopup="menu"
                onClick={(e) =>
                  handleSegmentClick(index, segment, isLeafFile, e.currentTarget)
                }
                className={`inline-flex items-center gap-1.5 rounded px-1.5 py-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-[#3574f0] ${
                  isMenuOpen
                    ? 'bg-[#d4e2ff] text-[#111318] dark:bg-[#2e436e] dark:text-[#f2f4f8]'
                    : isLeafFile
                      ? 'font-medium text-[#1f2328] hover:bg-[#ebedf2] dark:text-[#dfe1e5] dark:hover:bg-[#32343a]'
                      : 'text-[#5a5d66] hover:bg-[#ebedf2] hover:text-[#1f2328] dark:text-[#9da0a8] dark:hover:bg-[#32343a] dark:hover:text-[#dfe1e5]'
                }`}
              >
                <FileTypeIcon
                  kind={isLeafFile && activeTab ? activeTab.icon : 'folder'}
                  className="h-3.5 w-3.5 shrink-0"
                />
                <span>{segment}</span>
              </button>
            </li>
          );
        })}
      </ol>

      {/* Copy Relative File Path Affordance */}
      {activeTab && (
        <button
          type="button"
          onClick={handleCopyPath}
          title={`Copy path (${activeTab.path})`}
          aria-label={`Copy relative path ${activeTab.path}`}
          className="inline-flex h-6 shrink-0 items-center gap-1 rounded px-1.5 text-[11px] text-[#6e7480] transition-colors hover:bg-[#ebedf2] hover:text-[#1f2328] focus-visible:outline-2 focus-visible:outline-[#3574f0] dark:text-[#868a91] dark:hover:bg-[#32343a] dark:hover:text-[#dfe1e5] whitespace-nowrap"
        >
          {copiedPath ? (
            <>
              <Check className="h-3 w-3 text-[#16a34a] dark:text-[#4ade80]" />
              <span className="hidden sm:inline">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span className="hidden lg:inline">Copy Path</span>
            </>
          )}
        </button>
      )}

      {/* IntelliJ Navigation Bar Directory Dropdown */}
      {openIndex !== null && (
        <div
          role="menu"
          style={{ left: `${menuLeft}px` }}
          className="absolute top-[31px] z-50 w-64 max-w-[calc(100vw-24px)] overflow-hidden rounded-md border border-[#d6d9e0] bg-white py-1 shadow-lg dark:border-[#3e4047] dark:bg-[#2b2d30]"
        >
          <div className="flex items-center justify-between border-b border-[#ebecf0] px-2.5 py-1 text-[11px] text-[#6e7480] dark:border-[#35373d] dark:text-[#868a91]">
            <span className="truncate font-medium">{menuDir}/</span>
            {menuDir !== 'deep-shukla' && (
              <button
                type="button"
                onClick={() => {
                  const parentMap: Record<DirectoryKey, DirectoryKey> = {
                    'deep-shukla': 'deep-shukla',
                    src: 'deep-shukla',
                    main: 'src',
                    kotlin: 'main',
                    journal: 'deep-shukla',
                  };
                  setMenuDir(parentMap[menuDir]);
                }}
                className="rounded px-1 py-0.5 text-[10.5px] transition-colors hover:bg-[#edf3ff] hover:text-[#3574f0] dark:hover:bg-[#2e436e]/50 dark:hover:text-[#7aa5ff]"
              >
                ..
              </button>
            )}
          </div>

          <div className="ide-scroll max-h-64 overflow-y-auto py-1">
            {menuEntries.map((entry) => {
              const isCurrentFile =
                entry.kind === 'file' && entry.fileId === activeTab?.id;

              return (
                <button
                  key={`${menuDir}-${entry.label}`}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    if (entry.kind === 'folder' && entry.folderKey) {
                      setMenuDir(entry.folderKey);
                    } else if (entry.kind === 'file' && entry.fileId) {
                      onOpenFile(entry.fileId);
                      setOpenIndex(null);
                    }
                  }}
                  className={`flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-[12px] transition-colors ${
                    isCurrentFile
                      ? 'bg-[#d4e2ff] font-medium text-[#111318] dark:bg-[#2e436e] dark:text-[#f2f4f8]'
                      : 'text-[#2c3038] hover:bg-[#edf3ff] dark:text-[#d0d3da] dark:hover:bg-[#353841]'
                  }`}
                >
                  <FileTypeIcon kind={entry.icon} className="h-3.5 w-3.5 shrink-0" />
                  <span className="min-w-0 flex-1 truncate">{entry.label}</span>
                  {entry.kind === 'folder' && (
                    <ChevronRight className="h-3 w-3 shrink-0 opacity-60" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </nav>
  );
}
