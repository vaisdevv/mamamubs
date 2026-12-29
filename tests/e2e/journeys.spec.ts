import { test, expect, type Page } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
import { seasons, paths } from '../../src/contracts';

const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true });
const team = async (p: Page, role = 'Manager') => {
  await p.goto('/staff');
  await button(p, role).click();
  await expect(button(p, 'Sign out')).toBeVisible();
};
async function audit(p: Page) {
  const issues = (
    await new AxeBuilder({ page: p })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
  ).violations;
  expect(issues.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
  expect(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}
test('phone routes and axe', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  for (const path of paths) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await audit(page);
  }
  expect(errors).toEqual([]);
});
test('preferences, source greeting, offline draft and retry', async ({ page, context }) => {
  await page.goto('/voice?src=canteen');
  await expect(page.getByText('Welcome from the canteen.')).toBeVisible();
  await page.getByLabel('Menu and accessibility').click();
  await page.getByLabel('Dark mode').check();
  await page.getByLabel('Larger text').check();
  await page.getByLabel('Low data').check();
  await page.keyboard.press('Escape');
  await audit(page);
  const field = page.getByRole('textbox');
  await field.fill('Sample connection report');
  await context.setOffline(true);
  await expect(button(page, 'Retry')).toBeVisible();
  await context.setOffline(false);
  await expect(button(page, 'Retry')).toHaveCount(0);
  await expect(field).toHaveValue('Sample connection report');
  await page.goto('/agenda?topic=1');
  await expect(page.getByRole('heading', { name: 'Canteen prices' })).toBeVisible();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await audit(page);
});
test('interest quiz and sharing without a score', async ({ page }) => {
  await page.goto('/');
  await page.getByText('Take the quiz').click();
  for (let i = 0; i < 10; i++) await button(page, 'Very important').click();
  await expect(page.getByRole('heading', { name: 'Your interests' })).toBeFocused();
  await expect(page.locator('main')).not.toContainText(/agree on|match score/i);
  await expect(page.locator('.topic-route a')).toHaveCount(4);
  await expect(button(page, 'Send interest')).toBeDisabled();
  await page.getByLabel('Which interest would you like to send?').selectOption('Canteen prices');
  await expect(button(page, 'Send interest · Canteen prices')).toBeEnabled();
  const sent = page.waitForRequest(
    (r) => r.url().endsWith('/api/action') && r.postDataJSON()?.action === 'interest',
  );
  await page.getByRole('button', { name: /Send interest/ }).click();
  expect((await sent).postDataJSON()).toEqual({
    action: 'interest',
    topic: 'Canteen prices',
    key: expect.any(String),
  });
  await expect(button(page, 'Interest shared')).toBeVisible();
  await button(page, 'Share').click();
  await expect(page.getByLabel('Public link')).toHaveValue(/\/quiz$/);
});
test('quiz progress follows Back and a priorities poster downloads locally', async ({ page }) => {
  const posts: string[] = [];
  page.on('request', (request) => {
    if (request.method() === 'POST') posts.push(request.url());
  });
  await page.goto('/quiz');
  const progress = page.getByRole('progressbar', { name: 'Quiz progress' });
  await expect(progress).toHaveAttribute('aria-valuenow', '0');
  await button(page, 'Very important').click();
  await expect(progress).toHaveAttribute('aria-valuenow', '1');
  await button(page, 'Back').click();
  await expect(progress).toHaveAttribute('aria-valuenow', '0');
  for (let i = 0; i < 10; i++) {
    await button(page, [0, 1, 6, 9].includes(i) ? 'Very important' : 'Not a priority').click();
  }
  await page.getByText('Preview my priorities poster').click();
  const poster = page.getByRole('img', { name: 'My campus priorities — Wi-Fi and data, Campus updates' });
  await expect(poster).toBeVisible();
  await expect(poster).toHaveJSProperty('naturalWidth', 1080);
  await expect(poster).toHaveJSProperty('naturalHeight', 1920);
  await audit(page);
  const download = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Save PNG' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('my-campus-priorities.png');
  expect(await file.failure()).toBeNull();
  await page.getByText('Close poster').click();
  await expect(poster).toHaveCount(0);
  expect(posts).toEqual([]);
});
test('topic links, filter history and the question form keep the student’s selection', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /In the lunch queue/ }).click();
  await expect(page.getByRole('heading', { name: 'Canteen prices' })).toBeVisible();
  await button(page, 'Wi-Fi and data').click();
  await expect(page).toHaveURL(/agenda\?topic=0$/);
  await page.goBack();
  await expect(button(page, 'Canteen prices')).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('link', { name: 'Ask Hadilah' }).click();
  await expect(page.getByRole('combobox', { name: 'Topic', exact: true })).toHaveValue('1');
  const field = page.getByRole('textbox');
  await field.fill('Hi');
  await button(page, 'Send for review').click();
  await expect(field).toBeFocused();
  await expect(field).toHaveValue('Hi');
  await expect(page.getByRole('alert')).toHaveText('Enter at least three characters.');
  await field.fill('Sample question about prices');
  await expect(field).toHaveAttribute('aria-invalid', 'false');
});
test('keyboard quiz supports back, no preference and restart without a submission', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const posts: string[] = [];
  page.on('request', (r) => {
    if (r.method() === 'POST') posts.push(r.url());
  });
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByText('Skip to content')).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(page.getByText('Take the quiz')).toBeFocused();
  await page.keyboard.press('Enter');
  await button(page, 'Somewhat important').press('Enter');
  await button(page, 'Back').press('Enter');
  for (let i = 1; i <= 10; i++) {
    await expect(page.getByText('Question ' + i + ' of 10')).toBeVisible();
    await expect(page.locator('h1')).toBeFocused();
    for (let j = 0; j < 3; j++) await page.keyboard.press('Tab');
    await expect(button(page, 'Not a priority')).toBeFocused();
    await page.keyboard.press('Enter');
  }
  await expect(page.getByText(/No strong preference/)).toBeVisible();
  await expect(page.getByText('Preview my priorities poster')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Send interest/ })).toHaveCount(0);
  await button(page, 'Start over').press('Enter');
  await expect(page.getByText('Question 1 of 10')).toBeVisible();
  expect(posts).toEqual([]);
});
test('moderation, anonymous and private questions, publication and withdrawal', async ({ browser, page }) => {
  await page.goto('/voice?tab=ask');
  const text = 'Sample question about access';
  await page.getByRole('textbox').fill(text);
  await button(page, 'Send for review').click();
  await expect(page.getByText('Sent for review', { exact: true }).first()).toBeVisible();
  await button(page, 'Send another').click();
  await page.getByRole('textbox').fill('Sample private question');
  await page.getByLabel('Send privately to the team').check();
  await button(page, 'Send for review').click();
  await expect(button(page, 'Send another')).toBeVisible();
  await page.reload();
  await expect(page.locator('main')).not.toContainText(text);
  const staff = await browser.newPage({
    baseURL: 'http://127.0.0.1:3171',
    viewport: { width: 360, height: 800 },
  });
  await team(staff, 'Publicity');
  await expect(button(staff, 'People')).toHaveCount(0);
  await button(staff, 'Inbox').click();
  await expect(
    staff.locator('article').filter({ hasText: 'Sample private question' }).getByText('Approve'),
  ).toHaveCount(0);
  await staff.getByLabel('Reviewed response').fill('Sample reviewed answer');
  await button(staff, 'Approve').click();
  await expect(button(staff, 'Remove from public')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Sample reviewed answer')).toBeVisible();
  await expect(page.locator('main')).not.toContainText('Sample private');
  await page.getByRole('button', { name: /Upvote/ }).click();
  await expect(page.getByRole('button', { name: 'Upvoted 1' })).toBeVisible();
  await button(staff, 'Remove from public').click();
  await expect(button(staff, 'Remove from public')).toHaveCount(0);
  await button(staff, 'Publish').click();
  await expect(button(staff, 'Save settings')).toHaveCount(0);
  await staff.getByLabel('Title').fill('Sample entry');
  await staff.getByLabel('Text', { exact: true }).fill('Sample journal text');
  await staff.getByRole('checkbox').check();
  await button(staff, 'Publish update').click();
  await expect(button(staff, 'Withdraw')).toBeVisible();
  await page.goto('/meet');
  await expect(page.getByText('Sample entry')).toBeVisible();
  await button(staff, 'Withdraw').click();
  await expect(button(staff, 'Withdraw')).toHaveCount(0);
  await page.goto('/');
  await expect(page.locator('main')).not.toContainText('Sample entry');
  await staff.close();
});
for (const [i, season] of seasons.entries())
  test('visitor, local supporter and manager in ' + season, async ({ page, browser }) => {
    await team(page);
    await button(page, 'Publish').click();
    await page.getByLabel('Site season').selectOption(season);
    await button(page, 'Save settings').click();
    await expect(page.getByRole('status')).toHaveText('Saved.');
    const visitor = await browser.newPage({
      baseURL: 'http://127.0.0.1:3171',
      viewport: { width: 360, height: 800 },
    });
    await visitor.goto('/');
    if (season === 'after') await expect(visitor.getByText('Take the quiz')).toHaveCount(0);
    else await expect(visitor.getByText('Take the quiz')).toBeVisible();
    await visitor.goto('/join');
    await visitor.getByLabel('Sample name').fill('Sample Student ' + i);
    await visitor.getByLabel('Sample phone').fill('+1202555010' + i);
    await visitor.getByLabel('I am at least 18.').check();
    await visitor.getByLabel(/I agree/).check();
    await button(visitor, 'Register').click();
    await expect(button(visitor, 'Registered')).toBeVisible();
    await visitor.close();
    await button(page, 'People').click();
    await button(page, 'Refresh').click();
    await expect(page.getByText('Sample Student ' + i, { exact: false })).toBeVisible();
    await button(page, 'Results').click();
    await audit(page);
    await button(page, 'Sign out').click();
    await expect(button(page, 'Manager')).toBeVisible();
  });
test('preview protection, switcher and feedback on a phone', async ({ page }) => {
  const url = 'http://127.0.0.1:3172';
  const r = await page.goto(url + '/agenda');
  expect(r?.headers()['x-robots-tag']).toContain('noindex');
  await expect(page.getByText('Private preview')).toBeVisible();
  await expect(page.getByText('Canteen prices')).toHaveCount(0);
  await page.getByLabel('Access code').fill(process.env.PREVIEW_CODE!);
  await button(page, 'Open preview').click();
  await expect(page.getByText('Preview, sample content')).toBeVisible();
  for (const season of seasons) {
    await page.getByLabel('Preview season').selectOption(season);
    await expect(page.getByRole('status')).toHaveText('Saved.');
    await expect(page.getByLabel('Preview season')).toHaveValue(season);
  }
  await button(page, 'Feedback').click();
  await page.getByLabel('Comment').fill('Sample review note');
  await button(page, 'Send feedback').click();
  await expect(page.getByRole('status')).toHaveText('Thank you for your feedback.');
  await audit(page);
  await page.goto(url + '/staff');
  await button(page, 'Candidate').click();
  await button(page, 'Inbox').click();
  await expect(page.getByText('Feedback · /agenda · after')).toBeVisible();
  await expect(page.getByText('Sample review note')).toBeVisible();
});

test('optional review activities and season ceilings', async ({ page }) => {
  const base = 'http://127.0.0.1:3172';
  await page.goto(base + '/events');
  await page.getByLabel('Access code').fill(process.env.PREVIEW_CODE!);
  await button(page, 'Open preview').click();
  await button(page, 'Map view').click();
  await expect(page.getByRole('img', { name: 'Sample venue plan' })).toBeVisible();
  await page.goto(base + '/voice?tab=play');
  await button(page, 'Business Administration').click();
  await expect(page.getByText(/Correct · Business Administration/)).toBeVisible();
  await page.getByRole('button', { name: /Wi-Fi and data · 0/ }).click();
  await expect(page.getByRole('button', { name: /Wi-Fi and data · 1/ })).toBeVisible();
  await page.goto(base + '/kit');
  await expect(page.getByLabel('Choose a photo')).toBeVisible();
  await page.getByLabel('Preview season').selectOption('polling-week');
  await expect(page.getByRole('status').last()).toHaveText('Saved.');
  await page.goto(base + '/vote-day');
  await expect(page.getByText('Sample checklist')).toBeVisible();
  await page.getByLabel('Preview season').selectOption('after');
  await expect(page.getByText('Sample checklist')).toHaveCount(0);
  await page.goto(base + '/quiz');
  await expect(page.getByText('Quiz closed')).toBeVisible();
});
