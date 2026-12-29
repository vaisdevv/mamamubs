import { test, expect, type Page } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
import { statSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
test.use({
  launchOptions: {
    args: [
      '--use-fake-device-for-media-stream',
      '--use-fake-ui-for-media-stream',
      '--autoplay-policy=no-user-gesture-required',
    ],
  },
});
const baseURL = 'http://127.0.0.1:3171';
const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true });
async function authenticate(p: Page, role: string) {
  await p.goto('/staff');
  await button(p, role).click();
  await expect(button(p, 'Sign out')).toBeVisible();
}
async function clean(p: Page) {
  expect(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const issues = (
    await new AxeBuilder({ page: p })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
  ).violations;
  expect(issues.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
}
test('guest chat, referenced question, moderation, reactions and removal', async ({ page, browser }) => {
  await page.goto('/chat?ref=%2Fagenda%3Ftopic%3D0');
  await button(page, 'Enter as a guest').click();
  await expect(page.getByLabel('Link to a page or post')).toHaveValue('/agenda?topic=0');
  await button(page, 'Add emoji').click();
  await expect(page.locator('.stickers svg[data-art]')).toHaveCount(12);
  await button(page, 'Heart hands').click();
  await expect(page.locator('#chat-body')).toHaveValue('🫶');
  await page.locator('.composer').getByRole('button', { name: 'Q&A' }).click();
  await page.locator('#chat-body').fill('Where can we study together? 🫶');
  await button(page, 'Send to chat').click();
  await expect(page.getByRole('status')).toHaveText('Sent for review.');
  const staff = await browser.newPage({ baseURL, viewport: { width: 360, height: 800 } });
  const read = async () => await (await page.request.get('/api/room')).text();
  expect(await read()).not.toContain('study together');
  await authenticate(staff, 'Publicity');
  await expect(button(staff, 'Live studio')).toHaveCount(0);
  await button(staff, 'Inbox').click();
  const card = staff.locator('article').filter({ hasText: 'study together' });
  await card.getByLabel('Reviewed response').fill('Check the discussion board.');
  await card.getByRole('button', { name: 'Approve' }).click();
  await expect(card.getByText('Remove from public')).toBeVisible();
  await button(page, 'Refresh chat').click();
  await expect(page.getByText('Where can we study together? 🫶')).toBeVisible();
  await expect(page.locator('.bubble a')).toHaveAttribute('href', '/agenda?topic=0');
  await expect(page.getByText('Check the discussion board.')).toBeVisible();
  await expect(page.locator('.bubble .reactions svg[data-art]')).toHaveCount(5);
  await clean(page);
  await button(page, 'Love 0').click();
  await expect(button(page, 'Love 0')).toHaveAttribute('aria-pressed', 'true');
  await button(page, 'Refresh chat').click();
  await expect(button(page, 'Love 1')).toBeVisible();
  const state = await page.request.get('/api/state');
  expect(await state.text()).not.toContain('study together');
  await card.getByText('Remove from public').click();
  await expect(card).toHaveCount(0);
  await button(page, 'Refresh chat').click();
  await expect(page.locator('.bubble')).toHaveCount(0);
  await staff.close();
});
test('optional data stays restricted and can be removed independently', async ({ page, browser }) => {
  await page.goto('/chat');
  await page.getByText('Add optional details').click();
  await page.getByLabel('Name', { exact: true }).fill('Sample Learner');
  await page.getByLabel('Course').fill('Business');
  await page.getByRole('combobox', { name: 'Year', exact: true }).selectOption('2');
  await page.getByLabel('Hostel or hall').fill('Test hall');
  await page.getByRole('textbox', { name: 'Phone', exact: true }).fill('+12025550198');
  await page.getByLabel('Email', { exact: true }).fill('visitor@example.invalid');
  await page.getByLabel('I am 18 or older.').check();
  await page.getByLabel(/I agree to the private/).check();
  await clean(page);
  await button(page, 'Save and enter').click();
  await expect(button(page, 'My details')).toBeVisible();
  for (const url of ['/api/state', '/api/room', '/api/state?team=1'])
    expect(await (await page.request.get(url)).text()).not.toContain('visitor@example.invalid');
  const staff = await browser.newPage({ baseURL });
  await authenticate(staff, 'Mobilisation');
  await expect(staff.getByText('visitor@example.invalid')).toBeVisible();
  await button(page, 'My details').click();
  await button(page, 'Remove my private details').click();
  await expect(page.getByRole('status')).toHaveText('Private details removed.');
  await button(staff, 'Refresh').click();
  await expect(staff.getByText('visitor@example.invalid')).toHaveCount(0);
  await staff.close();
});
test('guarded room, ETag, launch and privacy boundaries', async ({ request }) => {
  const privateHost = 'http://127.0.0.1:3172';
  expect((await request.get(privateHost + '/api/room')).status()).toBe(401);
  const state = await (await request.get('/api/state')).json();
  const headers = { origin: baseURL, 'x-csrf': state.csrf };
  const post = async (data: object) =>
    (await request.post('/api/action', { data: { key: randomUUID(), ...data }, headers })).status();
  expect(
    await post({
      action: 'chat',
      body: 'Visit this link',
      reference: 'https://example.invalid',
      question: false,
    }),
  ).toBe(400);
  expect(
    await post({ action: 'chat', body: 'Email visitor@example.invalid', reference: '', question: false }),
  ).toBe(400);
  expect(await post({ action: 'profile', details: { course: 'Test' } })).toBe(400);
  expect(await post({ action: 'react', id: randomUUID(), emoji: '🔥' })).toBe(404);
  expect(
    (await request.post('/api/live', { headers, data: { type: 'start', title: 'Test stream' } })).status(),
  ).toBe(401);
  expect(
    (
      await request.post('/api/live', {
        headers: { origin: baseURL },
        data: { type: 'start', title: 'Test stream' },
      })
    ).status(),
  ).toBe(403);
  const first = await request.get('/api/room');
  expect(
    (await request.get('/api/room', { headers: { 'If-None-Match': first.headers().etag } })).status(),
  ).toBe(304);
});
test('install menu, actual icons, offline fallback and safe cache', async ({ page, context }) => {
  await page.goto('/');
  await expect(page.locator('link[rel=manifest]')).toHaveAttribute('href', '/manifest.webmanifest');
  const manifest = await (await page.request.get('/manifest.webmanifest')).json();
  expect(manifest.display).toBe('standalone');
  for (const icon of manifest.icons) {
    const png = await (await page.request.get(icon.src)).body();
    expect(png.readUInt32BE(16) + 'x' + png.readUInt32BE(20)).toBe(icon.sizes);
  }
  await page.getByLabel('Menu and accessibility').click();
  await page.getByText('Add to home screen', { exact: true }).click();
  await expect(page.getByText(/On desktop use/)).toBeVisible();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.goto('/chat');
  await button(page, 'Play').click();
  await button(page, 'Card 1').click();
  await expect(page.locator('.flipped')).toHaveCount(1);
  await expect(page.locator('.flipped')).toHaveAccessibleName(
    /^Card 1 (Orange|Megaphone|Headphones|Campus bus|Graduation|Books)$/,
  );
  await expect(page.locator('.deck svg[data-art="Card back"]')).toHaveCount(11);
  await clean(page);
  await page.goto('/staff');
  const urls = await page.evaluate(async () =>
    Promise.all(
      (await caches.keys()).map(async (key) =>
        (await (await caches.open(key)).keys()).map((r) => new URL(r.url).pathname),
      ),
    ),
  );
  expect(urls.flat()).toContain('/offline.html');
  expect(urls.flat().every((p) => /\.(png|svg)$/.test(p) || p === '/offline.html')).toBe(true);
  await context.setOffline(true);
  await page.goto('/agenda');
  await expect(page.getByRole('heading', { name: 'Mama MUBS is offline' })).toBeVisible();
  await context.setOffline(false);
});
test.describe('broadcast rehearsal', () => {
  test('manager previews, goes live, receives video in a separate visitor session, records and stops', async ({
    page,
    browser,
  }) => {
    await authenticate(page, 'Manager');
    // Other season journeys deliberately leave the site in the after state.
    await button(page, 'Publish').click();
    await page.getByLabel('Site season').selectOption('after');
    await page.getByRole('checkbox', { name: 'Live', exact: true }).check();
    await button(page, 'Save settings').click();
    await expect(page.getByRole('status')).toHaveText('Saved.');
    await button(page, 'Live studio').click();
    await expect(page.getByText(/Enable Live in Publish/)).toBeVisible();
    await expect(button(page, 'Preview camera')).toHaveCount(0);
    await page.getByLabel('Site season').selectOption('campaign');
    await button(page, 'Save settings').click();
    await expect(button(page, 'Preview camera')).toBeVisible();
    await button(page, 'Preview camera').click();
    await page.getByLabel('Broadcast title').fill('Campus questions');
    await page.getByLabel('I have permission').check();
    await button(page, 'Go live').click();
    await expect(page.getByText('On air', { exact: true })).toBeVisible();
    const viewer = await browser.newPage({ baseURL, viewport: { width: 360, height: 800 } });
    await viewer.goto('/chat');
    await button(viewer, 'Watch live').click();
    await expect(button(viewer, 'Leave stream')).toBeVisible({ timeout: 22000 });
    await expect
      .poll(() => viewer.locator('video').evaluate((video) => (video as HTMLVideoElement).videoWidth))
      .toBeGreaterThan(0);
    await button(page, 'Record a clip').click();
    await expect(button(page, 'Finish recording')).toBeVisible();
    await expect
      .poll(() => viewer.locator('video').evaluate((video) => (video as HTMLVideoElement).currentTime))
      .toBeGreaterThan(1.5);
    await button(page, 'Finish recording').click();
    await expect(page.getByText('Save recording')).toBeVisible();
    const download = page.waitForEvent('download');
    await page.getByText('Save recording').click();
    expect(statSync(await (await download).path()).size).toBeGreaterThan(0);
    await button(page, 'End broadcast').click();
    await expect(button(page, 'Preview camera')).toBeVisible();
    await expect.poll(async () => (await (await viewer.request.get('/api/room')).json()).live).toBeNull();
    await button(viewer, 'Refresh chat').click();
    await expect(viewer.locator('video')).toHaveCount(0);
    await viewer.close();
  });
});
