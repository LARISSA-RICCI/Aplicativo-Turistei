import { readFileSync } from 'fs';
import { join } from 'path';
import { haversineKm } from '@/lib/geo';
import { PLACES } from '@/data/places';

describe('places data', () => {
  it('has at least one place', () => {
    expect(PLACES.length).toBeGreaterThan(0);
  });

  it('each place has required fields', () => {
    PLACES.forEach((place) => {
      expect(place).toHaveProperty('id');
      expect(place).toHaveProperty('nome');
      expect(place).toHaveProperty('categoria');
      expect(place).toHaveProperty('avaliacao');
      expect(place).toHaveProperty('votos');
      expect(place).toHaveProperty('endereco');
      expect(place).toHaveProperty('preco');
      expect(place).toHaveProperty('emoji');
      expect(place).toHaveProperty('aberto');
    });
  });
});

describe('localização dos lugares', () => {
  it('usa coordenadas de Barretos e não traz distâncias fixas', () => {
    expect(PLACES).toHaveLength(12);
    for (const place of PLACES) {
      expect(place.distancia).toBeUndefined();
      if (place.id === '11') {
        // La Maison Café: unidade não confirmada.
        expect(place.lat).toBeUndefined();
        expect(place.lng).toBeUndefined();
      } else {
        expect(place.endereco).toContain('Barretos - SP');
        expect(haversineKm(-20.557, -48.567, place.lat!, place.lng!)).toBeLessThan(10);
      }
    }
  });

  it('mantém os dados do app iguais aos do seed SQL', () => {
    const sql = readFileSync(
      join(process.cwd(), 'supabase/migrations/20260319120000_init_turistei.sql'),
      'utf8'
    );
    const seed = sql.slice(sql.indexOf('insert into public.places'));
    for (const place of PLACES) {
      const start = seed.indexOf(`  ('${place.id}', `);
      expect(start).toBeGreaterThanOrEqual(0);
      const block = seed.slice(start).split('\n').slice(0, 5).join('\n');
      expect(block).toContain(`'${place.endereco}'`);
      expect(block).toMatch(/\](?:::text\[\])?, NULL,/);
      const coords =
        place.lat == null || place.lng == null ? 'NULL, NULL' : `${place.lat}, ${place.lng}`;
      expect(block).toContain(`   ${coords})`);
    }
  });
});
