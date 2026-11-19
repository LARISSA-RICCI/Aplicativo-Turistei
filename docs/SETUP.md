# Como configurar o Turistei (guia passo a passo)

Siga esta lista na ordem. Você não precisa fazer tudo no mesmo dia. Enquanto o Supabase não estiver configurado, o app continua abrindo em **modo demonstração**, com os lugares de exemplo salvos no próprio celular.

As chaves (Supabase, Google, Maps) entram só no arquivo `.env.local` na raiz do projeto. **Nunca cole essas chaves no GitHub nem no código.**

---

## 1. Criar o projeto no Supabase

1. Acesse [https://supabase.com](https://supabase.com) e crie uma conta (pode usar o GitHub).
2. Clique em **New project**.
3. Escolha um nome (por exemplo, `turistei`), uma senha forte para o banco e a região mais próxima (São Paulo, se aparecer).
4. Espere o projeto ficar pronto (alguns minutos).
5. No menu, abra **Project Settings** (engrenagem) > **API**.
6. Copie:
   - **Project URL** (algo como `https://abcdefgh.supabase.co`)
   - **anon public** key (é uma chave longa; essa pode ir no app. A chave **service_role** é secreta: não copie ela para o aplicativo.)

---

## 2. Rodar a migration (criar as tabelas e os dados de exemplo)

1. No Supabase, abra **SQL Editor**.
2. Clique em **New query**.
3. Abra no computador o arquivo `supabase/migrations/20260319120000_init_turistei.sql` deste projeto.
4. Copie o conteúdo inteiro, cole no editor e clique em **Run**.
5. Se der certo, você verá as tabelas `categories`, `places` e `favorites` em **Table Editor**, com os 5 tipos de lugar e os 12 lugares de demonstração.

Essa migration também liga a **segurança por linha (RLS)**: qualquer pessoa pode *ler* lugares e categorias; só a dona da conta vê e altera os *próprios* favoritos.

---

## 3. Criar o arquivo `.env.local`

Na pasta raiz do projeto (junto do `package.json`):

```bash
cp .env.example .env.local
```

Abra o `.env.local` e preencha:

```
EXPO_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=cole-aqui-a-anon-key
```

Reinicie o Expo depois de salvar (`npx expo start`). O app passa a tentar buscar os lugares no Supabase e o login deixa de ser só demonstração.

---

## 4. Configurar o login com e-mail e o Google

### 4.1 E-mail e senha

1. No Supabase, vá em **Authentication** > **Providers**.
2. Confira se **Email** está habilitado.
3. Em desenvolvimento, você pode desativar **Confirm email** para testar o cadastro sem abrir a caixa de entrada. Na hora de publicar, é mais seguro deixar a confirmação ligada.
4. Em **Authentication** > **URL Configuration**, preencha:
   - **Site URL:** `turistei://`
   - **Redirect URLs** (adicione uma por linha):
     - `turistei://auth/callback`
     - `turistei://`
     - Se for testar no **Expo Go**, inclua também o endereço que o Expo mostrar (começa com `exp://`).

O app usa o redirecionamento `turistei://auth/callback` no build publicado (o `scheme` já está no `app.json`).

### 4.2 Google (OAuth)

1. Acesse o [Google Cloud Console](https://console.cloud.google.com/).
2. Crie um projeto (ou use um existente) e abra **APIs e serviços** > **Tela de consentimento OAuth**. Preencha o nome do app (Turistei) e o seu e-mail.
3. Em **Credenciais**, crie um **ID do cliente OAuth**:
   - Tipo **Aplicativo da Web**.
   - Em **URIs de redirecionamento autorizados**, cole a callback do Supabase:
     `https://SEU-PROJETO.supabase.co/auth/v1/callback`
     (troque `SEU-PROJETO` pelo mesmo prefixo da Project URL).
4. Copie o **Client ID** e o **Client Secret**.
5. Volte ao Supabase > **Authentication** > **Providers** > **Google**, ative o provedor e cole o Client ID e o Client Secret. Salve.

Se o login com Google abrir e voltar sem entrar, confira se as Redirect URLs do passo 4.1 estão exatamente iguais e se o Client Secret está correto.

---

## 5. Chave do Google Maps (para o app publicado)

No Expo Go o mapa costuma funcionar sem chave. No **APK/AAB** publicado, o Android e o iOS precisam de uma chave.

1. No Google Cloud, ative as APIs **Maps SDK for Android** e, se for gerar iOS, **Maps SDK for iOS**.
2. Crie uma chave em **Credenciais** > **Chave de API**.
3. Restrinja a chave ao seu pacote Android `com.larissaricci.turistei` (e à impressão digital do certificado quando você tiver o keystore do EAS).
4. Coloque no `.env.local`, **sem aspas e sem commitar o arquivo**:

```
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=cole-aqui-a-chave
```

O `app.config.js` lê essa variável e injeta a chave só no momento do build. Ela **não** está no código nem no GitHub.

---

## 6. Rodar o app no celular

```bash
npm install
npx expo start
```

Confira: cadastro e login por e-mail, “Continuar com Google”, favoritar um lugar logada (ele deve voltar se você sair e entrar de novo) e o botão de localização no mapa (o sistema vai pedir permissão).

---

## 7. Entrar na Expo e gerar o build (EAS)

1. Crie uma conta em [https://expo.dev](https://expo.dev), se ainda não tiver.
2. No computador, na pasta do projeto:

```bash
npx eas-cli login
npx eas-cli init
```

O `eas init` grava um `projectId` no `app.json` / `app.config.js`. Isso pode ser commitado; não é uma senha.

3. Para testar um APK:

```bash
npx eas-cli build -p android --profile preview
```

4. Para a Play Store (AAB de produção):

```bash
npx eas-cli build -p android --profile production
```

O perfil de produção já está no `eas.json`.

---

## 8. Google Play Console (quando for publicar)

1. Crie a conta de desenvolvedor em [https://play.google.com/console](https://play.google.com/console). Há uma taxa única de US$ 25 e verificação de identidade.
2. Crie o app Turistei, envie o AAB e preencha a ficha: nome, descrição, ícone, o feature graphic em `assets/store/feature-graphic.png`, capturas de tela, classificação de conteúdo e o formulário de segurança de dados.
3. Publique a política de privacidade (`docs/politica-de-privacidade.md`) em um link público e cole essa URL na ficha e no app.
4. Se a sua conta pessoal foi criada depois de 13/11/2023, a Play pede um **teste fechado com pelo menos 12 pessoas inscritas por 14 dias seguidos** antes da produção. Se alguém sair e voltar, a contagem dessa pessoa recomeça.

Há um resumo também no `README.md`.

---

## Problemas comuns

- **O app continua em modo demonstração:** o `.env.local` não foi lido. Confira o nome do arquivo, as variáveis `EXPO_PUBLIC_...` e reinicie o Expo.
- **Erro ao rodar o SQL:** a migration já foi executada. Ela usa `on conflict` e pode rodar de novo; se a mensagem for outra, copie o erro e me encaminhe.
- **Login Google não volta para o app:** Redirect URLs no Supabase e a URI `https://SEU-PROJETO.supabase.co/auth/v1/callback` no Google Cloud.
- **Mapa em branco no APK:** falta a chave `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` no ambiente do build (EAS também precisa dessa variável no segredo do projeto, ou no `.env.local` usado no build).
