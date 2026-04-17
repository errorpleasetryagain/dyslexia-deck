import { invoke } from '@tauri-apps/api/core';

export async function ensureNotesDir(): Promise<string> {
  return invoke<string>('ensure_notes_dir');
}

export async function saveFile(path: string, content: string): Promise<void> {
  return invoke('save_file', { path, content });
}

export async function readFile(path: string): Promise<string> {
  return invoke<string>('read_file', { path });
}

export async function listFiles(): Promise<string[]> {
  return invoke<string[]>('list_files');
}

export async function createNewFile(name: string): Promise<string> {
  return invoke<string>('create_new_file', { name });
}
