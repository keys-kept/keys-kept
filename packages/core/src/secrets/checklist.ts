import type { Note } from '../model/types';
import { detectKey } from './detect';
import { compromisedBy } from './ledger';

/**
 * 사고 체크리스트를 마크다운으로 (docs/STRATEGY.md 계획 16-2, 근거 .loop/research/2026-12-05-incident-checklist.md).
 * 잠그면 화면의 체크리스트는 사라지고, 사고 중에는 털린 기기 말고 다른 기기에서 이 목록을 봐야 할 때가 많다. 그래서 파일로 남긴다.
 *
 * - **키 값은 넣지 않는다.** 이름·프로젝트·환경·서비스·쓰이는 곳·재발급 페이지만.
 * - 키마다 새 키 → 쓰는 곳 갱신·재배포 → 옛 키 폐기 → 옛 키로 실제 시험. 공식 가이드(OWASP·GitHub·Google Cloud·Vercel)가
 *   공통으로 권하는 순서이고, 실제 사고에서 빠뜨린 것이 "재배포"와 "대시보드만 믿기"였다.
 * - 사용자가 정한 글자(키 이름, 프로젝트, 쓰이는 곳)는 전부 escapeMarkdown을 거친다. 링크는 detect.ts의 고정 주소로만 만든다.
 * - 문구는 앱의 i18n이 준다(CLAUDE.md 규칙 10). 여기는 모양만 정한다.
 */

export type ChecklistText = {
  title: (what: string) => string;
  generated: (date: string) => string;
  /** "적어 둔 것만 안다" */
  limits: string;
  /** "이 파일은 어떤 서비스·프로젝트를 쓰는지 드러낸다" */
  sensitive: string;
  /** 키와 상관없이 할 일 (악용 흔적이 있으면 먼저 폐기, 제공자 로그 확인 등) */
  common: readonly string[];
  newKey: string;
  update: (places: string) => string;
  updateUnknown: string;
  revoke: string;
  test: string;
  rotatePage: string;
  unknownTitle: (n: number) => string;
  unknownHint: string;
  noKeys: string;
};

type By = { place: string } | { project: string | null };

/**
 * 마크다운에서 글자 그대로 보이게. ASCII 구두점은 전부 앞에 `\`(CommonMark §2.4가 모든 ASCII 구두점에 대해 보장),
 * 줄바꿈은 공백(새 줄이 제목·목록이 되지 않게). 코드 스팬 안에서는 \가 안 먹으므로 이 결과를 백틱 안에 넣지 않는다.
 */
export function escapeMarkdown(s: string): string {
  return s.replace(/\r\n|\r|\n/g, ' ').replace(/[!-/:-@[-`{-~]/g, '\\$&');
}

export function incidentChecklist(notes: Note[], by: By, opts: { date: string; text: ChecklistText; done?: (id: string) => boolean }): string {
  const { text: T, date, done = () => false } = opts;
  const what = 'place' in by ? by.place : (by.project ?? '');
  const { affected, unknown } = compromisedBy(notes, by);
  const box = (checked: boolean, s: string) => `- [${checked ? 'x' : ' '}] ${s}`;

  const out = [`# ${T.title(escapeMarkdown(what))}`, '', T.generated(date), '', `> ${T.limits}`, '>', `> ${T.sensitive}`, '', ...T.common.map((c) => `- ${c}`), ''];
  if (affected.length === 0) out.push(T.noKeys, '');

  affected.forEach((n, i) => {
    const d = detectKey(n.secret.value);
    const meta = [n.folder, n.secret.env].filter((x): x is string => !!x).map(escapeMarkdown);
    if (d) meta.push(escapeMarkdown(`${d.provider} ${d.kind}`));
    const ok = done(n.id);
    out.push(`## ${i + 1}. ${escapeMarkdown(n.title)}`, '');
    if (meta.length) out.push(meta.join(' · '), '');
    out.push(
      box(ok, d?.rotateUrl ? `${T.newKey} (${T.rotatePage}: <${d.rotateUrl}>)` : T.newKey),
      box(ok, n.secret.usedIn.length ? T.update(n.secret.usedIn.map(escapeMarkdown).join(', ')) : T.updateUnknown),
      box(ok, T.revoke),
      box(ok, T.test),
      '',
    );
  });

  if (unknown.length) {
    out.push(`## ${T.unknownTitle(unknown.length)}`, '', T.unknownHint, '');
    for (const n of unknown) out.push(`- ${escapeMarkdown(n.title)}${n.folder ? ` (${escapeMarkdown(n.folder)})` : ''}`);
    out.push('');
  }
  return out.join('\n');
}

/** 내려받을 파일 이름. 사용자 글자는 넣지 않는다(파일 이름도 어디에 쓰는지 드러낼 수 있다). */
export function checklistFileName(date: string): string {
  return `incident-checklist-${date}.md`;
}
