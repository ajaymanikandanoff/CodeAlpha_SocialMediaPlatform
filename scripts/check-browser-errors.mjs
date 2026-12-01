import { chromium } from 'playwright-core';

const BASE = 'http://localhost:4000';
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 960 } });
const page = await context.newPage();
const errors = [];
page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
page.on('pageerror', (error) => errors.push(String(error)));
page.on('requestfailed', (request) => errors.push(`Request failed: ${request.url()} ${request.failure()?.errorText}`));

await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
await page.getByLabel('Email address').fill('demo@verve.app');
await page.getByLabel('Password', { exact: true }).fill('Password123!');
await page.getByRole('button', { name: 'Sign in' }).click();
await page.waitForURL('**/feed');
await page.getByText('Good to see you, Alex.').waitFor();
await page.waitForTimeout(1200);
for (const route of ['/explore', '/profile/mayac', '/notifications', '/bookmarks', '/search?q=design', '/settings', '/create', '/hashtag/design', '/settings/edit-profile']) {
  await page.goto(`${BASE}${route}`, { waitUntil: 'domcontentloaded', timeout: 20000 }).catch(async () => {
    // Protected pages may redirect before `networkidle`; DOM load is sufficient.
  });
  await page.waitForTimeout(700);
}

console.log(JSON.stringify({ errorCount: errors.length, errors }, null, 2));
await browser.close();
