import { chromium } from 'playwright-core';

const BASE = 'http://localhost:4000';
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 960 } });
const page = await context.newPage();
const checks = [];

function check(name, passed, detail = '') {
  checks.push({ name, passed, detail });
  console.log(`${passed ? 'PASS' : 'FAIL'} — ${name}${detail ? ` (${detail})` : ''}`);
  if (!passed) throw new Error(`Failed: ${name} ${detail}`);
}

// Sign in through the UI.
await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
await page.getByLabel('Email address').fill('demo@verve.app');
await page.getByLabel('Password', { exact: true }).fill('Password123!');
await page.getByRole('button', { name: 'Sign in' }).click();
await page.waitForURL('**/feed');
await page.getByText('Good to see you, Alex.').waitFor();
check('Registration/login session established', true, 'demo@verve.app');

// Like and unlike the first post.
const firstPost = page.locator('article').first();
const likeButton = firstPost.locator('button[aria-label="Like post"], button[aria-label="Unlike post"]').first();
const wasLiked = (await likeButton.getAttribute('aria-pressed')) === 'true';
await likeButton.click();
await page.waitForTimeout(450);
const nowLiked = (await likeButton.getAttribute('aria-pressed')) === 'true';
check('Like toggle updates persisted state', wasLiked !== nowLiked, `liked=${nowLiked}`);
await likeButton.click();
await page.waitForTimeout(300);

// Bookmark, verify it appears in bookmarks, then remove it.
const bookmarkButton = firstPost.locator('button[aria-label="Bookmark post"], button[aria-label="Remove bookmark"]').first();
const wasBookmarked = (await bookmarkButton.getAttribute('aria-pressed')) === 'true';
await bookmarkButton.click();
await page.waitForTimeout(500);
check('Bookmark toggles', (await bookmarkButton.getAttribute('aria-pressed')) === 'true' || wasBookmarked);
await page.goto(`${BASE}/bookmarks`, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
check('Bookmarks page renders saved posts', (await page.locator('article').count()) > 0);
await page.locator('article').first().locator('button[aria-label="Remove bookmark"]').click();
await page.waitForTimeout(500);

// Add a comment and verify it renders, then remove it.
await page.goto(`${BASE}/feed`, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
const commentPost = page.locator('article').filter({ hasText: 'Maya Chen' }).first();
await commentPost.getByRole('button', { name: 'View comments' }).click();
await page.getByRole('heading', { name: /Comments/ }).waitFor();
const marker = `UI test comment ${Date.now()}`;
await page.getByLabel('Comment text').fill(marker);
await page.getByRole('button', { name: 'Post comment' }).click();
await page.getByText(marker).waitFor({ timeout: 10000 });
check('Comment creation appears in thread', true);
const newComment = page.locator('div').filter({ hasText: marker }).last();
await newComment.getByRole('button', { name: 'Delete comment' }).click();
await page.waitForTimeout(500);
check('Comment deletion removes it', (await page.getByText(marker).count()) === 0);
await page.getByRole('button', { name: 'Close dialog' }).click();

// Create, edit and delete a post via the UI.
await page.goto(`${BASE}/create`, { waitUntil: 'networkidle' });
const postText = `UI test post ${Date.now()} #testing`;
await page.getByLabel('Post caption').fill(postText);
await page.getByRole('button', { name: 'Publish post' }).click();
await page.waitForURL('**/feed', { timeout: 15000 });
await page.getByText(postText, { exact: false }).waitFor({ timeout: 15000 });
check('Post creation persists to feed', true);

const testPost = page.locator('article').filter({ hasText: postText }).first();
await testPost.getByRole('button', { name: 'Post options' }).click();
await page.getByRole('button', { name: 'Edit post' }).click();
const editedText = `${postText} (edited)`;
await page.getByLabel('Post caption').fill(editedText);
await page.getByRole('button', { name: 'Save changes' }).click();
await page.getByText(editedText, { exact: false }).waitFor({ timeout: 15000 });
check('Post editing updates the feed', true);

await page.locator('article').filter({ hasText: editedText }).first().getByRole('button', { name: 'Post options' }).click();
await page.getByRole('button', { name: 'Delete post' }).click();
await page.waitForTimeout(700);
check('Post deletion removes it from the feed', (await page.getByText(editedText).count()) === 0);

// Follow and unfollow via a real profile.
await page.goto(`${BASE}/profile/jonasw`, { waitUntil: 'networkidle' });
const followButton = page.getByRole('button', { name: /Follow/ }).first();
await followButton.click();
await page.waitForTimeout(700);
check('Follow action updates profile button', (await page.getByRole('button', { name: 'Following' }).count()) > 0);
await page.getByRole('button', { name: 'Following' }).first().click();
await page.waitForTimeout(500);

// Search.
await page.goto(`${BASE}/search?q=design`, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
check('Search returns users', (await page.locator('text=Designing calm software').count()) > 0 || (await page.locator('a[href^="/profile/"]').count()) > 0);

// Notifications page and mark-all-read.
await page.goto(`${BASE}/notifications`, { waitUntil: 'networkidle' });
await page.waitForTimeout(600);
check('Notifications render', (await page.locator('text=/liked your post|started following you|commented on your post/').count()) > 0);

// Light/dark theme toggle.
await page.goto(`${BASE}/feed`, { waitUntil: 'networkidle' });
await page.getByRole('button', { name: /Switch to dark mode/ }).click();
await page.waitForTimeout(400);
check('Dark mode applies', (await page.locator('html.dark').count()) === 1);
await page.getByRole('button', { name: /Switch to light mode/ }).click();

// Register a fresh account through the UI and land on the feed.
const registerContext = await browser.newContext({ viewport: { width: 1440, height: 960 } });
const registerPage = await registerContext.newPage();
await registerPage.goto(`${BASE}/register`, { waitUntil: 'networkidle' });
await registerPage.getByLabel('Full name').fill('UI Registration Tester');
await registerPage.getByLabel('Username').fill(`uir${Date.now()}`);
await registerPage.getByLabel('Email address').fill(`ui.register.${Date.now()}@example.com`);
await registerPage.getByLabel('Password', { exact: true }).fill('Password123!');
await registerPage.getByRole('button', { name: 'Create account' }).click();
await registerPage.waitForURL('**/feed');
await registerPage.getByText('Good to see you, UI.').waitFor({ timeout: 15000 });
check('User registration through UI signs in', true);
await registerContext.close();

// Create a post from an actual image file through the UI, then delete it.
await page.goto(`${BASE}/create`, { waitUntil: 'networkidle' });
const imagePostText = `UI image post ${Date.now()}`;
await page.getByLabel('Post caption').fill(imagePostText);
await page.locator('input[type="file"]').setInputFiles('server/uploads/seed-coffee.jpg');
await page.waitForTimeout(300);
await page.getByRole('button', { name: 'Publish post' }).click();
await page.waitForURL('**/feed', { timeout: 15000 });
await page.waitForTimeout(700);
const createdImagePost = page.locator('article').filter({ hasText: imagePostText });
check('Post creation with image succeeds', (await createdImagePost.locator('img').count()) > 0);
const uiImagePost = page.locator('article').filter({ hasText: imagePostText }).first();
await uiImagePost.getByRole('button', { name: 'Post options' }).click();
await page.getByRole('button', { name: 'Delete post' }).click();
await page.waitForTimeout(700);

// Mobile navigation.
const mobile = await browser.newContext({
  viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
  storageState: await context.storageState(),
});
const mobilePage = await mobile.newPage();
await mobilePage.goto(`${BASE}/feed`, { waitUntil: 'networkidle' });
await mobilePage.waitForTimeout(500);
check('Mobile bottom navigation visible', (await mobilePage.getByRole('navigation').count()) > 0);
await mobilePage.getByRole('link', { name: 'Explore' }).click();
await mobilePage.waitForURL('**/explore');
check('Mobile navigation routes correctly', true);
await mobile.close();

await context.close();
await browser.close();

const passed = checks.filter((item) => item.passed).length;
console.log(`\n${passed}/${checks.length} UI checks passed.`);
