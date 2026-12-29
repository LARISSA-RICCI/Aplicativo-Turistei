import * as Linking from 'expo-linking';

/**
 * URL de retorno do login (Google e confirmação de e-mail).
 * No app publicado (ou dev client) fica `turistei://auth/callback`.
 * No Expo Go fica algo como `exp://192.168.0.1:8081/--/auth/callback`.
 */
export function getAuthRedirectUrl(): string {
  return Linking.createURL('auth/callback');
}

/** Valor que deve ser cadastrado no Supabase (Redirect URLs) para o app publicado. */
export const AUTH_REDIRECT_URI = 'turistei://auth/callback';
