import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '@/lib/supabase';

export type DeleteAccountResult =
  | { deleted: false; error: string }
  | { deleted: true; warnings: string[] };

const FAILURE =
  'Não foi possível confirmar a exclusão da conta. Verifique sua conexão e tente novamente.';

// Remove a sessão salva se o Supabase falhar ao encerrá-la após a exclusão.
async function clearStoredSession(): Promise<boolean> {
  try {
    const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
    if (!url) return false;
    const key = `sb-${new URL(url).hostname.split('.')[0]}-auth-token`;
    await AsyncStorage.multiRemove([key, `${key}-code-verifier`, `${key}-user`]);
    return true;
  } catch {
    return false;
  }
}

export async function deleteAccount(
  expectedUserId: string,
  clearFavorites: () => Promise<void>
): Promise<DeleteAccountResult> {
  if (!supabase) {
    return { deleted: false, error: 'O login não está disponível no momento.' };
  }

  try {
    const { data, error } = await supabase.auth.getSession();
    const session = data.session;
    if (error || !session || session.user.id !== expectedUserId) {
      return {
        deleted: false,
        error: 'Sua sessão expirou ou foi alterada. Entre novamente para excluir a conta.',
      };
    }

    const result = await supabase.functions.invoke('delete-account', {
      method: 'POST',
      headers: { Authorization: `Bearer ${session.access_token}` },
      body: { confirm: true },
    });
    if (result.error || result.data?.deleted !== true) {
      return { deleted: false, error: FAILURE };
    }
  } catch {
    return { deleted: false, error: FAILURE };
  }

  const warnings: string[] = [];
  // Limpa antes de sair para que os favoritos antigos não voltem a ser carregados.
  try {
    await clearFavorites();
  } catch {
    warnings.push(
      'Não foi possível apagar os favoritos salvos neste aparelho. Limpe os dados do Turistei nas configurações do celular.'
    );
  }

  let signedOut = false;
  for (let attempt = 0; attempt < 2 && !signedOut; attempt++) {
    try {
      const { error } = await supabase.auth.signOut({ scope: 'local' });
      signedOut = !error;
    } catch {
      signedOut = false;
    }
  }
  if (!signedOut) {
    await clearStoredSession();
    warnings.push(
      'Não foi possível encerrar a sessão automaticamente. Saia da conta na tela Perfil ou feche e abra o aplicativo novamente.'
    );
  }

  return { deleted: true, warnings };
}
