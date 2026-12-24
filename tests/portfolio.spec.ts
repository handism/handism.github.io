import { test, expect } from '@playwright/test';
import process from 'node:process';

test('homepage loads with the motion toggle', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const response = await page.goto('/');
  expect(response?.status()).toBe(200);
  await expect(page.locator('h1')).toContainText('自分で作る');
  await page.getByRole('button', { name: '動きを停止', exact: true }).click();
  await expect(page.locator('body')).toHaveClass(/motion-paused/);
  await expect(page.locator('.motion-toggle .icon-play')).toBeVisible();
  await expect(page.locator('.motion-toggle .icon-pause')).toBeHidden();
  await expect(
    page.getByRole('button', { name: 'Web', exact: true }),
  ).toContainText('02');
  await page.getByRole('button', { name: '開発ツール', exact: true }).click();
  await expect(page.locator('.project:visible')).toHaveCount(1);
  await page.getByRole('button', { name: 'Memo Explorerの詳細を見る' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 375, height: 812 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect(errors).toEqual([]);
});

test('fonts come from this site and the footer is a landmark', async ({
  page,
  baseURL,
}) => {
  const siteHost = new URL(baseURL ?? '').host;
  const externalHosts = new Set<string>();
  page.on('request', (request) => {
    const { host } = new URL(request.url());
    if (host !== siteHost) externalHosts.add(host);
  });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  expect(
    await page.evaluate(() =>
      [...document.fonts].some(
        (font) =>
          font.family.includes('LINE Seed JP') && font.status === 'loaded',
      ),
    ),
  ).toBe(true);
  expect([...externalHosts]).toEqual([]);
  await expect(page.getByRole('contentinfo')).toContainText('handism');
});

test('every character is drawn with the site font', async ({
  page,
  browserName,
}) => {
  test.skip(
    browserName !== 'chromium',
    'Only Chromium can report which font drew each character',
  );
  // The fonts hold only the characters used in src; a missing one would
  // silently fall back to a system font.
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('DOM.enable');
  await cdp.send('CSS.enable');
  for (const path of ['/', '/no-such-page/']) {
    await page.goto(path);
    // Lay out the closed dialogs too, and leave out the drawn app screens,
    // which use a monospace font on purpose.
    await page.evaluate(() => {
      document
        .querySelectorAll('dialog')
        .forEach((dialog) => dialog.setAttribute('open', ''));
      document
        .querySelectorAll('.art:not(.art-hero)')
        .forEach((art) => art.remove());
    });
    await page.evaluate(() => document.fonts.ready);
    const { root } = await cdp.send('DOM.getDocument');
    const { nodeIds } = await cdp.send('DOM.querySelectorAll', {
      nodeId: root.nodeId,
      selector: 'body *',
    });
    const fonts = new Set<string>();
    for (const nodeId of nodeIds) {
      const used = await cdp.send('CSS.getPlatformFontsForNode', { nodeId });
      used.fonts.forEach((font) => fonts.add(font.familyName));
    }
    // Chrome names the heaviest weight "LINE Seed JP ExtraBold".
    expect(fonts.size, path).toBeGreaterThan(0);
    expect(
      [...fonts].filter((name) => !name.startsWith('LINE Seed JP')),
      path,
    ).toEqual([]);
  }
});

test('project dialogs open from and clear the URL hash', async ({ page }) => {
  await page.goto('/#memo-explorer');
  await expect(page.getByRole('dialog')).toContainText('Memo Explorer');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page).toHaveURL(/\/$/);
  await page
    .getByRole('button', { name: '関連作品「Mini Brain」を見る' })
    .click();
  await expect(page.getByRole('dialog')).toContainText('Mini Brain');
  await expect(page).toHaveURL(/\/#mini-brain$/);
  await page.goto('/#apple-fm-chatui');
  await expect(page.getByRole('dialog')).toContainText('Local FM Chat');
  await expect(
    page.getByRole('dialog').getByRole('link', { name: /VSIX/ }),
  ).toHaveAttribute(
    'href',
    'https://github.com/handism/apple-fm-chatui/releases/latest',
  );
});

test('the back button closes a dialog opened from the page', async ({
  page,
}) => {
  await page.goto('/');
  const dialog = page.getByRole('dialog');
  await page.getByRole('button', { name: 'Sauna Ittaの詳細を見る' }).click();
  await expect(dialog).toContainText('Sauna Itta');
  await expect(page).toHaveURL(/\/#sauna-itta$/);
  await page.goBack();
  await expect(dialog).toHaveCount(0);
  await expect(page).toHaveURL(/\/$/);
  await page.goForward();
  await expect(dialog).toContainText('Sauna Itta');
  // Closing in the page steps back over the entry, so back leaves no dialog behind.
  await page.getByRole('button', { name: '詳細を閉じる' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole('button', { name: 'Mini Brainの詳細を見る' }).click();
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/\/$/);
  await expect(
    page.getByRole('button', { name: 'Mini Brainの詳細を見る' }),
  ).toBeFocused();
  expect(await page.evaluate(() => history.state)).toBeNull();
});

test('filters, details and keyboard focus', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('button', { name: 'AI', exact: true }).click();
  await expect(page.locator('.project:visible')).toHaveCount(2);
  await expect(page.locator('.result-count')).toHaveText('2件');
  const open = page.getByRole('button', { name: 'Mini Brainの詳細を見る' });
  await open.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(
    page.getByRole('dialog').getByRole('link', { name: /APK/ }),
  ).toHaveAttribute(
    'href',
    'https://github.com/handism/mini-brain/releases/latest',
  );
  await expect(
    page.getByRole('dialog').getByRole('link', { name: /GitHub/ }),
  ).toHaveAttribute('href', 'https://github.com/handism/mini-brain');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(open).toBeFocused();
  await page.getByRole('button', { name: /^すべて/ }).click();
  await expect(page.locator('.project:visible')).toHaveCount(5);
  // The label stays fixed; only the pressed state changes.
  const motion = page.getByRole('button', { name: '動きを停止', exact: true });
  await expect(motion).toHaveAttribute('aria-pressed', 'false');
  await motion.click();
  await expect(page.locator('body')).toHaveClass(/motion-paused/);
  await expect(motion).toHaveAttribute('aria-pressed', 'true');
  await motion.click();
  await expect(page.locator('body')).not.toHaveClass(/motion-paused/);
  await expect(motion).toHaveAttribute('aria-pressed', 'false');
  expect(errors).toEqual([]);
});

test('no horizontal scrolling at common phone widths', async ({ page }) => {
  await page.goto('/');
  for (const width of [320, 360, 375, 390, 414, 430]) {
    await page.setViewportSize({ width, height: 812 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `${width}px wide`,
    ).toBe(true);
  }
});

test('narrow viewport and reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.motion-toggle')).toBeDisabled();
  await expect(page.locator('body')).toHaveClass(/motion-paused/);
  await expect(page.locator('.hero .clock-hand')).toHaveCSS(
    'animation-name',
    'none',
  );
  await page
    .getByRole('button', { name: 'Sauna Simulatorの詳細を見る' })
    .click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: '詳細を閉じる' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('.motion-toggle')).toBeInViewport();
});

test('the footer link returns to the very top with the header', async ({
  page,
  browserName,
}) => {
  await page.goto('/');
  const footerLink = page.getByRole('link', { name: 'ページ上部へ' });
  await footerLink.scrollIntoViewIfNeeded();
  await footerLink.click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(page.locator('.site-header')).toBeInViewport();
  // The next Tab starts from the header, so the wordmark comes first.
  // On macOS, Safari moves to links with Option+Tab unless set otherwise.
  const safariOnMac = browserName === 'webkit' && process.platform === 'darwin';
  await page.keyboard.press(safariOnMac ? 'Alt+Tab' : 'Tab');
  await expect(page.locator('.wordmark')).toBeFocused();
});

test('removed design studies are not published', async ({ page }) => {
  for (const path of ['/concepts/', '/lab/', '/editorial/', '/gallery/']) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
  }
});

test('a malformed URL hash does not break the page', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  for (const hash of ['/#%', '/#%E3%81']) {
    await page.goto(hash);
    await expect(page.locator('h1')).toContainText('自分で作る');
    await expect(page.getByRole('dialog')).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});

test('the "more" shortcut is a mouse-only span, not a focusable control', async ({
  page,
}) => {
  await page.goto('/');
  const more = page.locator('.project-more').first();
  await expect(more).toHaveJSProperty('tagName', 'SPAN');
  await expect(more).toHaveAttribute('aria-hidden', 'true');
  await more.click();
  await expect(page.getByRole('dialog')).toContainText('Sauna Simulator');
});

test('the sitemap lists the top page only and robots points to it', async ({
  request,
}) => {
  const robots = await request.get('/robots.txt');
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain(
    'Sitemap: https://handism.github.io/sitemap-index.xml',
  );
  const index = await request.get('/sitemap-index.xml');
  expect(index.status()).toBe(200);
  const sitemapUrl = (await index.text()).match(/<loc>([^<]+)<\/loc>/)?.[1];
  expect(sitemapUrl).toBeTruthy();
  const sitemap = await request.get(new URL(sitemapUrl!).pathname);
  expect(sitemap.status()).toBe(200);
  const body = await sitemap.text();
  expect(body).toContain('<loc>https://handism.github.io/</loc>');
  expect(body).not.toContain('/404/');
});

test('the 404 page leads back to the top page', async ({ page }) => {
  await page.goto('/no-such-page/');
  await expect(
    page.getByRole('heading', { level: 1, name: /見つかりません/ }),
  ).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    'content',
    'noindex',
  );
  await page.getByRole('link', { name: 'トップページへ戻る' }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('#work')).toBeVisible();
});
