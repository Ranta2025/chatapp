import { chromium, type FullConfig, type Page } from '@playwright/test';
import fs from 'node:fs';
import { AUTH_DIR, DEMO_PASSWORD, USERS, storageStatePath, type UserKey } from './support/users';

const LOGIN_RETRY_MS = 10_000;
const LOGIN_MAX_ATTEMPTS = 8;

// Los tests e2e de Go gastan el cupo de login de la misma IP justo antes que
// esta suite: ante un 429 se espera a que se abra la siguiente ventana.
async function signIn(page: Page, username: string): Promise<void> {
  for (let attempt = 1; ; attempt++) {
    await page.goto('/login');
    await page.locator('input[type="text"]').fill(username);
    await page.locator('input[type="password"]').fill(DEMO_PASSWORD);
    const [response] = await Promise.all([
      page.waitForResponse((r) => new URL(r.url()).pathname === '/api/v1/auth/login'),
      page.getByRole('button', { name: 'Entrar' }).click(),
    ]);
    if (response.ok()) break;
    if (response.status() !== 429 || attempt === LOGIN_MAX_ATTEMPTS) {
      throw new Error(`login of ${username} answered ${response.status()}`);
    }
    await page.waitForTimeout(LOGIN_RETRY_MS);
  }
  await page.waitForURL('**/dashboard');
}

// Inicia sesión una sola vez por usuario demo y guarda el storageState:
// el login está limitado a 20 intentos por minuto y por IP.
export default async function globalSetup(config: FullConfig): Promise<void> {
  const baseURL = config.projects[0]?.use.baseURL ?? process.env.E2E_BASE_URL ?? 'http://localhost';
  fs.mkdirSync(AUTH_DIR, { recursive: true });

  const browser = await chromium.launch();
  try {
    for (const key of Object.keys(USERS) as UserKey[]) {
      const context = await browser.newContext({ baseURL });
      const page = await context.newPage();
      await signIn(page, USERS[key].username);
      await context.storageState({ path: storageStatePath(key) });
      await context.close();
    }
  } finally {
    await browser.close();
  }
}
