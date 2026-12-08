import { useMemo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { generateRssXml } from '../content/journalLoader';
import type { CursorPosition, IdeTheme } from '../types/workspace';
import { CodeEditorView } from '../components/CodeEditorView';

interface RssViewProps {
  theme: IdeTheme;
  onCursorChange: (pos: CursorPosition) => void;
  onNotify: (msg: string) => void;
}

export function RssView({ theme, onCursorChange, onNotify }: RssViewProps) {
  const xml = useMemo(() => generateRssXml(), []);
  const [copied, setCopied] = useState(false);

  const handleCopyXml = async () => {
    try {
      await navigator.clipboard.writeText(xml);
      setCopied(true);
      onNotify('Copied RSS 2.0 XML feed');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify('Clipboard unavailable');
    }
  };

  const handleDownloadXml = () => {
    const blob = new Blob([xml], { type: 'application/rss+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'rss.xml';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify('Downloaded rss.xml');
  };

  return (
    <div className="flex min-h-full flex-col">
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[#ebecf0] bg-white/95 px-5 py-2 backdrop-blur-sm sm:px-8 dark:border-[#2a2c31] dark:bg-[#1e1f22]/95">
        <span className="font-mono text-[12px] text-[#6e7480] dark:text-[#868a91]">
          RSS 2.0 Feed · Generated from journal/*.md
        </span>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopyXml}
            className="inline-flex h-7 items-center gap-1.5 rounded-md border border-[#dfe1e5] px-2.5 text-[12px] font-medium text-[#4a4d55] transition-colors hover:bg-[#f4f6f9] hover:text-[#1f2328] dark:border-[#393b40] dark:text-[#b4b7bf] dark:hover:bg-[#2b2d30] dark:hover:text-[#f2f4f8] whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#16a34a] dark:text-[#4ade80]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy XML</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadXml}
            className="inline-flex h-7 items-center gap-1.5 rounded-md bg-[#3574f0] px-2.5 text-[12px] font-medium text-white transition-colors hover:bg-[#2b63d4] dark:bg-[#4e86f5] dark:hover:bg-[#3d76e8] whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download rss.xml</span>
          </button>
        </div>
      </div>

      <div className="ide-scroll flex-1 overflow-x-auto bg-white dark:bg-[#1e1f22]">
        <CodeEditorView
          code={xml}
          language="xml"
          theme={theme}
          activeLine={1}
          onCursorChange={onCursorChange}
        />
      </div>
    </div>
  );
}
