import { expect, test } from 'bun:test';
import dashboard from '../src/index';

const get = (path: string) => dashboard.fetch(new Request(`http://dashboard.test${path}`));

test('the metrics count every account on every plan', async () => {
    const response = await get('/api/v1/metrics');
    expect(response.status).toBe(200);
    const { data } = await response.json();
    expect(data).toMatchObject({ mrr: 48260, trialAccounts: 39, churnRate: 1.8 });
    expect(data.activeAccounts).toBe(128 + 342 + 57);
});

test('the activity total matches the list', async () => {
    const { data, total } = await (await get('/api/v1/activity')).json();
    expect(data).not.toBeEmpty();
    expect(total).toBe(data.length);
});

test('the combined view agrees with the metrics route', async () => {
    const [combined, metrics] = await Promise.all([get('/api/dashboard-management'), get('/api/v1/metrics')]);
    expect((await combined.json()).data.summary).toEqual((await metrics.json()).data);
});

test('a page on another origin can read the answers', async () => {
    expect((await get('/api/v1/metrics')).headers.get('Access-Control-Allow-Origin')).toBe('*');
});

test('an unknown path is 404', async () => {
    expect((await get('/api/v1/nothing')).status).toBe(404);
});
