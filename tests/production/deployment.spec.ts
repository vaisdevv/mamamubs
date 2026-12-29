import { expect, test } from '@playwright/test';
import { paths } from '../../src/contracts';

test('the production build serves the public site without credentials', async ({ request }) => {
  for (const path of paths) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    expect(await response.text()).toContain('data-gate="false"');
    expect(response.headers()['set-cookie']).toBeUndefined();
  }
  for (const url of ['/api/state', '/api/state?team=1']) {
    const response = await request.get(url, { headers: { cookie: 'staff=invalid' } });
    expect(response.status()).toBe(200);
    expect(response.headers()['set-cookie']).toBeUndefined();
    const state = await response.json();
    expect(state).toMatchObject({
      publicOnly: true,
      writable: false,
      csrf: '',
      season: 'pre-campaign',
      local: false,
      preview: false,
      contacts: false,
      items: [],
      posts: [],
    });
    expect(state.team).toBeUndefined();
  }
  expect(await (await request.get('/api/room')).json()).toEqual({ chat: false, messages: [], live: null });
  for (const url of ['/api/action', '/api/live']) {
    const response = await request.post(url, { data: { action: 'fixture', role: 'manager' } });
    expect(response.status()).toBe(503);
    expect(response.headers()['set-cookie']).toBeUndefined();
  }
});

test('the real browser can explore pages, take the quiz and play without a backend', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (res) => {
    if (res.status() >= 400) errors.push(res.url());
  });
  await page.goto('/');
  await expect(page.locator('main h1').first()).toBeVisible();
  await page.goto('/quiz');
  await page.getByRole('button', { name: 'Very important' }).click();
  await expect(page.getByText('Question 2 of 10')).toBeVisible();
  await page.goto('/chat');
  await expect(page.getByText('Chat is paused.')).toBeVisible();
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Campus pairs' })).toBeVisible();
  await page.goto('/staff');
  await expect(page.getByText('Staff sign-in is temporarily unavailable.')).toBeVisible();
  await expect(page.locator('main input')).toHaveCount(0);
  expect(errors).toEqual([]);
});
