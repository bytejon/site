import { test, expect } from '@playwright/test';

for (const path of ['', 'articles/', 'hire/', 'about/', 'projects/']) {
  test(`page ${path || 'home'} is navigable and fits the viewport`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toBeVisible();
    if(path) {await expect(page.locator('h1')).toHaveClass(/\bpage-label\b/);expect((await page.locator('h1').boundingBox())!.height).toBe(1);}
    await expect(page.getByRole('navigation', { name: 'Site', exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect(errors).toEqual([]);
    await page.screenshot({ path: `test-results/${test.info().project.name}-${path.replaceAll('/', '') || 'home'}.png`, fullPage: true });
  });
}

test('home navigation opens Articles and return link works', async ({ page }) => {
  await page.goto('');
  const menu = page.getByRole('button', { name: 'Menu', exact: true });
  if (await menu.isVisible()) await menu.click();
  await page.locator('a:visible').filter({ hasText: /^Articles$/ }).first().click();
  await expect(page.locator('h1')).toHaveText('Articles');
  await page.getByRole('link', { name: 'Jon', exact: true }).click();
  await expect(page.locator('h1')).toHaveText('Jon');
});
test('landing headings remain accessible while Projects omits generic intro text',async({page})=>{
 for(const path of ['articles/','projects/','about/']) {await page.goto(path);await expect(page.getByRole('heading',{level:1})).toHaveCount(1);await expect(page).toHaveTitle(new RegExp(path.slice(0,-1),'i'));}
 await page.goto('projects/');await expect(page.locator('.project-intro')).toHaveCount(0);await expect(page.getByText('Open-source projects and their documentation will live here.')).toHaveCount(0);
});

test('draft MDX and nested docs authoring fixtures', async ({ page }) => {
  test.skip(process.env.TEST_DEMOS !== 'true', 'Only for a local authoring fixture build');
  await page.goto('articles/demo-component-tutorial/');
  await expect(page.getByRole('complementary', { name: 'Demo component' })).toBeVisible();
  await expect(page.locator('pre[data-language="luau"]')).toBeVisible();
  const code = page.locator('pre[data-language="luau"]');
  if (await code.evaluate(el => el.scrollWidth > el.clientWidth)) {
    await expect(code).toHaveAttribute('tabindex', '0');
    await code.focus();
    await expect(code).toBeFocused();
  }
  await page.goto('projects/demo-project/reference/api/');
  await expect(page.locator('h1')).toContainText('API reference');
  const reveal = page.getByRole('button', { name: 'Documentation', exact: true });
  if (await reveal.isVisible()) await reveal.click();
  await expect(page.getByRole('navigation',{name:'Documentation',exact:true}).getByRole('link', { name: 'API reference', exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
