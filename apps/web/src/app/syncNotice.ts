import type { Note, SyncStatus } from '@vault/core';
import { ko } from '../i18n/ko';

export type TooLargeNotice = {
  /** 좁은 곳(모바일 상단) 단추 글자 */
  short: string;
  /** 무엇이 왜: 하나면 제목으로 짚는다 */
  why: string;
  /** 어떻게: 내용은 이 기기에 있고, 줄이면 올라간다 */
  fix: string;
  /** 열 항목(첫 번째). 목록에 없으면(잠김 등) null — 단추를 그리지 않는다 */
  open: { id: string; project: string | null } | null;
};

/**
 * 동기화 오류가 크기 한도(SyncBackend.maxItemBytes) 때문이면 그 안내를, 아니면 null.
 * 재시도로는 풀리지 않으므로 "재시도" 대신 그 항목을 열게 한다.
 * 근거: .loop/research/2026-12-05-too-large-ui.md (어느 항목인지 짚고, 고칠 방법을 준다)
 */
export function tooLargeNotice(status: SyncStatus, notes: Note[]): TooLargeNotice | null {
  if (status.state !== 'error' || !status.tooLarge?.length) return null;
  const ids = status.tooLarge;
  const first = notes.find((n) => n.id === ids[0]) ?? null;
  return {
    short: ko.sync.tooLargeShort(ids.length),
    why: ko.sync.tooLargeWhy(ids.length, first?.title ?? null),
    fix: ko.sync.tooLargeFix,
    open: first ? { id: first.id, project: first.folder } : null,
  };
}
