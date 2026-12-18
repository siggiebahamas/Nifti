/* A signed-in shop with NO data, for tests. Every request to the real database is answered here inside the
   test browser, so nothing ever reaches (or is written to) the real Nifti database.
   This is how a brand-new real owner sees Nifti: empty lists everywhere. */
const REF = 'ctryvcloavfpecbrbzxy';
const API = `https://${REF}.supabase.co`;
const UID = '0b0b0b0b-0000-4000-8000-000000000001', BIZ = '0b0b0b0b-0000-4000-8000-0000000000b1', TM = '0b0b0b0b-0000-4000-8000-0000000000c1';
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const JWT = b64({ alg: 'HS256', typ: 'JWT' }) + '.' + b64({ sub: UID, role: 'authenticated', aud: 'authenticated', exp: 4102444800, email: 'owner@example.test' }) + '.sig';
const USER = { id: UID, aud: 'authenticated', role: 'authenticated', email: 'owner@example.test', email_confirmed_at: '2026-12-01T00:00:00Z', app_metadata: { provider: 'email' }, user_metadata: { full_name: 'Test Owner' }, created_at: '2026-12-01T00:00:00Z' };
const SESSION = { access_token: JWT, token_type: 'bearer', expires_in: 3600 * 24 * 365, expires_at: 4102444800, refresh_token: 'fake-refresh', user: USER };
const BUSINESS = { id: BIZ, name: 'Test Shop', type: 'retail', created_at: '2026-12-01T00:00:00Z', catalog_public: false, approval_threshold: null, payment_methods: [], payment_methods_updated_at: null, is_outside: false, outside_contact: null, created_by_business: null, claim_code: null, auto_payment_reminders: true, catalog: [], public_profile: {}, paused_at: null, shared_contact: {}, logistics_partners: [], store: {}, store_slug: null, verified_at: null, verified_until: null, banned_at: null, ban_reason: null, reviewed_at: null, admin_note: null, collection_settings: {}, books_settings: {}, pro_trial_until: null };
const MEMBER = { id: TM, business_id: BIZ, name: 'Test Owner', email: 'owner@example.test', roles: ['Owner'], created_at: '2026-12-01T00:00:00Z', auth_user_id: UID, status: 'active', businesses: BUSINESS };

module.exports = async function fakeShop(ctx, opts) {
  const signedIn = !(opts && opts.signedIn === false);
  // a test can change the shop's own row (e.g. books_settings) without touching other tests
  const BIZROW = Object.assign({}, BUSINESS, (opts && opts.business) || {}), MEM = Object.assign({}, MEMBER, { businesses: BIZROW });
  const blocked = [];
  if (signedIn && !(opts && opts.inject === false)) await ctx.addInitScript(([k, s]) => { try { if (!sessionStorage.getItem('__fk')) { localStorage.setItem(k, s); sessionStorage.setItem('__fk', '1'); } } catch (e) { } }, [`sb-${REF}-auth-token`, JSON.stringify(SESSION)]);
  try { await ctx.routeWebSocket(/supabase\.co/, ws => { ws.onMessage(() => { }); }); } catch (e) { }
  await ctx.route(/supabase\.co/, async route => {
    const req = route.request(), url = new URL(req.url()), p = url.pathname, m = req.method(), one = /vnd\.pgrst\.object/.test(req.headers()['accept'] || '');
    const json = (body, status = 200) => route.fulfill({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'content-range': '0-0/0' }, body: JSON.stringify(body) });
    if (m === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
    if (p.startsWith('/auth/v1/user')) return signedIn ? json(USER) : json({ message: 'no session' }, 401);
    if (p.startsWith('/auth/v1/token')) return signedIn ? json(SESSION) : json({ error: 'invalid_grant' }, 400);
    if (p.startsWith('/auth/v1/logout')) return json({});
    if (p.startsWith('/auth/v1/')) return json({});
    if (p === '/rest/v1/team_members' && m === 'GET') { if (/auth_user_id/.test(url.search)) return json(one ? MEM : [MEM]); return json(one ? MEM : [Object.assign({}, MEM, { businesses: undefined })]); }
    if (p === '/rest/v1/businesses' && m === 'GET') return json(one ? BIZROW : [BIZROW]);
    if (p === '/rest/v1/rpc/my_account_status') return json({ banned: false });
    if (p.startsWith('/rest/v1/rpc/')) return json(null);
    if (p.startsWith('/rest/v1/')) { if (m !== 'GET' && m !== 'HEAD') blocked.push(m + ' ' + p); if (one) return json({ code: 'PGRST116', message: 'no rows', details: null, hint: null }, 406); return json([]); }
    if (p.startsWith('/functions/v1/')) return json({});
    if (p.startsWith('/storage/v1/')) return json([]);
    return json({});
  });
  return { blocked, BUSINESS: BIZROW, SESSION, KEY: `sb-${REF}-auth-token` };
};
