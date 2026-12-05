import { describe, expect, it } from 'vitest';
import type { Note, SyncStatus } from '@vault/core';
import { tooLargeNotice } from './syncNotice';

const note = (id: string, title: string, folder: string | null = 'shop'): Note => ({
  id, title, body: '', tags: [], folder, pinned: false,
  createdAt: '2026-12-06T00:00:00.000Z', updatedAt: '2026-12-06T00:00:00.000Z', deletedAt: null,
});

describe('tooLargeNotice: 크기 초과 항목 안내 (재시도로는 풀리지 않는다)', () => {
  const notes = [note('a', 'AWS 키 쌍'), note('b', '긴 설정', null)];

  it('크기 초과가 아니면 null: 다른 오류는 지금처럼 "저장소에 닿지 못했습니다 · 재시도"', () => {
    expect(tooLargeNotice({ state: 'error', message: 'boom' }, notes)).toBeNull();
    expect(tooLargeNotice({ state: 'error', message: 'x', tooLarge: [] }, notes)).toBeNull();
    expect(tooLargeNotice({ state: 'synced', at: '2026-12-06T00:00:00.000Z' }, notes)).toBeNull();
  });

  it('하나면 제목으로 짚고, 그 항목을 그 프로젝트에서 연다', () => {
    const n = tooLargeNotice({ state: 'error', message: 'x', tooLarge: ['a'] }, notes)!;
    expect(n.why).toContain('AWS 키 쌍');
    expect(n.short).toBe('너무 큰 항목 1개');
    expect(n.fix).toContain('이 기기에 남아');
    expect(n.open).toEqual({ id: 'a', project: 'shop' });
  });

  it('여럿이면 개수로, 열기는 첫 항목', () => {
    const n = tooLargeNotice({ state: 'error', message: 'x', tooLarge: ['b', 'a'] }, notes)!;
    expect(n.why).toContain('항목 2개');
    expect(n.why).not.toContain('긴 설정');
    expect(n.open).toEqual({ id: 'b', project: null });
  });

  it('목록에 없는 항목(잠김 등)이면 개수만 말하고 열기 단추는 없다', () => {
    const n = tooLargeNotice({ state: 'error', message: 'x', tooLarge: ['zz'] } satisfies SyncStatus, notes)!;
    expect(n.why).toContain('항목 1개');
    expect(n.open).toBeNull();
  });
});
