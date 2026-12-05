import type { FolderFs } from '../folder/FolderBackend';

/** WebDAV 폴더 하나를 FolderFs로. 다음 작업에서 구현한다. */
export class WebDavFs implements FolderFs {
  constructor(_opts: { url: string; username: string; password: string; fetch?: typeof fetch }) {}
  list(): Promise<string[]> {
    throw new Error('not implemented');
  }
  read(_name: string): Promise<string | null> {
    throw new Error('not implemented');
  }
  write(_name: string, _text: string): Promise<void> {
    throw new Error('not implemented');
  }
  remove(_name: string): Promise<void> {
    throw new Error('not implemented');
  }
}
