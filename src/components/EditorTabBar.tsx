import { ChevronRight, X } from 'lucide-react';
import type { WorkspaceFileId, WorkspaceTab } from '../types/workspace';
import { FileTypeIcon } from './FileTypeIcon';

interface EditorTabBarProps {
  openTabs: WorkspaceTab[];
  activeTab: WorkspaceTab | null;
  onSelectTab: (id: WorkspaceFileId) => void;
  onCloseTab: (id: WorkspaceFileId) => void;
  onOpenFile: (id: WorkspaceFileId) => void;
}

export function EditorTabBar({
  openTabs,
  activeTab,
  onSelectTab,
  onCloseTab,
  onOpenFile,
}: EditorTabBarProps) {
  if (openTabs.length === 0) {
    return null;
  }

  return (
    <div className="shrink-0 select-none">
      {/* Tabs Strip */}
      <div
        role="tablist"
        aria-label="Open editor tabs"
        className="ide-scroll flex h-9 items-stretch overflow-x-auto border-b border-[#dfe1e5] bg-[#f7f8fa] dark:border-[#32343a] dark:bg-[#2b2d30]"
      >
        {openTabs.map((tab) => {
          const isActive = activeTab?.id === tab.id;
          return (
            <div
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectTab(tab.id)}
              onAuxClick={(e) => {
                if (e.button === 1) {
                  e.preventDefault();
                  onCloseTab(tab.id);
                }
              }}
              className={`group relative flex cursor-pointer items-center gap-2 border-r border-[#e6e8ec] px-3 font-mono text-[12.5px] transition-colors whitespace-nowrap shrink-0 dark:border-[#32343a] ${
                isActive
                  ? 'bg-white font-medium text-[#111318] dark:bg-[#1e1f22] dark:text-[#f2f4f8]'
                  : 'text-[#5a5d66] hover:bg-[#eff1f5] hover:text-[#1f2328] dark:text-[#9da0a8] dark:hover:bg-[#32343a] dark:hover:text-[#dfe1e5]'
              }`}
            >
              <FileTypeIcon kind={tab.icon} className="h-3.5 w-3.5 shrink-0" />
              <span className="max-w-[200px] truncate">{tab.name}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onCloseTab(tab.id);
                }}
                aria-label={`Close ${tab.name}`}
                className={`ml-0.5 inline-flex h-4 w-4 items-center justify-center rounded transition-colors hover:bg-[#dce0e8] dark:hover:bg-[#3e4047] ${
                  isActive
                    ? 'text-[#5a5d66] dark:text-[#9da0a8]'
                    : 'text-[#868a91] opacity-60 group-hover:opacity-100'
                }`}
              >
                <X className="h-3 w-3" />
              </button>
              {isActive && (
                <span
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-[#3574f0] dark:bg-[#4e86f5]"
                  aria-hidden="true"
                />
              )}
            </div>
          );
        })}
      </div>

      {/* IntelliJ Breadcrumb Bar */}
      {activeTab && (
        <div className="flex h-7 items-center gap-1 overflow-x-auto border-b border-[#ebecf0] bg-white px-4 font-mono text-[11.5px] text-[#6e7480] dark:border-[#2a2c31] dark:bg-[#1e1f22] dark:text-[#868a91]">
          {activeTab.breadcrumbs.map((segment, index) => {
            const isLast = index === activeTab.breadcrumbs.length - 1;
            const handleCrumbClick = () => {
              if (segment === 'deep-shukla') onOpenFile('readme-md');
              else if (segment === 'journal') onOpenFile('journal-index');
              else if (segment === 'kotlin') onOpenFile('developer-kt');
            };

            return (
              <div key={`${segment}-${index}`} className="flex items-center gap-1 whitespace-nowrap shrink-0">
                {index > 0 && <ChevronRight className="h-3 w-3 opacity-60" />}
                {isLast ? (
                  <span className="inline-flex items-center gap-1.5 text-[#343942] dark:text-[#ced0d6]">
                    <FileTypeIcon kind={activeTab.icon} className="h-3 w-3 shrink-0" />
                    <span>{segment}</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleCrumbClick}
                    className="rounded px-1 py-0.5 transition-colors hover:bg-[#f0f2f5] hover:text-[#1f2328] dark:hover:bg-[#2b2d30] dark:hover:text-[#dfe1e5]"
                  >
                    {segment}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
