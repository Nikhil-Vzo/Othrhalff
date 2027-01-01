/** @jest-environment node */
import { NextRequest } from 'next/server';

const mockGetUser = jest.fn();
const mockFrom = jest.fn();
const mockCreate = jest.fn(() => ({ auth: { getUser: mockGetUser }, from: mockFrom }));
jest.mock('@supabase/supabase-js', () => ({ createClient: (...args: unknown[]) => (mockCreate as jest.Mock)(...args) }));

const me = '00000000-0000-4000-8000-000000000001';
const other = '00000000-0000-4000-8000-000000000002';
const request = (query = '', auth = true) => new NextRequest('https://example.invalid/api/matches' + query, {
  headers: auth ? { Authorization: 'Bearer sample' } : {}
});
let getMatches: typeof import('../../app/api/matches/route').GET;

beforeAll(async () => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.invalid';
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = 'public-test';
  getMatches = (await import('../../app/api/matches/route')).GET;
});

beforeEach(() => {
  jest.clearAllMocks();
  mockGetUser.mockResolvedValue({ data: { user: { id: me } } });
});

test('the conversation fallback requires a verified session and scopes every query to its owner', async () => {
  expect((await getMatches(request('', false))).status).toBe(401);
  expect(mockCreate).not.toHaveBeenCalled();
  mockGetUser.mockResolvedValueOnce({ data: { user: null }, error: { message: 'expired' } });
  expect((await getMatches(request())).status).toBe(401);
  expect((await getMatches(request('?userId=' + other))).status).toBe(403);
  expect(mockFrom).not.toHaveBeenCalled();
  const or = jest.fn(() => ({ order: async () => ({ data: [] }) }));
  mockFrom.mockReturnValueOnce({ select: () => ({ or }) });
  const result = await getMatches(request());
  expect(result.status).toBe(200);
  expect(mockCreate).toHaveBeenCalledWith('https://example.invalid', 'public-test',
    expect.objectContaining({ global: expect.objectContaining({ headers: { Authorization: 'Bearer sample' } }) }));
  expect(mockGetUser).toHaveBeenCalledWith('sample');
  expect(or).toHaveBeenCalledWith('user_a.eq.' + me + ',user_b.eq.' + me);
});

test('a partial failure cannot erase cached conversations with an empty success', async () => {
  mockFrom.mockImplementation((table: string) => {
    if (table === 'profiles') return { select: () => ({ in: async () => ({ error: { message: 'unavailable' } }) }) };
    return {
      select() { return this; }, or() { return this; }, in() { return this; },
      order: async () => ({ data: table === 'matches' ? [{id:'one', user_a: me, user_b: other}] : [] })
    };
  });
  expect((await getMatches(request())).status).toBe(503);
});
