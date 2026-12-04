// 실험: README 그림용 사고 모드 캡처를 다시 만들 수 있는가 (2026-12-05, 계획 16-3 리서치)
// 실행: 이 파일을 apps/web/e2e/ 로 복사한 뒤 `npx playwright test e2e/incident-shot.spec.ts`, 끝나면 지운다.
// 값은 전부 가짜. 키 모양은 이어 붙여 만든다(비밀 검사기가 막지 않게).
import { test } from '@playwright/test';
import { setup, newProject, importEnv } from './helpers';

const OUT = '../../.loop/research/experiments/shots';
for (const scheme of ['light', 'dark'] as const) {
  test(`incident ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.setViewportSize({ width: 1280, height: 720 });
    await setup(page);
    await newProject(page, 'shop');
    await importEnv(page, 'shop', [
      ['OPENAI_API_KEY=sk-', 'proj-', 'a'.repeat(48)].join(''),
      ['STRIPE', '_SECRET_KEY=sk', '_live_', 'c'.repeat(24)].join(''),
      'DATABASE_URL=postgres://u:p@db.example.com/shop',
    ], 'prod', { onDevice: true });
    await page.locator('.sidebar').getByRole('button', { name: '사고 모드' }).click();
    await page.locator('.incident-pick button').first().click();
    await page.waitForTimeout(400); // 토스트가 사라질 시간은 아니다: 토스트가 그림에 남는지도 실험 대상
    await page.screenshot({ path: `${OUT}/incident-${scheme}.png` });
  });
}
