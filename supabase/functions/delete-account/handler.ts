interface Result<T> {
  data: T | null;
  error: { message: string; status?: number } | null;
}

interface AuthClient {
  auth: {
    getUser(jwt: string): Promise<Result<{ user: { id: string } | null }>>;
    admin: {
      deleteUser(id: string, shouldSoftDelete?: boolean): Promise<{ error: { message: string } | null }>;
    };
  };
}

export interface DeleteAccountDeps {
  getEnv(name: string): string | undefined;
  createClient(
    url: string,
    key: string,
    options: { auth: { persistSession: boolean; autoRefreshToken: boolean; detectSessionInUrl: boolean } }
  ): AuthClient;
}

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function reply(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json' },
  });
}

function serverKey(getEnv: DeleteAccountDeps['getEnv']): string | undefined {
  const secrets = getEnv('SUPABASE_SECRET_KEYS');
  if (secrets) {
    try {
      const key = (JSON.parse(secrets) as Record<string, unknown>).default;
      if (typeof key === 'string' && key) return key;
    } catch {
      // Usa a chave antiga, se o projeto ainda a disponibilizar.
    }
  }
  return getEnv('SUPABASE_SERVICE_ROLE_KEY') || undefined;
}

export function createDeleteAccountHandler(deps: DeleteAccountDeps) {
  return async (req: Request): Promise<Response> => {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (req.method !== 'POST') return reply(405, { error: 'Método não permitido.' });

    const match = /^Bearer\s+(\S+)$/i.exec(req.headers.get('Authorization') ?? '');
    if (!match) return reply(401, { error: 'Entre na sua conta para excluí-la.' });

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return reply(400, { error: 'Confirme a exclusão da conta.' });
    }
    if (
      !body ||
      typeof body !== 'object' ||
      Array.isArray(body) ||
      (body as Record<string, unknown>).confirm !== true ||
      Object.keys(body).some((key) => key !== 'confirm')
    ) {
      return reply(400, { error: 'Confirme a exclusão da conta.' });
    }

    try {
      const url = deps.getEnv('SUPABASE_URL');
      const key = serverKey(deps.getEnv);
      if (!url || !key) return reply(500, { error: 'Serviço indisponível no momento.' });

      const admin = deps.createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      });

      // O usuário vem somente do token validado pelo Supabase Auth.
      const { data, error } = await admin.auth.getUser(match[1]);
      if (error || !data?.user?.id) {
        if (error?.status && error.status >= 500) {
          return reply(503, { error: 'Serviço indisponível no momento.' });
        }
        return reply(401, { error: 'Sessão inválida ou expirada. Entre novamente.' });
      }

      // Exclusão definitiva; os favoritos são apagados em cascata.
      const deleted = await admin.auth.admin.deleteUser(data.user.id, false);
      if (deleted.error) {
        console.error('Falha ao excluir conta:', deleted.error.message);
        return reply(500, { error: 'Não foi possível excluir a conta.' });
      }
      return reply(200, { deleted: true });
    } catch {
      return reply(500, { error: 'Não foi possível excluir a conta.' });
    }
  };
}
