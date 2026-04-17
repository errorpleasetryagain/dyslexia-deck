import { useState, useCallback, useEffect, useMemo } from 'react';
import EditorPane from './components/EditorPane';
import PreviewPane from './components/PreviewPane';
import TitleBar from './components/TitleBar';
import FontToggle from './components/FontToggle';
import LineSpacingControl from './components/LineSpacingControl';
import ReadingRuler from './components/ReadingRuler';
import { useSettings } from './hooks/useSettings';
import { useKeyboard } from './hooks/useKeyboard';
import { useAutoSave } from './hooks/useAutoSave';
import { ensureNotesDir, saveFile, readFile, listFiles, createNewFile } from './fileOps';
import './styles/index.css';

function App() {
  const [content, setContent] = useState<string>('# Welcome to Dyslexia Deck\n\nStart writing here...');
  const [showPreview, setShowPreview] = useState(false);
  const [currentFile, setCurrentFile] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [showFileList, setShowFileList] = useState(false);
  const [files, setFiles] = useState<string[]>([]);

  const { settings, updateSettings } = useSettings();

  const fontClass = settings.useOpenDyslexic ? 'font-opendyslexic' : 'font-system';
  const themeClass = settings.darkMode ? 'theme-dark' : 'theme-light';

  // Ensure notes directory exists on startup
  useEffect(() => {
    ensureNotesDir().catch(() => {
      // Running outside Tauri (dev browser) - file ops won't work
    });
  }, []);

  // Auto-save with debounce
  const doSave = useCallback(async (path: string, text: string) => {
    try {
      await saveFile(path, text);
      setIsDirty(false);
    } catch {
      // Save failed silently - likely running in browser without Tauri
    }
  }, []);

  useAutoSave(content, currentFile, doSave, 500);

  const handleContentChange = useCallback((newContent: string) => {
    setContent(newContent);
    setIsDirty(true);
  }, []);

  const togglePreview = useCallback(() => {
    setShowPreview(prev => !prev);
  }, []);

  const newFile = useCallback(async () => {
    if (isDirty && !window.confirm('Unsaved changes. Create new file anyway?')) {
      return;
    }
    const name = window.prompt('Note name:', 'untitled');
    if (!name) return;

    try {
      const path = await createNewFile(name);
      const text = await readFile(path);
      setContent(text);
      setCurrentFile(path);
      setIsDirty(false);
    } catch {
      // Fallback for browser dev
      setContent(`# ${name}\n\n`);
      setCurrentFile(null);
      setIsDirty(false);
    }
  }, [isDirty]);

  const openFile = useCallback(async () => {
    try {
      const fileList = await listFiles();
      setFiles(fileList);
      setShowFileList(true);
    } catch {
      // Not running in Tauri
    }
  }, []);

  const handleFileSelect = useCallback(async (path: string) => {
    try {
      const text = await readFile(path);
      setContent(text);
      setCurrentFile(path);
      setIsDirty(false);
      setShowFileList(false);
    } catch {
      // Read failed
    }
  }, []);

  const shortcuts = useMemo(() => ({
    'Mod+n': newFile,
    'Mod+o': openFile,
    'Mod+p': togglePreview,
  }), [newFile, openFile, togglePreview]);

  useKeyboard(shortcuts);

  const fileName = currentFile
    ? currentFile.split('/').pop()?.replace('.md', '') ?? 'Untitled'
    : 'Untitled';
  const title = `${fileName}${isDirty ? ' *' : ''} - Dyslexia Deck`;

  useEffect(() => {
    document.title = title;
  }, [title]);

  return (
    <div className={`app ${fontClass} ${themeClass}`}>
      <ReadingRuler enabled={settings.readingRuler} />

      <TitleBar title={title}>
        <div className="toolbar">
          <button className="toolbar-btn" onClick={newFile} title="New (Cmd+N)">
            New
          </button>
          <button className="toolbar-btn" onClick={openFile} title="Open (Cmd+O)">
            Open
          </button>
          <div className="toolbar-divider" />
          <FontToggle
            useOpenDyslexic={settings.useOpenDyslexic}
            onToggle={() => updateSettings({ useOpenDyslexic: !settings.useOpenDyslexic })}
          />
          <LineSpacingControl
            spacing={settings.lineSpacing}
            onChange={(spacing) => updateSettings({ lineSpacing: spacing })}
          />
          <div className="toolbar-divider" />
          <button
            className={`toolbar-btn ${showPreview ? 'active' : ''}`}
            onClick={togglePreview}
            title="Toggle Preview (Cmd+P)"
          >
            Preview
          </button>
          <button
            className={`toolbar-btn ${settings.readingRuler ? 'active' : ''}`}
            onClick={() => updateSettings({ readingRuler: !settings.readingRuler })}
            title="Toggle Reading Ruler"
          >
            Ruler
          </button>
          <button
            className={`toolbar-btn ${settings.darkMode ? 'active' : ''}`}
            onClick={() => updateSettings({ darkMode: !settings.darkMode })}
            title="Toggle Dark Mode"
          >
            Dark
          </button>
        </div>
      </TitleBar>

      <div className={`editor-container ${showPreview ? 'with-preview' : ''}`}>
        <EditorPane
          content={content}
          onChange={handleContentChange}
          settings={settings}
        />
        {showPreview && (
          <PreviewPane
            content={content}
            settings={settings}
          />
        )}
      </div>

      <div className="status-bar">
        <span>{content.length} chars</span>
        <span>{content.split(/\s+/).filter(w => w.length > 0).length} words</span>
        <span>{settings.useOpenDyslexic ? 'OpenDyslexic' : 'System font'}</span>
        <span>Spacing {settings.lineSpacing}x</span>
        {currentFile && <span>{isDirty ? 'Unsaved' : 'Saved'}</span>}
      </div>

      {showFileList && (
        <div className="file-list-overlay" onClick={() => setShowFileList(false)}>
          <div className="file-list-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Open Note</h3>
            {files.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', padding: '12px 0' }}>
                No notes yet. Create one with Cmd+N.
              </p>
            ) : (
              <ul className="file-list">
                {files.map((f) => (
                  <li key={f} onClick={() => handleFileSelect(f)}>
                    {f.split('/').pop()?.replace('.md', '')}
                  </li>
                ))}
              </ul>
            )}
            <div className="file-list-actions">
              <button className="toolbar-btn" onClick={() => setShowFileList(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
