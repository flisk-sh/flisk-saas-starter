// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

const api = vi.fn<typeof fetch>();

beforeEach(() => {
  // GSAP's ScrollTrigger needs matchMedia and scrollTo, which jsdom does not have.
  vi.stubGlobal('matchMedia', () => ({ matches: false, addListener() {}, removeListener() {} }));
  vi.stubGlobal('scrollTo', () => {});
  vi.stubGlobal('fetch', api);
});

afterEach(() => {
  cleanup();
  api.mockReset();
  vi.unstubAllGlobals();
});

test('shows the numbers from dashboard-api', async () => {
  const { App } = await import('../src/App');
  api.mockResolvedValue(Response.json({ data: { mrr: 1234, mrrGrowth: 5, activeAccounts: 7, trialAccounts: 3, churnRate: 0.5 } }));
  render(<App />);
  expect(await screen.findByText('$1,234')).toBeTruthy();
  expect(screen.getByText(/^Live numbers/)).toBeTruthy();
  expect(String(api.mock.calls[0][0])).toMatch(/\/api\/v1\/metrics$/);
});

test.each([
  ['cannot be reached', () => Promise.reject(new TypeError('fetch failed'))],
  ['answers 500', () => Promise.resolve(new Response(null, { status: 500 }))],
])('says the numbers are samples when dashboard-api %s', async (_label, answer) => {
  const { App } = await import('../src/App');
  api.mockImplementation(answer);
  render(<App />);
  await vi.waitFor(() => expect(api).toHaveBeenCalled());
  expect(await screen.findByText(/^Sample numbers/)).toBeTruthy();
  expect(screen.getByText('$48,260')).toBeTruthy();
});
