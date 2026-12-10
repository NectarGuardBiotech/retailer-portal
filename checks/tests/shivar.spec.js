// Shivar retailer app — automatic checks (demo mode: login 9999999999 / PIN 1234)
const { test, expect } = require('@playwright/test');

const SCREENS = ['farmers', 'plans', 'order', 'rewards', 'earnings', 'cards',
                 'partner', 'visits', 'updates', 'account', 'more'];

// Collect any JavaScript error the app throws during a test
function watchErrors(page) {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  return errors;
}

async function login(page) {
  await page.goto('/?demo=1');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForSelector('#loginForm');
  await page.fill('#lm', '9999999999');
  for (let i = 0; i < 4; i++) await page.locator(`#pin${i}`).pressSequentially('1234'[i]);
  await page.waitForSelector('nav', { timeout: 15_000 });
  const promo = page.locator('[data-act=promoClose]');
  if (await promo.isVisible().catch(() => false)) await promo.click();
}

// Open a screen the same way the app's own buttons do
async function open(page, screen) {
  await page.evaluate(s => {
    const b = document.createElement('button');
    b.dataset.go = s; b.style.display = 'none';
    document.querySelector('main, body').appendChild(b); b.click();
  }, screen);
  await page.waitForTimeout(500);
}

const title = page => page.evaluate(() => (document.querySelector('.top h1') || {}).innerText || 'home');

test('1. Login works and home opens', async ({ page }) => {
  const errors = watchErrors(page);
  await login(page);
  await expect(page.locator('nav')).toBeVisible();
  await page.screenshot({ path: `shots/${test.info().project.name}-home.png`, fullPage: true });
  expect(errors, 'JavaScript errors').toEqual([]);
});

test('2. Every screen opens without errors', async ({ page }) => {
  const errors = watchErrors(page);
  await login(page);
  for (const s of SCREENS) {
    await test.step(s, async () => {
      await open(page, s);
      await expect(page.locator('#loginForm')).toHaveCount(0);
      await page.screenshot({ path: `shots/${test.info().project.name}-${s}.png`, fullPage: true });
    });
  }
  expect(errors, 'JavaScript errors').toEqual([]);
});

test('3. Title bar is centred and not oversized', async ({ page }) => {
  await login(page);
  for (const s of ['account', 'earnings', 'farmers']) {
    await open(page, s);
    const h1 = page.locator('.top h1').first();
    if (!(await h1.count())) continue;
    const box = await h1.boundingBox();
    const vw = page.viewportSize().width;
    const centre = box.x + box.width / 2;
    expect(Math.abs(centre - vw / 2), `${s} title off-centre`).toBeLessThan(12);
    const size = await h1.evaluate(el => parseFloat(getComputedStyle(el).fontSize));
    expect(size, `${s} title font`).toBeLessThanOrEqual(20);
  }
});

test('4. Phone back button goes back, does not close the app', async ({ page }) => {
  await login(page);
  const home = await title(page);
  await open(page, 'farmers');
  const farmers = await title(page);
  expect(farmers).not.toBe(home);
  await page.goBack();
  await page.waitForTimeout(600);
  await expect(page.locator('nav')).toBeVisible();          // still inside the app
  expect(page.url()).toContain('demo=1');
});

test('5. Login is remembered after reopening', async ({ page }) => {
  await login(page);
  await page.reload();
  await page.waitForTimeout(3000);
  await expect(page.locator('#loginForm')).toHaveCount(0);
  await expect(page.locator('nav')).toBeVisible();
});

test('6. Nothing spills off the right edge of the phone', async ({ page }) => {
  await login(page);
  for (const s of ['home', ...SCREENS]) {
    await open(page, s);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `${s} is wider than the phone`).toBeLessThanOrEqual(1);
  }
});

test('7. App files are live (icon, manifest, offline worker)', async ({ request }) => {
  for (const f of ['/manifest.webmanifest', '/sw.js', '/icons/android-192.png',
                   '/icons/android-512.png', '/icons/apple-touch-icon.png', '/img/shivar_farm.jpg']) {
    const r = await request.get(f);
    expect(r.status(), f).toBe(200);
  }
  const sw = await (await request.get('/sw.js')).text();
  const html = await (await request.get('/index.html')).text();
  const swV = (sw.match(/shivar-v([\d.]+)/) || [])[1];
  const appV = (html.match(/APP_VERSION\s*=\s*'([\d.]+)'/) || [])[1];
  console.log(`Live version: app ${appV}, offline worker ${swV}`);
  expect(swV, 'index.html and sw.js versions must match (one of them was not uploaded)').toBe(appV);
});
