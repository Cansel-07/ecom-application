import { test, expect } from '@playwright/test';

const mockUser = {
  sub: 'auth0|testuser123',
  email: 'testuser@example.com',
  name: 'Test User',
};

test.describe('Standard User - Profile and Orders', () => {
  test('should display the logged-in user\'s email on the profile page', async ({ page }) => {
    await page.route('**/api/auth/me', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(mockUser),
      });
    });

    await page.route('**/api/orders**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      });
    });

    await page.goto('/profile');

    await expect(page.getByRole('heading', { name: 'User Profile' })).toBeVisible();
    await expect(page.getByText(mockUser.email)).toBeVisible();
  });

  test('should display the full order history with id, date and total for each order', async ({ page }) => {
    const orders = [
      {
        id: 'ORD-987654321',
        totalAmount: 149.99,
        createdAt: '2026-01-15T10:30:00.000Z',
        items: [{ id: 'item-1', quantity: 1 }],
      },
      {
        id: 'ORD-123456789',
        totalAmount: 42.5,
        createdAt: '2026-02-02T08:00:00.000Z',
        items: [
          { id: 'item-2', quantity: 2 },
          { id: 'item-3', quantity: 1 },
        ],
      },
    ];

    await page.route('**/api/auth/me', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(mockUser),
      });
    });

    let requestedUserId: string | null = null;
    await page.route('**/api/orders**', async (route) => {
      const url = new URL(route.request().url());
      requestedUserId = url.searchParams.get('userId');
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(orders),
      });
    });

    await page.goto('/profile');

    await expect(page.getByRole('heading', { name: 'Order History' })).toBeVisible();

    // Orders are fetched scoped to the logged-in user's id.
    await expect.poll(() => requestedUserId).toBe(mockUser.sub);

    for (const order of orders) {
      const card = page.locator('div', { hasText: order.id }).filter({ hasText: '$' + order.totalAmount.toFixed(2) });
      await expect(card.first()).toBeVisible();
      await expect(card.first().getByText('Completed')).toBeVisible();
    }

    // "No previous orders found" message must not show when orders exist.
    await expect(page.getByText('No previous orders found.')).not.toBeVisible();
  });

  test('should show the empty state when the user has no orders', async ({ page }) => {
    await page.route('**/api/auth/me', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(mockUser),
      });
    });

    await page.route('**/api/orders**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      });
    });

    await page.goto('/profile');

    await expect(page.getByRole('heading', { name: 'Order History' })).toBeVisible();
    await expect(page.getByText('No previous orders found.')).toBeVisible();
  });
});
