import chromium, { inflate } from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
import { mkdir } from 'node:fs/promises';

const baseURL = process.env.TEST_URL || 'http://127.0.0.1:5173';
const output = new URL('../artifacts/', import.meta.url).pathname;
await mkdir(output, { recursive: true });
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const errors = [];

chromium.setGraphicsMode = true;
await inflate(new URL('../node_modules/@sparticuz/chromium/bin/al2023.tar.br', import.meta.url).pathname);
process.env.LD_LIBRARY_PATH = `/tmp/al2023/lib:${process.env.LD_LIBRARY_PATH || ''}`;
const browser = await puppeteer.launch({
  args: [...chromium.args, '--no-sandbox', '--enable-webgl', '--use-angle=swiftshader'],
  defaultViewport: { width: 1440, height: 1000, deviceScaleFactor: 1 },
  executablePath: await chromium.executablePath(),
  headless: true,
});

async function clickByText(page, selector, text) {
  await sleep(500);
  const elements = await page.$$(selector);
  for (const element of elements) {
    const content = await element.evaluate((node) => node.textContent || '');
    if (content.includes(text)) { await element.click(); return; }
  }
  throw new Error(`Could not find ${selector} containing: ${text}`);
}

async function scrollThrough(page) {
  await page.evaluate(async () => {
    document.documentElement.style.scrollBehavior = 'auto';
    for (let y = 0; y < document.body.scrollHeight; y += 550) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 180));
    }
    window.scrollTo(0, 0);
  });
  await sleep(800);
}

try {
  const page = await browser.newPage();
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(`console: ${message.text()}`); });

  await page.goto(baseURL, { waitUntil: 'networkidle2', timeout: 60000 });
  await page.waitForSelector('.hero-copy h1');
  await sleep(3500);
  await page.screenshot({ path: `${output}store-desktop.png` });
  await scrollThrough(page);
  await page.screenshot({ path: `${output}store-full.png`, fullPage: true });

  const initialProducts = await page.$$eval('.featured-grid .product-card', (nodes) => nodes.length);
  if (initialProducts !== 4) throw new Error(`Expected 4 featured products, received ${initialProducts}`);

  await page.click('.featured-grid .product-card .add-button');
  await sleep(350);
  await page.click('.cart-button');
  await page.waitForSelector('.cart-drawer .cart-item');
  await clickByText(page, '.cart-drawer__footer button', 'إتمام الطلب');
  await page.waitForSelector('.checkout-form');
  const inputs = await page.$$('.checkout-form input');
  const values = ['عميل تجريبي', '+963 900 000 999', 'حمص', 'شارع الاختبار 12'];
  for (let index = 0; index < values.length; index++) await inputs[index].type(values[index]);
  await page.type('.checkout-form textarea', 'طلب آلي للتحقق من الرحلة الكاملة');
  await page.click('.checkout-form button[type="submit"]');
  await page.waitForSelector('.order-success');
  const orderId = await page.$eval('.order-success__card + .order-success__actions', () => document.querySelector('.order-success > p strong')?.textContent || '');
  if (!orderId) throw new Error('Order ID was not created');
  await page.screenshot({ path: `${output}order-success.png` });
  await clickByText(page, '.order-success__actions button', 'متابعة التسوق');
  await sleep(800);
  await page.evaluate(() => localStorage.removeItem('soriaco_crm_session'));
  await page.click('.crm-link');
  await page.waitForSelector('.crm-login__form', { timeout: 10000 });
  await sleep(700);
  await page.screenshot({ path: `${output}crm-login.png` });
  await page.click('.demo-credentials > button');
  await page.click('.crm-login__form button[type="submit"]');
  await page.waitForSelector('.crm-dashboard');
  await sleep(700);
  const dashboardText = await page.evaluate(() => document.body.innerText);
  if (!dashboardText.includes(orderId)) throw new Error(`New order ${orderId} is missing from CRM overview`);
  await page.screenshot({ path: `${output}crm-dashboard.png`, fullPage: true });

  await clickByText(page, '.crm-sidebar nav button', 'الطلبات');
  await page.waitForSelector('.orders-table');
  const firstStatus = await page.$('.orders-table .status-select');
  await firstStatus.select('قيد التجهيز');
  await sleep(250);
  const updatedStatus = await page.$eval('.orders-table .status-select', (node) => node.value);
  if (updatedStatus !== 'قيد التجهيز') throw new Error('Order status did not update');

  await page.click('.crm-view-store');
  await page.waitForSelector('#catalog-search', { timeout: 10000 });
  await page.type('#catalog-search', 'Milka');
  await sleep(450);
  const filteredCount = await page.$$eval('.catalog-results .product-card', (nodes) => nodes.length);
  if (filteredCount !== 1) throw new Error(`Search expected 1 result, received ${filteredCount}`);

  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
  await page.goto(`${baseURL}/?view=mobile`, { waitUntil: 'networkidle2' });
  await sleep(2500);
  await page.screenshot({ path: `${output}store-mobile.png` });
  const headlineFits = await page.$eval('.hero-copy h1', (node) => node.scrollWidth <= node.clientWidth + 2);
  if (!headlineFits) throw new Error('Mobile hero headline overflows its container');
  await page.click('.mobile-menu-button');
  await page.waitForSelector('.mobile-nav');
  await sleep(450);
  await page.click('.mobile-nav__header > button');
  await sleep(450);
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; document.querySelector('#shop')?.scrollIntoView(); });
  await sleep(350);
  await page.click('.mobile-filter-button');
  await page.waitForSelector('.mobile-filters');
  await sleep(450);
  await page.click('.mobile-filters__apply');
  await sleep(450);
  await scrollThrough(page);
  await page.screenshot({ path: `${output}store-mobile-full.png`, fullPage: true });
  const horizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2);
  if (horizontalOverflow) throw new Error('Mobile layout has horizontal overflow');

  console.log(JSON.stringify({ ok: true, orderId, initialProducts, filteredCount, horizontalOverflow, errors }, null, 2));
  if (errors.length) process.exitCode = 2;
} catch (error) {
  console.error(error);
  console.error('Browser errors:', errors);
  process.exitCode = 1;
} finally {
  await browser.close();
}
