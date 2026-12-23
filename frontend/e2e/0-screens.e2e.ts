import { expect, test, type Browser, type Page } from '@playwright/test';
import { openSession } from './support/session';
import { groupIdByName, phoneOf, postChat, postGroupMessage } from './support/api';
import { openChat, openGroup } from './support/chat';
import { storageStatePath } from './support/users';

// Pictures of the main screens, on phone and on laptop, so a visual change can be
// reviewed from the CI report. The "0-" prefix makes this spec run first: the rest
// of the suite fills the same demo chats with technical texts.
const DIR = 'test-results/screens';

const DEVICES = {
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
  laptop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 },
} as const;

type Device = keyof typeof DEVICES;

async function shot(page: Page, device: Device, name: string): Promise<void> {
  // Entry animations and web fonts settle before the picture.
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${DIR}/${device}-${name}.png` });
}

async function openDevice(browser: Browser, device: Device, theme: 'dark' | 'light', signedIn = true): Promise<Page> {
  const context = await browser.newContext({
    ...DEVICES[device],
    ...(signedIn ? { storageState: storageStatePath('ana') } : {}),
  });
  await context.addInitScript((t) => localStorage.setItem('whatsapp-fake:theme', t), theme);
  return context.newPage();
}

test.describe.serial('pantallas principales', () => {
  test('conversaciones de ejemplo', async ({ browser }) => {
    const ana = await openSession(browser, 'ana');
    const luis = await openSession(browser, 'luis');
    const marta = await openSession(browser, 'marta');
    try {
      const [a, l, m] = [ana.context.request, luis.context.request, marta.context.request];
      const [anaPhone, luisPhone] = [await phoneOf(a), await phoneOf(l)];
      await postChat(l, anaPhone, '¡Buenas! ¿Al final a qué hora quedamos mañana?');
      await postChat(a, luisPhone, 'A las 10 en la biblioteca, en la mesa de siempre');
      await postChat(l, anaPhone, 'Perfecto. Llevo el portátil y revisamos la presentación');
      await postChat(a, luisPhone, 'Genial, ya tengo listas las tres primeras diapositivas');
      await postChat(l, anaPhone, 'Qué bien, entonces solo nos falta la demo 🙌');

      const group = await groupIdByName(a, 'Equipo demo');
      await postGroupMessage(m, group, 'Subí el diseño nuevo a la carpeta compartida');
      await postGroupMessage(l, group, 'Lo acabo de ver, quedó muy limpio');
      await postGroupMessage(a, group, 'Me encanta. ¿Lo mostramos el viernes?');
      await postGroupMessage(m, group, 'Dale, yo preparo la lista de cambios');
    } finally {
      await ana.context.close();
      await luis.context.close();
      await marta.context.close();
    }
  });

  for (const device of Object.keys(DEVICES) as Device[]) {
    test(`acceso (${device})`, async ({ browser }) => {
      const page = await openDevice(browser, device, 'dark', false);
      try {
        await page.goto('/login');
        await expect(page.getByRole('button', { name: 'Entrar' })).toBeVisible();
        await shot(page, device, 'login');
      } finally {
        await page.context().close();
      }
    });

    for (const theme of ['dark', 'light'] as const) {
      test(`panel ${theme} (${device})`, async ({ browser }) => {
        const page = await openDevice(browser, device, theme);
        try {
          await page.goto('/dashboard');
          await expect(page.getByText('Luis', { exact: true }).first()).toBeVisible();
          await shot(page, device, `${theme}-chats`);

          await page.getByRole('tab', { name: 'Estados' }).click();
          await shot(page, device, `${theme}-estados`);

          await page.getByRole('button', { name: 'Abrir ajustes de perfil' }).click();
          await expect(page.getByRole('radiogroup', { name: 'Tema' })).toBeVisible();
          await shot(page, device, `${theme}-perfil`);

          await page.goto('/dashboard');
          await openGroup(page);
          await shot(page, device, `${theme}-grupo`);

          await page.goto('/dashboard');
          await openChat(page, 'Luis');
          await shot(page, device, `${theme}-chat`);
        } finally {
          await page.context().close();
        }
      });
    }
  }
});
