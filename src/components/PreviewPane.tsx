import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { AppSettings } from '../types';

interface PreviewPaneProps {
  content: string;
  settings: AppSettings;
}

export default function PreviewPane({ content, settings }: PreviewPaneProps) {
  const fontFamily = settings.useOpenDyslexic
    ? '"OpenDyslexic", sans-serif'
    : '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

  const lineHeight = settings.lineSpacing === '2.5' ? '2.5'
    : settings.lineSpacing === '2.0' ? '2.0'
    : '1.5';

  return (
    <div
      className="preview-pane"
      style={{ fontFamily, lineHeight }}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
