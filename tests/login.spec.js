const { test, expect } = require("@playwright/test");
const path = require("path");

const PAGE_URL = `file://${path.resolve(__dirname, "../login.html")}`;

test.describe("Login Page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(PAGE_URL);
  });

  // --- UI rendering ---

  test("renders all form elements", async ({ page }) => {
    await expect(page.locator("h1")).toHaveText("Welcome back");
    await expect(page.locator("#email")).toBeVisible();
    await expect(page.locator("#password")).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
  });

  // --- Validation ---

  test("shows email error for empty submission", async ({ page }) => {
    await page.locator('button[type="submit"]').click();
    await expect(page.locator("#email-error")).toBeVisible();
  });

  test("shows email error for invalid email format", async ({ page }) => {
    await page.locator("#email").fill("not-an-email");
    await page.locator('button[type="submit"]').click();
    await expect(page.locator("#email-error")).toBeVisible();
  });

  test("shows password error for short password", async ({ page }) => {
    await page.locator("#email").fill("user@example.com");
    await page.locator("#password").fill("abc");
    await page.locator('button[type="submit"]').click();
    await expect(page.locator("#password-error")).toBeVisible();
  });

  test("shows both errors when both fields are invalid", async ({ page }) => {
    await page.locator('button[type="submit"]').click();
    await expect(page.locator("#email-error")).toBeVisible();
    await expect(page.locator("#password-error")).toBeVisible();
  });

  // --- Authentication outcomes ---

  test("shows success message for valid credentials", async ({ page }) => {
    await page.locator("#email").fill("user@example.com");
    await page.locator("#password").fill("password123");
    await page.locator('button[type="submit"]').click();
    await expect(page.locator("#success-msg")).toBeVisible();
    await expect(page.locator("#error-banner")).not.toBeVisible();
  });

  test("shows error banner for wrong password", async ({ page }) => {
    await page.locator("#email").fill("user@example.com");
    await page.locator("#password").fill("wrongpass");
    await page.locator('button[type="submit"]').click();
    await expect(page.locator("#error-banner")).toBeVisible();
    await expect(page.locator("#success-msg")).not.toBeVisible();
  });

  test("shows error banner for wrong email", async ({ page }) => {
    await page.locator("#email").fill("wrong@example.com");
    await page.locator("#password").fill("password123");
    await page.locator('button[type="submit"]').click();
    await expect(page.locator("#error-banner")).toBeVisible();
  });

  // --- State cleanup between submissions ---

  test("clears previous messages on re-submit", async ({ page }) => {
    // First attempt — wrong credentials
    await page.locator("#email").fill("wrong@example.com");
    await page.locator("#password").fill("password123");
    await page.locator('button[type="submit"]').click();
    await expect(page.locator("#error-banner")).toBeVisible();

    // Second attempt — correct credentials
    await page.locator("#email").fill("user@example.com");
    await page.locator("#password").fill("password123");
    await page.locator('button[type="submit"]').click();
    await expect(page.locator("#success-msg")).toBeVisible();
    await expect(page.locator("#error-banner")).not.toBeVisible();
  });
});
