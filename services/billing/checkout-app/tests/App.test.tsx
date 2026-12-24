// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { App } from '../src/App';

const plans = [{ id: 'team', name: 'Team', price: 77, interval: 'month', features: ['Everything'] }];
const session = {
  sessionId: 'cs_test_1',
  planName: 'Team',
  amount: 77,
  interval: 'month',
  checkoutUrl: 'https://billing.test/checkout/cs_test_1',
  status: 'requires_payment_method',
};
const api = vi.fn<typeof fetch>();

beforeEach(() => vi.stubGlobal('fetch', api));

afterEach(() => {
  cleanup();
  api.mockReset();
  vi.unstubAllGlobals();
});

test('shows the plans from billing-api and starts a checkout for the chosen one', async () => {
  api.mockResolvedValueOnce(Response.json({ data: plans })).mockResolvedValueOnce(Response.json({ data: session }));
  render(<App />);
  fireEvent.click(await screen.findByRole('button', { name: 'Subscribe to Team' }));
  expect(await screen.findByText('cs_test_1')).toBeTruthy();
  const [url, init] = api.mock.calls[1];
  expect(String(url)).toMatch(/\/api\/v1\/checkout-session$/);
  expect(JSON.parse(String(init?.body))).toEqual({ planId: 'team' });
});

test('shows sample plans and an error while billing-api is down', async () => {
  api.mockRejectedValue(new TypeError('fetch failed'));
  render(<App />);
  expect(screen.getByText(/^Sample plans/)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Subscribe to Growth' }));
  expect(await screen.findByText(/Couldn't reach billing-api/)).toBeTruthy();
});
