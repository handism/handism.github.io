import { test, expect, type Page } from '@playwright/test';
import process from 'node:process';
import { splitProse } from '../src/utils/lines';

/** Messages of the script errors on the page from now on. */
const collectErrors = (page: Page) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
};

/** Shows every dialog at once, so that closed ones are laid out too. */
const layOutDialogs = (page: Page) =>
  page.evaluate(() =>
    document
      .querySelectorAll('dialog')
      .forEach((dialog) => dialog.setAttribute('open', '')),
  );

/** Whether the page is no wider than the screen. */
const fitsWidth = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

test('homepage loads with a working filter and dialog', async ({ page }) => {
  const errors = collectErrors(page);
  const response = await page.goto('/');
  expect(response?.status()).toBe(200);
  await expect(page.locator('h1')).toHaveText('handism');
  await expect(page.locator('#work h2')).toHaveText('作ったもの');
  await expect(
    page.getByRole('button', { name: 'Web', exact: true }),
  ).toContainText('3');
  await page.getByRole('button', { name: '開発ツール', exact: true }).click();
  // Local FM Chat belongs to both AI and the developer tools.
  await expect(page.locator('.project:visible h3')).toHaveText([
    'Memo Explorer',
    'Local FM Chat',
  ]);
  await page.getByRole('button', { name: 'Memo Explorerの詳細を見る' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 375, height: 812 });
  expect(await fitsWidth(page)).toBe(true);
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
        (font) => font.family.includes('Murecho') && font.status === 'loaded',
      ),
    ),
  ).toBe(true);
  expect([...externalHosts]).toEqual([]);
  await expect(page.locator('link[rel="preload"][as="font"]')).toHaveCount(1);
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
    await layOutDialogs(page);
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
    expect(fonts.size, path).toBeGreaterThan(0);
    expect(
      [...fonts].filter((name) => !name.startsWith('Murecho')),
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
  await page.getByRole('button', { name: 'Mini Brain', exact: true }).click();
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
  const errors = collectErrors(page);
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
  await expect(page.locator('.project:visible')).toHaveCount(6);
  expect(errors).toEqual([]);
});

test('every project named in the skills opens its own details', async ({
  page,
}) => {
  await page.goto('/');
  const links = page.locator('.expertise button');
  const titles = [
    'Sauna Simulator',
    'Sauna Itta',
    'Mini Brain',
    'Memo Explorer',
    'Local FM Chat',
    'Sauna Itta',
  ];
  await expect(links).toHaveText(titles);
  for (const [i, title] of titles.entries()) {
    await links.nth(i).click();
    await expect(page.getByRole('dialog', { name: title })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(links.nth(i)).toBeFocused();
  }
});

test('dialogs keep the title in view and show the whole screenshot', async ({
  page,
}) => {
  for (const height of [700, 900]) {
    await page.setViewportSize({ width: 1440, height });
    await page.goto('/');
    await page.getByRole('button', { name: 'Ouchi Saunaの詳細を見る' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.locator('img')).toHaveCSS('object-fit', 'contain');
    // The summary is visible below the picture without scrolling.
    await expect(dialog.locator('.project-ja')).toBeInViewport({ ratio: 1 });
    await dialog.evaluate((element) =>
      element.scrollTo(0, element.scrollHeight),
    );
    await expect(
      dialog.getByRole('heading', { name: 'Ouchi Sauna' }),
    ).toBeInViewport({ ratio: 1 });
  }
});

test('the numbered part names fit in one row beside the text', async ({
  page,
}) => {
  await page.goto('/');
  for (const width of [901, 1024, 1167]) {
    await page.setViewportSize({ width, height: 768 });
    const tops = await page
      .locator('.names li')
      .evaluateAll((items) =>
        items.map((item) => item.getBoundingClientRect().top),
      );
    expect(tops).toHaveLength(5);
    expect(new Set(tops).size, `${width}px`).toBe(1);
    expect(await fitsWidth(page), `${width}px`).toBe(true);
  }
});

test('no horizontal scrolling at common phone widths', async ({ page }) => {
  await page.goto('/');
  for (const width of [320, 360, 375, 390, 414, 430]) {
    await page.setViewportSize({ width, height: 812 });
    expect(await fitsWidth(page), `${width}px wide`).toBe(true);
  }
});

test('body text marks the pieces that must not be split', () => {
  // The browser test below only sees pieces that are already marked, so it
  // would still pass if a name were no longer marked at all.
  const kept = (text: string) => {
    const pieces = splitProse(text);
    expect(pieces.join('')).toBe(text);
    return pieces.filter((_, i) => i % 2);
  };
  // Names with a space, and the last few words of the sentence.
  expect(kept('VS Codeで書き、GitHub Actionsで確認しています。')).toEqual([
    'VS Code',
    'GitHub Actions',
    '確認しています。',
  ]);
  // Katakana words up to five characters; longer ones may be split.
  expect(kept('サウナのアプリケーションとブラウザを、水風呂の後に')).toEqual([
    'サウナ',
    'ブラウザ',
    '水風呂',
  ]);
  // Without a good place to start, the last five characters stay together.
  expect(kept('とてもおもしろいです。')).toEqual(['しろいです。']);
  // Every sentence of a paragraph, not only the last one.
  expect(
    kept('寒い日のためのサウナです。別の拡張機能にしました。次も作ります。'),
  ).toEqual(['サウナです。', 'にしました。', '次も作ります。']);
});

test('phrases and names stay on one line', async ({ page }) => {
  for (const path of ['/', '/no-such-page/']) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    await layOutDialogs(page);
    for (const width of [320, 375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 812 });
      const { count, broken } = await page.evaluate(() => {
        const pieces = [...document.querySelectorAll('.keep')];
        return {
          count: pieces.length,
          // Split over lines, or wider than the block it is in.
          broken: pieces
            .filter((piece) => {
              const block = piece.closest('p, h2, figcaption')!;
              return (
                piece.getClientRects().length > 1 ||
                piece.getBoundingClientRect().right >
                  block.getBoundingClientRect().right + 1
              );
            })
            .map((piece) => piece.textContent),
        };
      });
      expect(count).toBeGreaterThan(0);
      expect(broken, `${path} at ${width}px`).toEqual([]);
    }
  }
});

test('narrow viewport and reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const selector of ['#cutter', '#opening', '.draw', '.names']) {
    await expect(page.locator(selector)).toHaveCSS('animation-name', 'none');
  }
  await page
    .getByRole('button', { name: 'Sauna Simulatorの詳細を見る' })
    .click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: '詳細を閉じる' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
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
  await expect(page.locator('.wordmark a')).toBeFocused();
});

test('removed design studies are not published', async ({ page }) => {
  for (const path of [
    '/concepts/',
    '/lab/',
    '/editorial/',
    '/gallery/',
    '/cutaway/',
    '/orange-cut/',
  ]) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
  }
});

test('a malformed URL hash does not break the page', async ({ page }) => {
  const errors = collectErrors(page);
  for (const hash of ['/#%', '/#%E3%81']) {
    await page.goto(hash);
    await expect(page.locator('h1')).toHaveText('handism');
    await expect(page.getByRole('dialog')).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});

test('the picture and title open the dialog and focus returns to the button', async ({
  page,
}) => {
  await page.goto('/');
  const project = page.locator('.project').first();
  for (const shortcut of ['.picture', 'h3 span']) {
    await project.locator(shortcut).click();
    await expect(page.getByRole('dialog')).toContainText('Ouchi Sauna');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(
      page.getByRole('button', { name: 'Ouchi Saunaの詳細を見る' }),
    ).toBeFocused();
  }
});

test('selecting text past the edge keeps the dialog open', async ({ page }) => {
  await page.goto('/#mini-brain');
  const dialog = page.getByRole('dialog');
  const text = dialog.locator('.dialog-copy p').nth(2);
  await text.scrollIntoViewIfNeeded();
  const box = (await text.boundingBox())!;
  const y = box.y + 15;
  await page.mouse.move(box.x + 200, y);
  await page.mouse.down();
  await page.mouse.move(10, y, { steps: 5 });
  await page.mouse.up();
  await expect(dialog).toBeVisible();
  // A click that starts on the backdrop still closes it.
  await page.mouse.click(10, y);
  await expect(dialog).toHaveCount(0);
});

test('buttons and the chosen filter stand out in high contrast themes', async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'WebKit has no forced colors');
  await page.emulateMedia({ forcedColors: 'active' });
  await page.goto('/');
  await expect(page.locator('.button').first()).toHaveCSS(
    'border-top-width',
    '2px',
  );
  const background = (name: string) =>
    page
      .getByRole('button', { name, exact: true })
      .evaluate((button) => getComputedStyle(button).backgroundColor);
  expect(await background('すべて')).not.toBe(await background('Web'));
});

test('the slider moves the cut and hides the names behind the wall', async ({
  page,
}) => {
  await page.goto('/');
  const slider = page.getByRole('slider', { name: '小屋を切る位置を動かす' });
  const cutter = page.locator('#cutter');
  const opening = page.locator('#opening');
  await expect(cutter).toHaveAttribute('width', '2592');
  await expect(opening).toHaveAttribute('x', '591');
  await expect(slider).toHaveAttribute('aria-valuetext', 'サウナ室、18%');
  await expect(page.locator('.names li').first()).toBeVisible();
  await slider.focus();
  await page.keyboard.press('End');
  await expect(cutter).toHaveAttribute('width', '3136');
  await expect(opening).toHaveAttribute('x', '1135');
  await expect(slider).toHaveAttribute('aria-valuetext', '外のデッキ、100%');
  await expect(page.locator('.names li').first()).toBeHidden();
  await page.keyboard.press('Home');
  await expect(cutter).toHaveAttribute('width', '2470');
  await expect(slider).toHaveAttribute('aria-valuetext', '更衣室、0%');
  await expect(page.locator('.names li').first()).toBeVisible();
});

test('the hut is cut right below the slider', async ({ page }) => {
  await page.goto('/');
  const slider = page.locator('#cut-position');
  for (const width of [901, 1024, 1168, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    for (const position of [470, 592, 800, 1136]) {
      await slider.fill(String(position));
      const { thumb, line, cut } = await slider.evaluate((element) => {
        const input = element as HTMLInputElement;
        const { left, width } = input.getBoundingClientRect();
        const [value, min, max] = [input.value, input.min, input.max].map(
          Number,
        );
        const svg = document.querySelector('.sauna')!.getBoundingClientRect();
        const guide = document.querySelector<SVGPathElement>('#guide')!;
        return {
          // The thumb is 16px wide and stays inside the slider.
          thumb: left + 8 + ((value - min) / (max - min)) * (width - 16),
          line: guide.getBoundingClientRect().left,
          cut: svg.left + (value * svg.width) / 1120,
        };
      });
      expect(Math.abs(thumb - cut), `${position}, ${width}px`).toBeLessThan(1);
      expect(Math.abs(line - cut), `${position}, ${width}px`).toBeLessThan(2);
    }
    expect(await fitsWidth(page), `${width}px`).toBe(true);
  }
});

test('the slider on phones skips the part outside the screen', async ({
  page,
}) => {
  await page.goto('/');
  const slider = page.locator('#cut-position');
  await slider.fill('470');
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(slider).toHaveAttribute('min', '560');
  await expect(slider).toHaveValue('560');
  await expect(page.locator('#cutter')).toHaveAttribute('width', '2560');
  // The line has no width, which toBeVisible() would take for hidden.
  await expect(page.locator('#guide')).toHaveCSS('display', 'none');
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(slider).toHaveAttribute('min', '470');
  await expect(page.locator('#guide')).not.toHaveCSS('display', 'none');
});

test('phones keep the filters and the actions of a project in one row', async ({
  page,
}) => {
  await page.goto('/');
  for (const width of [360, 375, 430]) {
    await page.setViewportSize({ width, height: 812 });
    const rows = await page.evaluate(() =>
      [...document.querySelectorAll('.filters, .project .actions')].map(
        (row) => {
          const centers = [...row.children].map((item) => {
            const { top, height } = item.getBoundingClientRect();
            return top + height / 2;
          });
          return Math.max(...centers) - Math.min(...centers);
        },
      ),
    );
    expect(rows.length).toBeGreaterThan(1);
    expect(Math.max(...rows), `${width}px`).toBeLessThan(2);
  }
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

test('phones show the hut and slider without the part names', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('.sauna')).toBeVisible();
  await expect(
    page.getByRole('slider', { name: '小屋を切る位置を動かす' }),
  ).toBeVisible();
  await expect(page.locator('.names')).toBeHidden();
  await expect(page.locator('.leads')).toBeHidden();
  await expect(page.locator('.temperature-note')).toBeHidden();
  expect(await page.locator('.hut-note').innerText()).toBe(
    '図の小屋は架空のものです。',
  );
  await page.setViewportSize({ width: 768, height: 1024 });
  await expect(page.locator('.names')).toBeVisible();
  await expect(page.locator('.leads')).toBeVisible();
});
