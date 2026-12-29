# Pull Request — Ajustes para a Play Store e visual mais realista

**Branch:** `haru/ajustes-play` → `main`  
**App:** Turistei (`com.larissaricci.turistei`, versão 1.0.0 / versionCode 1)

> Esta é a descrição pronta para colar no GitHub quando a branch for enviada. Ainda **não houve push** nem abertura de PR.

## Resumo

Esta PR deixa o Turistei mais perto de um app publicável na Google Play e com cara de produto, não de protótipo desenhado.

O trabalho cobre estas frentes:

1. **Estabilizar o projeto** — TypeScript, lint, testes e `expo-doctor` passando; dependências alinhadas ao Expo SDK 54; plugin Babel depreciado removido.
2. **Preparar o Android para a loja** — nome, pacote, versionCode, `eas.json` para gerar AAB, ícone/splash/feature graphic da marca.
3. **Visual e experiência** — fotos realistas no lugar dos emojis/desenhos, contraste e área de toque melhores, barra de abas com rótulos, e a tela de Perfil ligada à autenticação.
4. **Backend e login (fase 2, prontos no código)** — migration do Supabase com RLS, camada de dados com fallback para o mock, favoritos sincronizados quando há login, cadastro/login por e-mail e Google com redirect `turistei://auth/callback`.
5. **Mapa e localização (fase 3, prontos no código)** — `expo-location`, botão “Minha localização” e chave do Maps lida do ambiente, sem commitar segredo.
6. **Documentos** — rascunho da política de privacidade, guia `docs/SETUP.md` e esta descrição de PR.

Nenhuma chave secreta foi adicionada. Ligar o backend e publicar na loja ainda dependem das contas e configurações da Larissa (passo a passo em `docs/SETUP.md`).

## O que mudou

### Ferramentas e qualidade

- Pacotes do Expo SDK 54 atualizados para as versões esperadas pelo `expo-doctor` (18/18 checks).
- Jest, Jest-Expo e Testing Library instalados em `devDependencies`; script `npm run typecheck` adicionado.
- `Link` tipado corretamente com o `LinkProps` atual do expo-router.
- `MapViewWrapper` resolve no TypeScript: o fallback ficou em `MapViewWrapper.tsx` e o mapa nativo em `MapViewWrapper.native.tsx`.
- Lint limpo (importações e variáveis não usadas removidas).
- Testes do `PlaceCard` adaptados à API assíncrona do React 19. **`npm run typecheck`, `npm run lint` e `npm test` passam.**

### Play Store e identidade visual

- `app.json`: nome **Turistei**, `android.package` `com.larissaricci.turistei`, `versionCode` 1, `bundleIdentifier` iOS, `primaryColor` `#2E7D32`.
- Splash e StatusBar com a mesma cor de fundo (`#F5F5F5`), encerrando o aviso do doctor.
- `eas.json` com perfis `development`, `preview` (APK) e `production` (AAB).
- Ícone, ícone adaptativo, splash e favicon novos (pin branco no verde da marca), no lugar dos logos padrão do React/Expo.
- Feature graphic 1024×500 em `assets/store/feature-graphic.png`, pronto para a ficha da loja.

### Fotos e interface

- Cards de lugar, ficha do lugar, mapa e destaques da busca usam fotos reais (Unsplash, licença livre, créditos em `CREDITS.md`). O emoji só aparece se faltar imagem.
- Cores de texto ajustadas para contraste WCAG AA; rótulos de categoria não usam mais laranja/vermelho/verde vivo em texto pequeno.
- Botões de ícone com no mínimo 44×44 px; favoritar com ícone de material, não emoji.
- Abas com rótulos visíveis e padding para o conteúdo não ficar atrás da barra flutuante.
- Perfil com avatar, nome/e-mail, sair ou entrar, e aviso de modo demonstração se o Supabase não estiver configurado.
- “Como chegar” abre o Google Maps quando o lugar tem latitude e longitude.
- Busca nos resultados é editável; teclado não cobre os formulários de login e cadastro.

## Como testar

```bash
npm install
npm run typecheck
npm run lint
npm test
npx expo start
```

No Expo Go ou emulador, conferir especialmente:

- [ ] Home, busca, resultados, favoritos e ficha do lugar mostram fotos (não só emojis).
- [ ] Os cards “Praias” e “Cachoeiras” na busca usam fotos e disparam a pesquisa.
- [ ] A barra inferior mostra os quatro nomes e não cobre o último card.
- [ ] Favoritar funciona nos cards e na ficha; o botão “Salvar” muda para “Remover dos favoritos”.
- [ ] “Como chegar” abre o Maps.
- [ ] Perfil: em modo demonstração aparece o aviso; com Supabase configurado, dá para entrar e sair.
- [ ] Contraste do texto secundário está legível em fundo cinza claro.
- [ ] Com `.env.local` preenchido e a migration rodada: cadastro por e-mail, login, Google e favoritos que voltam depois de sair e entrar.
- [ ] No mapa, “Minha localização” pede permissão e centraliza o mapa.
- [ ] A tela `/privacidade` abre a partir do cadastro.

### Backend, login e mapa

- Migration em `supabase/migrations/` (categorias, lugares, favoritos + RLS + seed).
- O app usa o Supabase quando `.env.local` está preenchido; se não estiver, cai no mock automaticamente.
- Favoritos sobem para a conta logada e permanecem no aparelho no modo demonstração.
- Login e cadastro por e-mail; Google OAuth com `turistei://auth/callback` (documentado no guia).
- Botão “Minha localização” pede permissão, centraliza o mapa e atualiza as distâncias.
- Política de privacidade (rascunho) e tela `/privacidade`. Guia completo em `docs/SETUP.md`.

## O que ainda depende da Larissa (não entra como código neste momento)

- Criar o projeto no Supabase, rodar a migration e preencher o `.env.local`.
- Configurar o Google OAuth (Client ID/secret) e as Redirect URLs (`turistei://auth/callback`).
- Criar a chave do Google Maps e colocá-la só no ambiente de build.
- Publicar a política de privacidade em um link público e preencher o e-mail de contato.
- Conta Expo (`eas login`, `eas init`), conta da Play Console (US$ 25) e os 12 testers do teste fechado, se a conta for pessoal e recente.

## Checklist

- [x] TypeScript, lint e testes passando localmente
- [x] `expo-doctor` sem pendências
- [x] Changelog atualizado
- [x] Créditos das imagens (`CREDITS.md`)
- [ ] Revisado no emulador ou no aparelho (pendente da Larissa)
- [ ] Push da branch e abertura deste PR no GitHub (ainda não feito)

### Localizações reais e exclusão de conta

- 11 lugares agora têm endereço e coordenadas reais em Barretos, SP, nos dados do app e no seed do Supabase. As fontes estão em `docs/localizacoes.md`.
- “La Maison Café” foi mantido, mas sem coordenadas, porque não foi possível confirmar qual unidade ele representa. Ele não aparece no mapa e fica sem rota até ser verificado.
- O mapa abre centralizado em Barretos, e as distâncias fixas foram removidas: a distância é calculada somente com a localização da pessoa.
- O seed inicial foi corrigido na própria migration, já que a documentação e o repositório indicam que o Supabase ainda não foi criado. Se ela já tiver sido executada, pode ser executada novamente.
- **Perfil > Excluir conta** aparece somente para quem está logado. Após a confirmação, a Edge Function `delete-account` exclui apenas a conta autenticada e seus favoritos; o app limpa os favoritos locais e encerra a sessão.
- Política de privacidade atualizada no documento e no app. O conteúdo da página pública de exclusão está em `docs/exclusao-de-conta.md`.

Pendências desta mudança:

- Publicar a Edge Function `delete-account` conforme a seção 2.1 de `docs/SETUP.md`.
- Preencher o e-mail de contato, publicar a página de exclusão e informar o link na Play Console.
- Confirmar a unidade de “La Maison Café” e conferir o ponto da “Panificadora União”, cujas fontes divergem.

Validação desta mudança: typecheck, lint, 37 testes e `expo-doctor` (18/18). Não foi possível testar em um projeto Supabase real nem em um aparelho.
