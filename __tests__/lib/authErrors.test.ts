import { authErrorMessage } from '@/lib/authErrors';

describe('authErrorMessage', () => {
  it('traduz credenciais inválidas', () => {
    expect(authErrorMessage(new Error('Invalid login credentials'))).toBe(
      'E-mail ou senha incorretos.'
    );
  });

  it('devolve um texto genérico quando a mensagem é vazia', () => {
    expect(authErrorMessage('')).toMatch(/tente de novo/i);
  });
});
