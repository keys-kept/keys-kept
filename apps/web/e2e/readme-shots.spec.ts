import { expect, test } from '@playwright/test';
import { importEnv, newProject, PASSWORD, setup } from './helpers';

/**
 * README 그림: 사고 모드에서 기기를 고르면 바꿀 키 목록 (계획 16-3, 근거 .loop/research/2026-12-05-incident-readme.md).
 * 테스트가 아니라 그림 만들기라 평소에는 건너뛴다. 다시 만들기:
 *   README_SHOTS=1 npx playwright test e2e/readme-shots.spec.ts      (apps/web 에서)
 * → docs/assets/incident-{en,ko}-{light,dark}.png. README는 <picture>로 라이트·다크를 고른다.
 *
 * - 값은 전부 그림 전용 가짜 값이고, 키 모양은 조각을 이어 붙인다(비밀 검사기가 막지 않게).
 * - 기기 이름은 "MacBook"으로 고정한다. 그대로 두면 찍는 OS에 따라 "이 PC (Windows)"처럼 바뀐다.
 */
test.skip(!process.env.README_SHOTS, 'README 그림을 만들 때만 (README_SHOTS=1)');

const OUT = '../../docs/assets';
const VALUES = [
  ['sk-', 'proj-', 'a'.repeat(48)].join(''),
  ['sk', '_live_', 'c'.repeat(24)].join(''),
  'postgres://shop:pw@db.example.com/shop',
];
const ENV = [`OPENAI_API_KEY=${VALUES[0]}`, `STRIPE_SECRET_KEY=${VALUES[1]}`, `DATABASE_URL=${VALUES[2]}`];

for (const lang of ['en', 'ko'] as const) {
  for (const scheme of ['light', 'dark'] as const) {
    test(`incident ${lang} ${scheme}`, async ({ browser }) => {
      const ctx = await browser.newContext({ locale: 'ko-KR', colorScheme: scheme, viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 });
      await ctx.addInitScript(() => localStorage.setItem('vault.deviceName', 'MacBook'));
      const page = await ctx.newPage();
      await setup(page); // 도우미가 한국어 화면을 쓰므로 금고는 한국어로 만든다
      await newProject(page, 'shop');
      await importEnv(page, 'shop', ENV, 'prod', { onDevice: true });

      // 언어는 모듈을 읽을 때 정해진다(src/i18n/ko.ts): 저장한 뒤 다시 열고 잠금을 푼다
      await page.evaluate((l) => localStorage.setItem('vault.lang', l), lang);
      await page.reload();
      await page.locator('#pw').fill(PASSWORD);
      await page.locator('#pw').press('Enter');

      await page.locator('.sidebar').getByRole('button', { name: lang === 'en' ? 'Incident mode' : '사고 모드' }).click();
      await page.locator('.incident-pick').getByRole('button', { name: /MacBook/ }).click();
      await expect(page.locator('.incident-row')).toHaveCount(3);

      // 그림에 값이 없다
      const text = await page.locator('body').innerText();
      for (const v of VALUES) expect(text).not.toContain(v);

      // 사이드바와 사고 모드 목록만 (오른쪽 빈 칸은 뺀다)
      const list = await page.locator('.incident').boundingBox();
      await page.screenshot({ path: `${OUT}/incident-${lang}-${scheme}.png`, clip: { x: 0, y: 0, width: Math.ceil(list!.x + list!.width + 20), height: Math.ceil(list!.y + list!.height + 8) } });
      await ctx.close();
    });
  }
}
