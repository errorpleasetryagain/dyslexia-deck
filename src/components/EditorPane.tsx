import { useCallback, useMemo } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { markdown } from '@codemirror/lang-markdown';
import { EditorView } from '@codemirror/view';
import type { AppSettings } from '../types';

interface EditorPaneProps {
  content: string;
  onChange: (value: string) => void;
  settings: AppSettings;
}

export default function EditorPane({ content, onChange, settings }: EditorPaneProps) {
  const extensions = useMemo(() => [
    markdown(),
    EditorView.lineWrapping,
  ], []);

  const handleChange = useCallback((value: string) => {
    onChange(value);
  }, [onChange]);

  const fontFamily = settings.useOpenDyslexic
    ? '"OpenDyslexic", sans-serif'
    : '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

  const lineHeight = settings.lineSpacing === '2.5' ? '2.5em'
    : settings.lineSpacing === '2.0' ? '2em'
    : '1.5em';

  const theme = EditorView.theme({
    '&': {
      height: '100%',
      fontSize: '16px',
    },
    '.cm-content': {
      fontFamily,
      lineHeight,
      padding: '16px',
    },
    '.cm-gutters': {
      display: 'none',
    },
    '.cm-focused': {
      outline: 'none',
    },
    '.cm-scroller': {
      overflow: 'auto',
    },
  });

  return (
    <div className="editor-pane">
      <CodeMirror
        value={content}
        onChange={handleChange}
        extensions={[...extensions, theme]}
        basicSetup={{
          lineNumbers: false,
          foldGutter: false,
          highlightActiveLine: true,
          bracketMatching: true,
        }}
      />
    </div>
  );
}
