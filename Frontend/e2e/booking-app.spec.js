import { expect, test } from '@playwright/test';
import { mockApi } from './mockApi';

test.beforeEach(async ({ page }) => {
  page.on('pageerror', (error) => {
    throw error;
  });
});

test('home lists recommendations and opens a product', async ({ page }) => {
  await mockApi(page);
  await page.goto('/');

  const card = page.locator('.listing-card', { hasText: 'Hotel Andino' });
  await expect(card).toBeVisible();
  await expect(card.locator('.review-number')).toHaveText('8');

  await card.getByRole('link', { name: 'Ver más' }).click();
  await expect(page).toHaveURL(/\/productos\/1$/);
  await expect(page.getByRole('heading', { name: 'Hotel Andino' })).toBeVisible();
});

test('a visitor is sent to login before seeing their bookings', async ({ page }) => {
  await mockApi(page);
  await page.goto('/reservations');
  await expect(page).toHaveURL(/\/login$/);
});

test('wrong password shows an error and keeps the user signed out', async ({ page }) => {
  await mockApi(page);
  await page.goto('/login');
  await page.locator('input[name="email"]').fill('ana@mail.com');
  await page.locator('input[name="password"]').fill('nope');
  await page.getByRole('button', { name: 'Ingresar' }).click();

  await expect(page.getByText('Email o contraseña incorrectos.')).toBeVisible();
  await expect(page).toHaveURL(/\/login$/);
});

test('sign in, survive a reload, and cancel a booking', async ({ page }) => {
  const api = await mockApi(page);
  await page.goto('/login');
  await page.locator('input[name="email"]').fill('ana@mail.com');
  await page.locator('input[name="password"]').fill('secret1');
  await page.getByRole('button', { name: 'Ingresar' }).click();

  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByText('Ana García').first()).toBeVisible();

  // The session must persist: protected API calls carry the JWT after a reload.
  await page.goto('/reservations');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Hotel Andino' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Cabaña del Lago' })).toBeVisible();

  const lake = page.locator('.reservas-items-container', { hasText: 'Cabaña del Lago' });
  await lake.getByRole('button', { name: 'Cancelar reserva' }).click();
  await page.locator('.modal-confirm-cancel').click();

  await expect(page.getByText('Tu reserva ha sido cancelada.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Cabaña del Lago' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Hotel Andino' })).toBeVisible();
  expect(api.deleted).toEqual([11]);
});
