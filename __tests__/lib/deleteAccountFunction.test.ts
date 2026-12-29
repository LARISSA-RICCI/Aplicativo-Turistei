/**
 * @jest-environment node
 */
import { createDeleteAccountHandler } from '../../supabase/functions/delete-account/handler';

function setup(env: Record<string, string | undefined> = {}) {
  const values: Record<string, string | undefined> = {
    SUPABASE_URL: 'https://example.supabase.co',
    SUPABASE_SECRET_KEYS: JSON.stringify({ default: 'server-secret' }),
    ...env,
  };
  const getUser = jest.fn(async (jwt: string) =>
    jwt === 'token-a'
      ? { data: { user: { id: 'user-a' } }, error: null }
      : { data: { user: null }, error: { message: 'invalid', status: 401 } }
  );
  const deleteUser = jest.fn(
    async (_id: string, _soft?: boolean): Promise<{ error: { message: string } | null }> => ({
      error: null,
    })
  );
  const createClient = jest.fn(() => ({ auth: { getUser, admin: { deleteUser } } }));
  const handler = createDeleteAccountHandler({
    getEnv: (name) => values[name],
    createClient,
  });
  return { handler, getUser, deleteUser, createClient };
}

function request(
  options: { token?: string; body?: unknown; method?: string } = {}
): Request {
  const method = options.method ?? 'POST';
  return new Request('https://example.supabase.co/functions/v1/delete-account', {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
    },
    ...(method === 'POST'
      ? { body: JSON.stringify(options.body === undefined ? { confirm: true } : options.body) }
      : {}),
  });
}

describe('função delete-account', () => {
  it('exclui definitivamente apenas a conta do token validado', async () => {
    const t = setup();
    const res = await t.handler(request({ token: 'token-a' }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ deleted: true });
    expect(t.getUser).toHaveBeenCalledWith('token-a');
    expect(t.deleteUser).toHaveBeenCalledTimes(1);
    expect(t.deleteUser).toHaveBeenCalledWith('user-a', false);
    expect(t.createClient.mock.calls[0]).toEqual([
      'https://example.supabase.co',
      'server-secret',
      { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } },
    ]);
  });

  it('recusa pedidos sem login ou com token inválido', async () => {
    const t = setup();
    expect((await t.handler(request())).status).toBe(401);
    expect((await t.handler(request({ token: 'anon-key' }))).status).toBe(401);
    expect(t.deleteUser).not.toHaveBeenCalled();
  });

  it('recusa a exclusão sem confirmação e a tentativa de indicar outro usuário', async () => {
    const t = setup();
    for (const body of [{}, { confirm: false }, { confirm: true, user_id: 'user-b' }, []]) {
      expect((await t.handler(request({ token: 'token-a', body }))).status).toBe(400);
    }
    expect((await t.handler(request({ token: 'token-a', method: 'GET' }))).status).toBe(405);
    expect(t.deleteUser).not.toHaveBeenCalled();
  });

  it('informa falha do servidor sem expor detalhes', async () => {
    const t = setup();
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    t.deleteUser.mockResolvedValueOnce({ error: { message: 'database detail' } });
    const res = await t.handler(request({ token: 'token-a' }));
    expect(res.status).toBe(500);
    expect(await res.text()).not.toContain('database detail');
    log.mockRestore();
  });

  it('aceita a chave antiga somente no servidor', async () => {
    const t = setup({
      SUPABASE_SECRET_KEYS: undefined,
      SUPABASE_SERVICE_ROLE_KEY: 'legacy-server-secret',
    });
    expect((await t.handler(request({ token: 'token-a' }))).status).toBe(200);
    const missing = setup({ SUPABASE_SECRET_KEYS: undefined });
    expect((await missing.handler(request({ token: 'token-a' }))).status).toBe(500);
    expect(missing.deleteUser).not.toHaveBeenCalled();
  });
});
