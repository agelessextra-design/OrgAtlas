import { expect, test as base } from '@playwright/test';

export const test = base.extend<{ consoleCleanPage: undefined }>({
  consoleCleanPage: [async ({ page, baseURL }, use) => {
    const failures: string[] = [];
    if (!baseURL) throw new Error('The console-clean fixture requires a Playwright baseURL.');
    const baseOrigin = new URL(baseURL).origin;

    page.on('console', (message) => {
      if (message.type() === 'error' || message.type() === 'warning') {
        failures.push(`console.${message.type()}: ${message.text()}`);
      }
    });
    page.on('pageerror', (error) => {
      failures.push(`pageerror: ${error.message}`);
    });
    page.on('requestfailed', (request) => {
      if (new URL(request.url()).origin === baseOrigin) {
        failures.push(`requestfailed: ${request.method()} ${request.url()} (${request.failure()?.errorText ?? 'unknown error'})`);
      }
    });
    page.on('response', (response) => {
      if (new URL(response.url()).origin === baseOrigin && response.status() >= 400) {
        failures.push(`HTTP ${String(response.status())}: ${response.request().method()} ${response.url()}`);
      }
    });

    await use(undefined);
    expect(failures, failures.join('\n')).toEqual([]);
  }, { auto: true }]
});

export { expect } from '@playwright/test';
