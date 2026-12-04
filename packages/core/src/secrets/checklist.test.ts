import { describe, expect, it } from 'vitest';
import { escapeMarkdown, incidentChecklist, type ChecklistText } from './checklist';
import type { Note } from '../model/types';

// 전부 가짜 값. 진짜처럼 보이는 키를 그대로 적으면 비밀 검사기가 막으므로 이어 붙여 만든다.
const OPENAI = ['sk-', 'proj-', 'a'.repeat(48)].join('');
const STRIPE = ['sk', '_live_', 'b'.repeat(24)].join('');
const PLAIN = 'plain-secret-value-0001';

const note = (p: Partial<Note>): Note => ({
  id: crypto.randomUUID(), title: '', body: '', tags: [], folder: null, pinned: false, date: null, secret: null,
  createdAt: '2026-11-25T00:00:00.000Z', updatedAt: '2026-11-25T00:00:00.000Z', deletedAt: null, ...p,
});
const key = (title: string, value: string, folder: string | null, env: string | null, usedIn: string[]) => note({ title, folder, secret: { value, env, usedIn } });

/** 문구는 앱의 i18n이 준다(규칙 10). 테스트는 짧은 표시만 쓴다. */
const T: ChecklistText = {
  title: (what) => `T:${what}`,
  generated: (date) => `G:${date}`,
  limits: 'LIMITS',
  sensitive: 'SENSITIVE',
  common: ['C1', 'C2'],
  newKey: 'NEW',
  update: (places) => `UPDATE:${places}`,
  updateUnknown: 'UPDATE?',
  revoke: 'REVOKE',
  test: 'TEST',
  rotatePage: 'ROTATE',
  unknownTitle: (n) => `UNKNOWN:${n}`,
  unknownHint: 'UNKNOWN-HINT',
  noKeys: 'NONE',
};

const notes = [
  key('OPENAI_API_KEY', OPENAI, 'shop', 'prod', ['맥북', 'Vercel']),
  key('STRIPE_SECRET_KEY', STRIPE, 'shop', null, ['맥북']),
  key('DB_PASSWORD', PLAIN, 'blog', 'dev', []),
  key('OTHER', 'other-value-0001', 'blog', null, ['서버']),
];

describe('escapeMarkdown: 사용자가 정한 글자가 링크·HTML·제목이 되지 않게 (리서치 2026-12-05)', () => {
  // .loop/research/experiments/md-escape.mjs 의 공격 입력과 같다. 거기서 CommonMark·GFM으로 그려 확인했다.
  const attacks = [
    '[click](https://evil.example)', '![x](https://evil.example/p.png)', '<img src=x onerror=alert(1)>', '<https://evil.example>',
    '# HEADING', '1. list', '- item', '*bold* _it_ ~~del~~', '`code`', 'a\\b', '&amp; &#60;', 'www.evil.example', 'https://evil.example/x',
    'line1\n# line2', '| a | b |',
  ];

  it('ASCII 구두점은 전부 앞에 \\가 붙는다 (CommonMark §2.4)', () => {
    for (const a of attacks) {
      const e = escapeMarkdown(a);
      // 이스케이프되지 않은 구두점이 남지 않는다: \를 한 쌍씩 지우고 나면 구두점이 없어야 한다
      expect(e.replace(/\\[!-/:-@[-`{-~]/g, '')).not.toMatch(/[!-/:-@[-`{-~]/);
    }
  });

  it('줄바꿈은 공백이 된다 (새 줄이 제목이 되지 않게, §4.2)', () => {
    expect(escapeMarkdown('line1\r\n# line2\rx\ny')).toBe('line1 \\# line2 x y');
  });

  it('환경변수 이름의 밑줄도 이스케이프된다 (그려지면 그대로 보인다)', () => {
    expect(escapeMarkdown('OPENAI_API_KEY')).toBe('OPENAI\\_API\\_KEY');
  });

  it('한글과 공백은 그대로', () => {
    expect(escapeMarkdown('맥북 프로')).toBe('맥북 프로');
  });
});

describe('incidentChecklist: 사고 체크리스트 마크다운 (계획 16-2)', () => {
  const md = incidentChecklist(notes, { place: '맥북' }, { date: '2026-12-05', text: T });

  it('키 값은 어디에도 없다', () => {
    for (const v of [OPENAI, STRIPE, PLAIN, 'other-value-0001']) expect(md).not.toContain(v);
    // 값의 일부(가린 값의 앞 4글자 같은 것)도 넣지 않는다
    expect(md).not.toContain(OPENAI.slice(0, 12));
  });

  it('머리에 무엇을 기준으로 뽑았는지, 날짜, 한계, 민감성 경고, 공통 단계', () => {
    const head = md.split('\n## ')[0]!;
    expect(head).toContain('# T:맥북');
    expect(head).toContain('G:2026-12-05');
    expect(head).toContain('LIMITS');
    expect(head).toContain('SENSITIVE');
    expect(head).toMatch(/- C1\n- C2/);
  });

  it('그 곳에 있던 키만, 키마다 새 키 → 갱신 → 폐기 → 옛 키 시험 순서의 체크 칸', () => {
    expect(md).toContain('OPENAI\\_API\\_KEY');
    expect(md).toContain('STRIPE\\_SECRET\\_KEY');
    expect(md).not.toContain('OTHER');
    const openai = md.slice(md.indexOf('OPENAI\\_API\\_KEY'), md.indexOf('STRIPE\\_SECRET\\_KEY'));
    const order = ['- [ ] NEW', '- [ ] UPDATE:', '- [ ] REVOKE', '- [ ] TEST'].map((s) => openai.indexOf(s));
    expect(order.every((i) => i >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it('줄마다 프로젝트·환경·서비스, 쓰이는 곳은 전부(다른 곳도 갱신해야 하므로)', () => {
    expect(md).toContain('shop · prod · OpenAI API key');
    expect(md).toContain('UPDATE:맥북, Vercel');
  });

  it('재발급 페이지는 우리 고정 목록의 주소만 링크로 (사용자 글자로 링크를 만들지 않는다)', () => {
    expect(md).toContain('ROTATE: <https://platform.openai.com/api-keys>');
    expect(md).toContain('ROTATE: <https://dashboard.stripe.com/apikeys>');
  });

  it('쓰이는 곳을 안 적은 키는 "모름" 절에 따로 (안전하다고 넘기지 않는다)', () => {
    const unknown = md.slice(md.indexOf('UNKNOWN:1'));
    expect(unknown).toContain('UNKNOWN-HINT');
    expect(unknown).toContain('DB\\_PASSWORD');
    expect(unknown).toContain('blog');
  });

  it('이미 바꾼 키는 done으로 체크해 준다', () => {
    const id = notes[0]!.id;
    const out = incidentChecklist(notes, { place: '맥북' }, { date: '2026-12-05', text: T, done: (x) => x === id });
    const openai = out.slice(out.indexOf('OPENAI\\_API\\_KEY'), out.indexOf('STRIPE\\_SECRET\\_KEY'));
    expect(openai).toContain('- [x] NEW');
    expect(openai).toContain('- [x] TEST');
    expect(out.slice(out.indexOf('STRIPE\\_SECRET\\_KEY'))).toContain('- [ ] NEW');
  });

  it('프로젝트로 고르면 그 프로젝트 키 전부, 모름 절 없음, 쓰이는 곳이 없으면 그렇다고', () => {
    const out = incidentChecklist(notes, { project: 'blog' }, { date: '2026-12-05', text: T });
    expect(out).toContain('# T:blog');
    expect(out).toContain('DB\\_PASSWORD');
    expect(out).toContain('OTHER');
    expect(out).toContain('- [ ] UPDATE?');
    expect(out).not.toContain('UNKNOWN:');
  });

  it('사용자가 정한 이름이 링크·HTML이 되지 않는다', () => {
    const evil = [key('[x](https://evil.example)', 'v-0001-0001', '<img src=x>', null, ['# 맥북'])];
    const out = incidentChecklist(evil, { place: '# 맥북' }, { date: '2026-12-05', text: T });
    expect(out).not.toContain('](https://evil');
    // \<img 는 글자로 보인다(실험에서 확인). 앞에 \ 없는 < 가 사용자 글자에서 나오면 안 된다
    expect(out).not.toMatch(/(^|[^\\])<img/);
    expect(out).toContain('\\<img src\\=x\\>');
    expect(out).toContain('# T:\\# 맥북');
  });

  it('바꿀 키가 없으면 그렇다고 적는다', () => {
    expect(incidentChecklist(notes, { place: '없는곳' }, { date: '2026-12-05', text: T })).toContain('NONE');
  });
});
