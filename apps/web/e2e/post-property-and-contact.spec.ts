import { expect, test, type Page } from '@playwright/test';

async function signIn(page: Page, email: string) {
  await page.goto('/auth/email');
  await signInAtLogin(page, email);
}

async function signInAtLogin(page: Page, email: string) {
  if (await page.getByRole('tab', { name: 'Email & Password' }).isVisible()) {
    const active = await page
      .getByRole('tab', { name: 'Email & Password' })
      .getAttribute('aria-selected');
    if (active !== 'true')
      await page.getByRole('tab', { name: 'Email & Password' }).click();
  }
  await page.getByLabel('Email', { exact: true }).fill(email);
  await page.getByLabel('Password', { exact: true }).fill('Demo@1234');
  await page.getByRole('button', { name: 'Sign In' }).click();
  await expect(page).toHaveURL(/\/dashboard\//);
}

async function signOut(page: Page) {
  await page.getByRole('button', { name: 'Log out' }).click();
  await expect(page).toHaveURL(/\/auth\/login/);
}

test('guest returns to the same property after login and can save it', async ({
  page,
}) => {
  await page.goto('/properties/property-006');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page).toHaveURL(/\/auth\/login/);
  await page.getByRole('tab', { name: 'Email & Password' }).click();
  await page.getByLabel('Email', { exact: true }).fill('buyer@example.com');
  await page.getByLabel('Password', { exact: true }).fill('Demo@1234');
  await page.getByRole('button', { name: 'Sign In' }).click();
  await expect(page).toHaveURL(/\/properties\/property-006$/);
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('button', { name: 'Saved' })).toBeVisible();
  await page.getByRole('button', { name: 'Dashboard' }).click();
  await page.getByRole('link', { name: 'Saved properties' }).click();
  await expect(
    page.getByRole('link', { name: 'Modern Family Home' }),
  ).toBeVisible();
});

test('buyer enquiry appears for owner and owner reply appears for buyer', async ({
  page,
}) => {
  await signIn(page, 'buyer@example.com');
  await page.goto('/properties/property-005');
  await page.getByRole('button', { name: 'Send enquiry' }).click();
  await page
    .getByLabel('Your message')
    .fill('Could you share the available viewing times?');
  await page
    .getByRole('button', { name: 'Send enquiry', exact: true })
    .last()
    .click();
  await expect(
    page.getByText('Your sample enquiry has been sent.'),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Dashboard' }).click();
  await signOut(page);
  await signInAtLogin(page, 'owner@example.com');
  await page.getByRole('link', { name: 'Enquiries received' }).click();
  await expect(
    page.getByText('Could you share the available viewing times?'),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Reply' }).last().click();
  await page
    .getByLabel('Reply to buyer')
    .fill('Yes, Saturday morning is available.');
  await page.getByRole('button', { name: 'Send reply' }).click();
  await expect(
    page.getByText('Yes, Saturday morning is available.'),
  ).toBeVisible();
  await signOut(page);
  await signInAtLogin(page, 'buyer@example.com');
  await page.getByRole('link', { name: 'My enquiries' }).click();
  await expect(
    page.getByText('Yes, Saturday morning is available.'),
  ).toBeVisible();
});

test('buyer visit request appears for owner and owner can respond', async ({
  page,
}) => {
  await signIn(page, 'buyer@example.com');
  await page.goto('/properties/property-006');
  await page.getByRole('button', { name: 'Request a visit' }).click();
  await page.getByLabel('Preferred visit date').fill('2030-01-12');
  await page
    .getByRole('button', { name: 'Request visit', exact: true })
    .last()
    .click();
  await expect(page.getByText(/Visit requested/i)).toBeVisible();
  await page.getByRole('button', { name: 'Dashboard' }).click();
  await signOut(page);
  await signInAtLogin(page, 'owner@example.com');
  await page.getByRole('link', { name: 'Visit calendar' }).click();
  await expect(page.getByRole('link', { name: 'Property #006' })).toBeVisible();
  await page.getByRole('button', { name: 'Accept visit' }).last().click();
  await expect(page.getByText('Accepted')).toBeVisible();
  await signOut(page);
  await signInAtLogin(page, 'buyer@example.com');
  await page.getByRole('link', { name: 'Visit requests' }).click();
  await expect(page.getByText('Accepted')).toBeVisible();
});

test('owner submits a listing and sees Pending Review', async ({ page }) => {
  await signIn(page, 'owner@example.com');
  await page.goto('/dashboard/owner/post-property');
  await page.getByLabel('For sale').check();
  await page.getByLabel('Property type').selectOption('apartment');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('City').fill('Bengaluru');
  await page.getByLabel('Locality').fill('Whitefield');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Listing title').fill('Playwright sample apartment');
  await page.getByLabel('Area (sq ft)').fill('1250');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Expected price (₹)').fill('8500000');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Add sample photo' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('GoBroker message').check();
  await page
    .getByLabel('I agree to receive enquiries through this demo flow.')
    .check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Submit for review' }).click();
  await expect(page).toHaveURL(/\/dashboard\/owner\/my-listings\?submitted=1/);
  await expect(page.getByText('Pending review').first()).toBeVisible();
  await expect(page.getByText('Playwright sample apartment')).toBeVisible();
});
