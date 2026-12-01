import { chromium } from 'playwright-core';
import fs from 'node:fs/promises';
import path from 'node:path';

const BASE = process.env.BASE_URL || 'http://localhost:4000';
const OUT = path.resolve('docs/screenshots');
const CHROME = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

await fs.mkdir(OUT, { recursive: true });

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const results = [];

async function shot(page, name, options = {}) {
  const file = path.join(OUT, name);
  await page.screenshot({ path: file, ...options });
  results.push(name);
  console.log(`captured ${name}`);
}

async function login(page) {
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  await page.getByLabel('Email address').fill('demo@verve.app');
  await page.getByLabel('Password', { exact: true }).fill('Password123!');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL('**/feed', { timeout: 15000 });
  await page.getByText('Good to see you, Alex.').waitFor({ timeout: 15000 });
  await page.waitForLoadState('networkidle');
}

const desktop = await browser.newContext({
  viewport: { width: 1440, height: 960 },
  colorScheme: 'light',
  deviceScaleFactor: 1,
});
const page = await desktop.newPage();

await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
await page.getByRole('heading', { name: /Where ideas/ }).waitFor();
await shot(page, '01-landing.png', { fullPage: true });

await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
await shot(page, '02-login.png');

await page.goto(`${BASE}/register`, { waitUntil: 'networkidle' });
await shot(page, '03-register.png');

await login(page);
await page.waitForTimeout(5200);
await shot(page, '04-feed-light.png', { fullPage: true });
await shot(page, '05-feed-viewport.png');

// Explore
await page.goto(`${BASE}/explore`, { waitUntil: 'networkidle' });
await page.getByRole('heading', { name: 'Find your next favorite thing.' }).waitFor();
await page.waitForTimeout(400);
await shot(page, '06-explore.png', { fullPage: true });

// Profile
await page.goto(`${BASE}/profile/mayac`, { waitUntil: 'networkidle' });
await page.getByRole('heading', { name: 'Maya Chen' }).waitFor();
await page.waitForTimeout(500);
await shot(page, '07-profile.png', { fullPage: true });

// Edit profile
await page.goto(`${BASE}/settings/edit-profile`, { waitUntil: 'networkidle' });
await shot(page, '08-edit-profile.png');

// Create post page
await page.goto(`${BASE}/create`, { waitUntil: 'networkidle' });
await shot(page, '09-create-post.png');

// Composer modal
await page.goto(`${BASE}/feed`, { waitUntil: 'networkidle' });
await page.getByRole('button', { name: /Share something with your circle/ }).click();
await page.getByRole('heading', { name: 'Create a post' }).waitFor();
await page.waitForTimeout(600);
await shot(page, '10-composer-modal.png');
await page.getByRole('button', { name: 'Close dialog' }).click();

// Notifications
await page.goto(`${BASE}/notifications`, { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
await shot(page, '11-notifications.png');

// Bookmarks
await page.goto(`${BASE}/bookmarks`, { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
await shot(page, '12-bookmarks.png');

// Search
await page.goto(`${BASE}/search?q=design`, { waitUntil: 'networkidle' });
await page.waitForTimeout(700);
await shot(page, '13-search.png');

// Settings
await page.goto(`${BASE}/settings`, { waitUntil: 'networkidle' });
await shot(page, '14-settings.png');

// Hashtag
await page.goto(`${BASE}/hashtag/design`, { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
await shot(page, '15-hashtag.png');

// Post detail: use the first explore post ID.
const loginResponse = await fetch(`${BASE}/api/auth/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'demo@verve.app', password: 'Password123!' }),
});
const loginData = await loginResponse.json();
const token = loginData.data.token;
const exploreResponse = await fetch(`${BASE}/api/posts/explore?limit=1`);
const exploreData = await exploreResponse.json();
const postId = exploreData.data.posts[0].id;
await page.goto(`${BASE}/post/${postId}`, { waitUntil: 'networkidle' });
await page.waitForTimeout(400);
await shot(page, '16-post-detail.png');

// Dark mode
const dark = await browser.newContext({
  viewport: { width: 1440, height: 960 },
  colorScheme: 'dark',
  deviceScaleFactor: 1,
  storageState: await desktop.storageState(),
});
const darkPage = await dark.newPage();
await darkPage.addInitScript(() => localStorage.setItem('verve_theme', 'dark'));
await darkPage.goto(`${BASE}/feed`, { waitUntil: 'networkidle' });
await darkPage.waitForTimeout(700);
await shot(darkPage, '17-feed-dark.png', { fullPage: true });
await darkPage.goto(`${BASE}/profile/mayac`, { waitUntil: 'networkidle' });
await darkPage.waitForTimeout(500);
await shot(darkPage, '18-profile-dark.png');
await dark.close();

// Mobile
const mobile = await browser.newContext({
  viewport: { width: 390, height: 844 },
  colorScheme: 'light',
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  storageState: await desktop.storageState(),
});
const mobilePage = await mobile.newPage();
await mobilePage.goto(`${BASE}/feed`, { waitUntil: 'networkidle' });
await mobilePage.waitForTimeout(700);
await shot(mobilePage, '19-mobile-feed.png');
await mobilePage.goto(`${BASE}/profile/mayac`, { waitUntil: 'networkidle' });
await mobilePage.waitForTimeout(500);
await shot(mobilePage, '20-mobile-profile.png');
await mobilePage.goto(`${BASE}/explore`, { waitUntil: 'networkidle' });
await mobilePage.waitForTimeout(500);
await shot(mobilePage, '21-mobile-explore.png');
await mobile.close();

const finalContext = await browser.newContext({ viewport: { width: 1440, height: 960 }, storageState: await desktop.storageState() });
const finalPage = await finalContext.newPage();
await finalPage.goto(`${BASE}/followers/mayac`, { waitUntil: 'networkidle' });
await finalPage.getByText('Followers', { exact: true }).first().waitFor();
await finalPage.waitForTimeout(600);
await shot(finalPage, '22-followers.png');
await finalPage.goto(`${BASE}/following/mayac`, { waitUntil: 'networkidle' });
await finalPage.getByText('Following', { exact: true }).first().waitFor();
await finalPage.waitForTimeout(600);
await shot(finalPage, '23-following.png');
await finalContext.close();

await desktop.close();
await browser.close();

await fs.writeFile(path.join(OUT, 'capture-results.json'), JSON.stringify({ capturedAt: new Date().toISOString(), files: results }, null, 2));
console.log(`\nDone. ${results.length} screenshots saved to ${OUT}`);
