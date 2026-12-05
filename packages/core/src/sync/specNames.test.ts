import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as core from '../index';

/**
 * 저장소 구현을 새로 내보내면서 SPEC을 잊는 일이 WebDavFs에서 있었다(문서에 0곳이던 것을 세 목표에 걸쳐 손으로 맞춤).
 * 그래서 core가 내보내는 저장소 클래스 이름(`...Backend`, `...Fs`)이 docs/SPEC.md에 적혀 있는지만 본다.
 * 런타임 export만 보므로 타입(SyncBackend, FolderFs)은 저절로 빠진다. `Memory`로 시작하는 것은 테스트용이라 뺀다.
 * 이름이 있는지만 본다: 문장이 맞는지는 사람이 읽는다(supabase/tests/migrations.test.mjs의 ROADMAP 검사와 같은 세기).
 */
describe('SPEC이 저장소 구현을 빠뜨리지 않는다', () => {
  it('core가 내보내는 ...Backend·...Fs 클래스 이름이 모두 docs/SPEC.md에 나온다', () => {
    const spec = readFileSync(new URL('../../../../docs/SPEC.md', import.meta.url), 'utf8');
    const names = Object.keys(core).filter((n) => /(Backend|Fs)$/.test(n) && !n.startsWith('Memory'));
    expect(names.length).toBeGreaterThan(0);
    expect(names.filter((n) => !spec.includes(n))).toEqual([]);
  });
});
