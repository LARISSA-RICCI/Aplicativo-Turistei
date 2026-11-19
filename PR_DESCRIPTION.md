# Pull Request — Ajustes para a Play Store e visual mais realista

**Branch:** `haru/ajustes-play` → `main`  
**App:** Turistei (`com.larissaricci.turistei`, versão 1.0.0 / versionCode 1)

> Esta é a descrição pronta para colar no GitHub quando a branch for enviada. Ainda **não houve push** nem abertura de PR.

## Resumo

Esta PR deixa o Turistei mais perto de um app publicável na Google Play e com cara de produto, não de protótipo desenhado.

O trabalho cobre três frentes:

1. **Estabilizar o projeto** — TypeScript, lint, testes e `expo-doctor` passando; dependências alinhadas ao Expo SDK 54; plugin Babel depreciado removido.
2. **Preparar o Android para a loja** — nome, pacote, versionCode, `eas.json` para gerar AAB, ícone/splash/feature graphic da marca.
3. **Visual e experiência** — fotos realistas no lugar dos emojis/desenhos (praia, cachoeira e cards dos lugares), contraste e área de toque melhores, barra de abas com rótulos, e a tela de Perfil finalmente ligada à autenticação que o app já tinha.

Nenhuma chave secreta foi adicionada. O login real, o backend e a publicação na loja ainda dependem de contas e configurações da Larissa.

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

## O que ainda não entra nesta PR

- Autenticação real no Supabase (Google OAuth) e chaves no `.env.local`.
- Backend de lugares e favoritos (hoje os dados continuam mockados, só que com foto).
- Localização do aparelho e chave do Google Maps no build nativo (o botão “minha localização” no mapa fica desativado de propósito).
- Política de privacidade, conta da Play Console, testers do teste fechado e o `eas login` / `eas init`.

## Checklist

- [x] TypeScript, lint e testes passando localmente
- [x] `expo-doctor` sem pendências
- [x] Changelog atualizado
- [x] Créditos das imagens (`CREDITS.md`)
- [ ] Revisado no emulador ou no aparelho (pendente da Larissa)
- [ ] Push da branch e abertura deste PR no GitHub (ainda não feito)
