export interface AppSettings {
  useOpenDyslexic: boolean;
  lineSpacing: '1.5' | '2.0' | '2.5';
  readingRuler: boolean;
  darkMode: boolean;
}

export interface NoteFile {
  name: string;
  path: string;
}
