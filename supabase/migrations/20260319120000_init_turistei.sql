-- Turistei: categorias, lugares, favoritos e políticas de segurança (RLS)
-- Execute este arquivo no SQL Editor do Supabase (ou via CLI: supabase db push).
-- A seed reproduz os dados de demonstração atuais do app (data/places.ts e data/categories.ts).

create table if not exists public.categories (
  id text primary key,
  nome text not null unique,
  emoji text not null,
  cor text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.places (
  id text primary key,
  nome text not null,
  categoria_id text not null references public.categories (id) on delete restrict,
  avaliacao numeric(2, 1) not null check (avaliacao >= 0 and avaliacao <= 5),
  votos integer not null default 0 check (votos >= 0),
  endereco text not null,
  preco text not null,
  emoji text not null,
  aberto boolean not null default true,
  descricao text,
  comodidades text[] not null default '{}',
  distancia text,
  imagem_url text,
  lat double precision,
  lng double precision,
  created_at timestamptz not null default now()
);

create table if not exists public.favorites (
  user_id uuid not null references auth.users (id) on delete cascade,
  place_id text not null references public.places (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, place_id)
);

create index if not exists places_categoria_id_idx on public.places (categoria_id);
create index if not exists favorites_user_id_idx on public.favorites (user_id);

alter table public.categories enable row level security;
alter table public.places enable row level security;
alter table public.favorites enable row level security;

-- Qualquer pessoa pode ler categorias e lugares (app de descoberta).
-- Inclusão, alteração e exclusão só pelo painel/service role (sem policy de escrita).
drop policy if exists "Categorias visiveis para todos" on public.categories;
create policy "Categorias visiveis para todos"
  on public.categories
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Lugares visiveis para todos" on public.places;
create policy "Lugares visiveis para todos"
  on public.places
  for select
  to anon, authenticated
  using (true);

-- Favoritos: cada usuário autenticado só vê e altera os próprios.
drop policy if exists "Usuario le os proprios favoritos" on public.favorites;
create policy "Usuario le os proprios favoritos"
  on public.favorites
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Usuario adiciona os proprios favoritos" on public.favorites;
create policy "Usuario adiciona os proprios favoritos"
  on public.favorites
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Usuario remove os proprios favoritos" on public.favorites;
create policy "Usuario remove os proprios favoritos"
  on public.favorites
  for delete
  to authenticated
  using (auth.uid() = user_id);

-- Dados iniciais (demonstração). ON CONFLICT permite rodar o script de novo.
insert into public.categories (id, nome, emoji, cor) values
  ('1', 'Restaurantes', '🍽️', '#E53935'),
  ('2', 'Bares', '🍺', '#FB8C00'),
  ('3', 'Pubs', '🎸', '#7B1FA2'),
  ('4', 'Padarias', '🥐', '#8D6E63'),
  ('5', 'Cafeterias', '☕', '#43A047')
on conflict (id) do update set
  nome = excluded.nome,
  emoji = excluded.emoji,
  cor = excluded.cor;

insert into public.places (
  id, nome, categoria_id, avaliacao, votos, endereco, preco, emoji, aberto,
  descricao, comodidades, distancia, imagem_url, lat, lng
) values
  ('1', 'Sabor Tropeiro', '1', 4.8, 980, 'Av. Centenário da Abolição, 555 - América, Barretos - SP', 'R$$', '🍽️', true,
   'Culinária tropeira autêntica em ambiente acolhedor.',
   array['Estacion.', 'Wi-Fi'], NULL,
   'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=900&q=75',
   -20.5663247, -48.5854307),
  ('2', 'Santina Restaurante', '1', 4.8, 292, 'Rua 14, 447 - Centro, Barretos - SP', 'R$$', '🍝', true,
   'Massas artesanais e pratos italianos.',
   array['Estacion.', 'Wi-Fi', 'Ar condicionado'], NULL,
   'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=900&q=75',
   -20.556343, -48.5671167),
  ('3', 'Leopoldina Gastronomia', '1', 4.6, 150, 'Av. Sacadura Cabral, 866 - Aeroporto, Barretos - SP', 'R$$', '🍕', true,
   'Pizzaria e gastronomia variada.',
   array['Estacion.', 'Delivery'], NULL,
   'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=75',
   -20.567629, -48.565255),
  ('4', 'Saikoo Sushi Lounge', '1', 4.8, 809, 'Rua 26, 269 - Centro, Barretos - SP', 'R$$$', '🍱', false,
   'Sushi e culinária japonesa premium.',
   array['Estacion.', 'Wi-Fi', 'Reservas'], NULL,
   'https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=900&q=75',
   -20.5525, -48.57662),
  ('5', 'Boa Sorte Bar do Alcebíades', '2', 4.4, 1129, 'Rua 32, 187 - Centro, Barretos - SP', 'R$$', '🍺', true,
   'Bar tradicional com petiscos e chopp gelado.',
   array['Estacion.'], NULL,
   'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=900&q=75',
   -20.5532182, -48.5796916),
  ('6', 'Boiadeiro Choperia', '2', 4.4, 1386, 'Rua VN 16 Edmundo Martins, 302 - Vida Nova, Barretos - SP', 'R$$', '🍻', true,
   'Choperia com ambiente descontraído.',
   array['Estacion.', 'Wi-Fi'], NULL,
   'https://images.unsplash.com/photo-1436076863939-06870fe779c2?auto=format&fit=crop&w=900&q=75',
   -20.5852188, -48.5336256),
  ('7', 'Água Doce Cachaçaria', '3', 4.5, 1098, 'Rua 14, 245 - Primavera, Barretos - SP', 'R$$', '🎸', false,
   'Cachaçaria com música ao vivo.',
   array['Estacion.', 'Wi-Fi'], NULL,
   'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=900&q=75',
   -20.5508591, -48.570594),
  ('8', 'Samauma American Bar', '3', 4.4, 67, 'Rua 22, 267, Barretos - SP', 'R$$', '🎵', true,
   'Bar temático com drinks especiais.',
   array['Wi-Fi'], NULL,
   'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=900&q=75',
   -20.5506, -48.575741),
  ('9', 'La Maison 22 Street', '4', 4.5, 310, 'Rua 22, 1014 - Centro, Barretos - SP', 'R$', '🥐', true,
   'Padaria e confeitaria artesanal.',
   array['Wi-Fi'], NULL,
   'https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&w=900&q=75',
   -20.56123, -48.56855),
  ('10', 'Panificadora União', '4', 4.2, 60, 'Av. João Baroni, 1450, Barretos - SP', 'R$', '🍞', false,
   'Padaria tradicional com pães frescos.',
   array[]::text[], NULL,
   'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=75',
   -20.5795597, -48.5676729),
  ('11', 'La Maison Café', '5', 4.6, 420, 'Barretos, SP', 'R$', '☕', true,
   'Café especial e doces.',
   array['Wi-Fi', 'Ar condicionado'], NULL,
   'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=75',
   NULL, NULL),
  ('12', 'Empório da Amizade', '5', 4.5, 199, 'Rua 24, 1252 - Centro, Barretos - SP', 'R$', '🫖', true,
   'Café e lanches em ambiente aconchegante.',
   array['Wi-Fi'], NULL,
   'https://images.unsplash.com/photo-1493857671505-72967e2e2760?auto=format&fit=crop&w=900&q=75',
   -20.55947, -48.5708)
on conflict (id) do update set
  nome = excluded.nome,
  categoria_id = excluded.categoria_id,
  avaliacao = excluded.avaliacao,
  votos = excluded.votos,
  endereco = excluded.endereco,
  preco = excluded.preco,
  emoji = excluded.emoji,
  aberto = excluded.aberto,
  descricao = excluded.descricao,
  comodidades = excluded.comodidades,
  distancia = excluded.distancia,
  imagem_url = excluded.imagem_url,
  lat = excluded.lat,
  lng = excluded.lng;
