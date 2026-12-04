import { addPlace, isSecret, keysForEnv } from '@vault/core';
import type { AppSession } from './session';

/**
 * 쓰이는 곳 자동 기록 (docs/STRATEGY.md 계획 16-1).
 * 코드 폴더에 키 파일을 쓰면 그 파일에 들어간 키에 이 기기 이름을 더한다. 사고 모드가 "모름"을 덜 보이게 하려는 것이다.
 *
 * 사용자가 키 상세에서 이 기기를 지우면 그 키 id를 이 기기에만 기억해 두고 다시 적지 않는다.
 * localStorage에 두는 것은 무작위 id뿐이다(이름·값·프로젝트는 없다). 다른 기기와 나누지 않는다.
 */

const OPT_OUT_KEY = 'vault.placeOptOut';

function readOptOut(): Set<string> {
  try {
    const raw = localStorage.getItem(OPT_OUT_KEY);
    const list: unknown = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
}
function writeOptOut(s: Set<string>): void {
  try {
    localStorage.setItem(OPT_OUT_KEY, JSON.stringify([...s]));
  } catch {
    // 저장이 막힌 브라우저: 이번 실행 동안만 모른다. 다음에 다시 적힐 수 있다
  }
}

/** 키 상세에서 쓰이는 곳을 지웠을 때. 이 기기 이름일 때만 기억한다. */
export function placeRemoved(app: AppSession, id: string, place: string): void {
  if (place !== app.deviceName) return;
  const s = readOptOut();
  s.add(id);
  writeOptOut(s);
}

/** 사용자가 이 기기를 다시 적었을 때. 다음부터는 자동 기록도 다시 한다. */
export function placeAdded(app: AppSession, id: string, place: string): void {
  if (place !== app.deviceName) return;
  const s = readOptOut();
  if (s.delete(id)) writeOptOut(s);
}

/**
 * 키 파일에 들어간 키에 이 기기를 더한다. 더한 키 수를 돌려준다.
 * 화면이 들고 있던 목록이 아니라 세션의 지금 내용으로 계산한다: 그사이 값을 고쳤으면 옛 값으로 되돌리지 않으려고.
 */
export async function tagKeysOnDevice(app: AppSession, project: string, envs: (string | null)[]): Promise<number> {
  if (app.session.isLocked) return 0;
  const skip = readOptOut();
  const ids = new Set<string>();
  for (const env of envs) for (const n of keysForEnv(app.session.list(), { project, env })) ids.add(n.id);
  let tagged = 0;
  for (const id of ids) {
    const cur = app.session.get(id);
    if (!cur || !isSecret(cur) || cur.deletedAt !== null) continue;
    const [update] = addPlace([cur], app.deviceName, (x) => skip.has(x));
    if (!update) continue;
    await app.session.save(update);
    tagged++;
  }
  return tagged;
}
