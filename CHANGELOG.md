# Changelog

Todas as mudanças relevantes deste projeto são documentadas neste arquivo.

O formato segue o [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/),
e este projeto adere ao [Versionamento Semântico](https://semver.org/lang/pt-BR/).

## [Não publicado] — 2026-12-29 — localizações e exclusão de conta

- Endereços e coordenadas reais de 11 lugares de Barretos, SP, nos dados do app e no seed do Supabase, com fontes em `docs/localizacoes.md`.
- Remoção das coordenadas fictícias de “La Maison Café”, cuja unidade não foi confirmada; o lugar continua na lista, sem marcador e sem rota.
- Remoção das distâncias fixas: agora a distância só aparece quando é calculada a partir da localização da pessoa.
- Mapa centralizado em Barretos, SP, e endereço exibido na tela do lugar.
- Opção “Excluir conta” no Perfil, com confirmação, tratamento de erros, encerramento da sessão e limpeza dos favoritos locais. A exclusão é feita pela Edge Function `delete-account`, sem chave secreta no app.
- Guia de configuração e política de privacidade atualizados, e rascunho da página pública de exclusão de conta em `docs/exclusao-de-conta.md`.

## [Não publicado] - 2026-12-29

Integração da branch `feature/turistei-mvp-funcional` com `haru/ajustes-play`.

- Favoritos compartilhados entre as telas, com gravação local em sequência e manutenção da sincronização com o Supabase.
- Filtros por categoria, preço e avaliação aplicados aos resultados da busca e ao mapa.
- Busca sem diferenciar acentos e letras maiúsculas, incluindo a descrição dos lugares.

## [Não publicado] — 2026-11-19

Trabalho da branch `haru/ajustes-play`: estabilizar o app, deixar a configuração Android pronta para a Play Store, trocar os desenhos/emojis por fotos realistas e preparar o backend (Supabase), o login real, a localização e os documentos de publicação. Nada disso foi publicado ainda no GitHub nem na loja.

### Adicionado

- Migration SQL em `supabase/migrations/20260319120000_init_turistei.sql` com tabelas `categories`, `places` e `favorites`, políticas RLS e seed dos 12 lugares de demonstração.
- Camada de dados (`lib/catalog.ts`, `CatalogProvider`): busca no Supabase quando há chaves e cai no mock se não houver ou se a rede falhar.
- Sincronização de favoritos com o Supabase quando a pessoa está logada (no aparelho, via AsyncStorage, quando não está).
- Login e cadastro reais por e-mail e senha, além do Google OAuth com redirecionamento `turistei://auth/callback`.
- Pedido de localização com `expo-location` e o botão “Minha localização” no mapa (com cálculo de distância).
- `app.config.js` lê a chave do Google Maps de `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` e não grava a chave no repositório.
- Rascunho da política de privacidade (`docs/politica-de-privacidade.md`) e guia passo a passo (`docs/SETUP.md`).
- Tela in-app `/privacidade` e testes da conversão dos dados, das distâncias e das mensagens de erro do login.
- Configuração de build EAS em `eas.json`, com perfil de produção gerando AAB (`app-bundle`) e perfil de prévia gerando APK.
- Pacote Android `com.larissaricci.turistei`, `versionCode` `1`, `bundleIdentifier` iOS correspondente e nome de exibição **Turistei**.
- Ícone, ícone adaptativo, splash, favicon e feature graphic da Play Store (`assets/store/feature-graphic.png`, 1024×500) com a marca verde e o pin de localização.
- Fotos realistas de stock (Unsplash, Licença Unsplash) nos cards de lugares e nos destaques “Praias” e “Cachoeiras” da busca, com fontes registradas em `CREDITS.md`.
- Componente `PlaceImage`, que exibe a foto do lugar e usa o emoji só como fallback.
- Tela de Perfil ligada ao `useAuth`: nome, e-mail, sair da conta, botão de entrar, ou aviso de modo demonstração quando o Supabase ainda não está configurado.
- Botão **Como chegar** na ficha do lugar, abrindo o Google Maps quando há coordenadas.
- Campo de busca editável na tela de resultados.
- Tokens de tipografia, espaçamento, raios e área mínima de toque (44px) em `constants/theme.ts`.
- Script `npm run typecheck` e dependências de teste (`jest`, `jest-expo`, `@testing-library/react-native`, `@types/jest`).
- Tipos para importar imagens (`.jpg`/`.png`) e mocks de teste para `expo-image` e arquivos de mídia.
- Comentários no `.env.example` sobre a chave do Google Maps (fase posterior) e o aviso para não versionar segredos.

### Alterado

- Telas de Início, Busca, Favoritos, Filtros, Mapa e ficha do lugar passam a ler o catálogo pelo `useCatalog`, não mais só o arquivo mock.
- Tela de login ganhou e-mail e senha (além do Google). O cadastro grava a conta no Supabase e avisa se for preciso confirmar o e-mail.
- `.env.example` e `.gitignore` reforçados para não versionar `.env` nem chaves.
- Pacotes nativos alinhados às versões esperadas pelo Expo SDK 54 (incluindo `expo`, `expo-router`, `datetimepicker` e correlatos). `jest` e `jest-expo` ficaram em `devDependencies`.
- Fundo do splash unificado com a StatusBar (`#F5F5F5`); no tema escuro o splash usa `#1B5E20`. Ícone adaptativo passou a usar o verde da marca (`#2E7D32`) no lugar do azul padrão do Expo.
- Contraste de texto ajustado para WCAG AA no fundo `#F5F5F5`: `textSecondary` `#5F6368`, `textMuted` `#616161`, `error` `#C62828`. As mesmas cores foram sincronizadas no Tailwind.
- Textos pequenos das categorias deixam de usar a cor viva da categoria (que falhava no contraste) e passam a usar a cor de texto padrão; a cor da categoria continua no fundo e na borda.
- Barra de abas flutuante agora mostra os rótulos (Início, Buscar, Favoritos, Perfil), com cor inativa mais legível e recuo no conteúdo para os cards não ficarem escondidos atrás da barra.
- Área de toque dos botões de ícone aumentada para no mínimo 44×44 px (voltar, favoritar, perfil, filtros).
- Corações de favoritar nos cards passaram de emoji para `MaterialIcons`, com o mesmo padrão da ficha do lugar.
- `SearchBar` e o cabeçalho usam ícone de material no lugar de emoji; o sino de notificações (que não fazia nada) virou atalho para o Perfil.
- Telas de login e cadastro usam `KeyboardAvoidingView`; textos ajustados (“Bem-vindo(a)”, “Vamos criar sua conta!”). O pin da tela de login ficou branco, alinhado à marca.
- README atualizado com o resumo da publicação na Play Store, créditos das imagens e o script de typecheck.

### Corrigido

- Erros de TypeScript: `LinkProps` do expo-router deixou de ser tratado como tipo genérico; o mapa passa a resolver `@/components/MapViewWrapper` no TypeScript (arquivo padrão para web/fallback e `.native.tsx` para iOS/Android).
- Avisos de lint: variáveis e importações não usadas em resultados, favoritos, filtros e `PlaceCard`.
- Plugin Babel depreciado `expo-router/babel` removido (já está no `babel-preset-expo` desde o SDK 50).
- Conflito apontado pelo `expo-doctor` entre a cor da StatusBar e a cor de fundo do splash.
- Testes do `PlaceCard` atualizados para a API assíncrona do Testing Library no React 19; os testes passam a ignorar a pasta de mocks.

### Removido

- `components/MapViewWrapper.web.tsx`, substituído pelo `MapViewWrapper.tsx` padrão (o Metro continua usando a versão nativa no aparelho).

## [1.0.0] — 2026-03-17

Versão inicial já existente no repositório (Expo SDK 54, React Native, TypeScript, NativeWind, fluxo de login e dados mockados), antes desta rodada de ajustes para a Play Store.
