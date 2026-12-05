import { ConflictError, type SyncBackend } from '../SyncBackend';
import type { EncryptedItem, ItemsKeyRecord } from '../../model/types';

/**
 * 폴더 하나를 저장소로 쓴다 (docs/STRATEGY.md 계획 11).
 * Google Drive 계정 없이도 동기화할 수 있게 하려는 것이다: 이 폴더를 Dropbox·iCloud·Syncthing·NAS처럼
 * 사용자가 이미 쓰는 도구가 옮기게 두면 된다. 폴더에 들어가는 것은 다른 백엔드와 똑같이 암호문뿐이다.
 *
 * 폴더를 읽고 쓰는 방법은 환경마다 다르므로(브라우저의 File System Access, Node의 fs) 작은 인터페이스로 받는다.
 */
export interface FolderFs {
  /** 폴더 안의 파일 이름들 (하위 폴더 제외) */
  list(): Promise<string[]>;
  /** 없으면 null */
  read(name: string): Promise<string | null>;
  write(name: string, text: string): Promise<void>;
  remove(name: string): Promise<void>;
  /**
   * 선택: 내용과 함께 그 판의 표식(강한 ETag)을 읽는다. 표식을 줄 수 없으면 tag는 null.
   * writeIf와 함께 있으면 FolderBackend.put이 조건부로 써서, 두 기기가 동시에 쓸 때 한쪽이 조용히 덮이지 않게 한다.
   * 로컬 폴더(File System Access)에는 없다 — 그때는 읽고 비교한 뒤 그냥 쓴다.
   */
  readTagged?(name: string): Promise<{ text: string | null; tag: string | null }>;
  /** 선택: 조건이 맞을 때만 쓴다. 조건이 틀리면(다른 기기가 먼저 씀) false */
  writeIf?(name: string, text: string, cond: WriteCondition): Promise<boolean>;
}

/** etag: 읽을 때와 같은 판일 때만. absent: 아직 없을 때만 */
export type WriteCondition = { etag: string } | { absent: true };

const KEYS_FILE = 'vault.json';
const EXT = '.enc';
const itemFile = (id: string) => `${id}${EXT}`;
/** 파일 이름으로 쓰기 전에 id를 확인한다. 경로 글자가 섞인 id로 폴더 밖을 건드리지 못하게. */
const SAFE_ID = /^[A-Za-z0-9_-]{1,80}$/;

export class FolderBackend implements SyncBackend {
  readonly kind = 'folder' as const;
  private readonly fs: FolderFs;

  constructor(opts: { fs: FolderFs }) {
    this.fs = opts.fs;
  }

  async ping(): Promise<void> {
    await this.fs.list();
  }

  async list(since: string | null): Promise<EncryptedItem[]> {
    const names = (await this.fs.list()).filter((n) => n.endsWith(EXT));
    const items: EncryptedItem[] = [];
    for (const n of names) {
      const item = await this.readItem(n.slice(0, -EXT.length));
      if (item && (since === null || item.updatedAt > since)) items.push(item);
    }
    return items.sort((a, b) => (a.updatedAt < b.updatedAt ? -1 : a.updatedAt > b.updatedAt ? 1 : 0));
  }

  get(id: string): Promise<EncryptedItem | null> {
    return this.readItem(id);
  }

  async put(item: EncryptedItem): Promise<void> {
    if (!SAFE_ID.test(item.id)) throw new Error(`unsafe item id: ${item.id}`);
    const name = itemFile(item.id);
    const body = JSON.stringify(item);
    if (this.fs.readTagged && this.fs.writeIf) {
      const { text, tag } = await this.fs.readTagged(name);
      const remote = this.parseItem(item.id, text);
      if (remote && remote.version > item.version) throw new ConflictError(remote);
      if (text !== null && tag === null) {
        await this.fs.write(name, body); // 서버가 강한 표식을 주지 않음: 조건 없이(로컬 폴더와 같은 보장)
        return;
      }
      if (await this.fs.writeIf(name, body, text === null ? { absent: true } : { etag: tag! })) return;
      // 읽은 뒤에 다른 기기가 먼저 썼다. 그 판을 돌려줘 SyncEngine이 충돌 사본을 만들게 한다.
      const now = await this.readItem(item.id);
      if (now) throw new ConflictError(now);
      throw new Error(`conditional write failed: ${item.id}`);
    }
    const remote = await this.readItem(item.id);
    if (remote && remote.version > item.version) throw new ConflictError(remote);
    await this.fs.write(name, body);
  }

  async delete(id: string, deletedAt: string): Promise<void> {
    const remote = await this.readItem(id);
    if (!remote) return;
    await this.fs.write(itemFile(id), JSON.stringify({ ...remote, deletedAt, updatedAt: deletedAt, version: remote.version + 1 }));
  }

  async getKeys(): Promise<ItemsKeyRecord[]> {
    const text = await this.fs.read(KEYS_FILE);
    if (!text) return [];
    try {
      const parsed = JSON.parse(text) as { keys?: ItemsKeyRecord[] };
      return Array.isArray(parsed.keys) ? parsed.keys : [];
    } catch {
      return [];
    }
  }

  async putKeys(keys: ItemsKeyRecord[]): Promise<void> {
    await this.fs.write(KEYS_FILE, JSON.stringify({ keys }));
  }

  async purgeAll(): Promise<void> {
    for (const n of await this.fs.list()) {
      if (n === KEYS_FILE || n.endsWith(EXT)) await this.fs.remove(n);
    }
  }

  /** 깨졌거나(동기화 도구가 쓰는 중) 우리 파일이 아닌 것은 없는 것으로 본다. 다음 동기화에서 다시 읽는다. */
  private async readItem(id: string): Promise<EncryptedItem | null> {
    if (!SAFE_ID.test(id)) return null;
    return this.parseItem(id, await this.fs.read(itemFile(id)));
  }

  private parseItem(id: string, text: string | null): EncryptedItem | null {
    if (!text) return null;
    try {
      const item = JSON.parse(text) as EncryptedItem;
      return item && item.id === id && typeof item.ciphertext === 'string' ? item : null;
    } catch {
      return null;
    }
  }
}

/** 메모리 안의 폴더. 테스트용이고, 두 세션이 같은 인스턴스를 쓰면 "같은 폴더를 보는 두 기기"가 된다. */
export class MemoryFolderFs implements FolderFs {
  readonly files = new Map<string, string>();
  async list(): Promise<string[]> {
    return [...this.files.keys()];
  }
  async read(name: string): Promise<string | null> {
    return this.files.get(name) ?? null;
  }
  async write(name: string, text: string): Promise<void> {
    this.files.set(name, text);
  }
  async remove(name: string): Promise<void> {
    this.files.delete(name);
  }
}
