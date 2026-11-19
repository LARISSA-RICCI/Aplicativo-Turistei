const MESSAGES: Record<string, string> = {
  'Invalid login credentials': 'E-mail ou senha incorretos.',
  'User already registered': 'Este e-mail já possui uma conta.',
  'Email not confirmed': 'Confirme seu e-mail antes de entrar. Olhe a caixa de entrada.',
  'Password should be at least 6 characters': 'A senha deve ter no mínimo 6 caracteres.',
  'Signup requires a valid password': 'Informe uma senha válida.',
  'Unable to validate email address: invalid format': 'E-mail inválido.',
  'Login com Google cancelado': 'Login com Google cancelado.',
  'Supabase não configurado': 'O login ainda não está configurado neste aparelho.',
};

export function authErrorMessage(error: unknown): string {
  const raw =
    error instanceof Error ? error.message : typeof error === 'string' ? error : '';
  if (!raw) return 'Não foi possível concluir. Tente de novo.';
  return MESSAGES[raw] ?? raw;
}
