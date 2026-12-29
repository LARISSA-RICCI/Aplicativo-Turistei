import { PLACES } from '@/data/places';
import { formatDistanceKm, haversineKm } from '@/lib/geo';
import { idsToAddRemotely, mergeFavoriteIds } from '@/lib/favorites';
import { mapCategoryRow, mapPlaceRow, withDistance } from '@/lib/mappers';

describe('haversineKm e formatDistanceKm', () => {
  it('calcula cerca de zero para o mesmo ponto', () => {
    expect(haversineKm(-20.557, -48.567, -20.557, -48.567)).toBeCloseTo(0, 5);
  });

  it('formata metros e quilômetros em pt-BR', () => {
    expect(formatDistanceKm(0.05)).toBe('100 m');
    expect(formatDistanceKm(0.4)).toBe('400 m');
    expect(formatDistanceKm(1.2)).toBe('1,2 km');
  });
});

describe('mapPlaceRow e mapCategoryRow', () => {
  it('traduz uma categoria do Supabase', () => {
    expect(
      mapCategoryRow({ id: '1', nome: 'Restaurantes', emoji: '🍽️', cor: '#E53935' })
    ).toEqual({
      id: '1',
      nome: 'Restaurantes',
      emoji: '🍽️',
      cor: '#E53935',
    });
  });

  it('traduz um lugar e usa o nome da categoria no join', () => {
    const place = mapPlaceRow({
      id: '1',
      nome: 'Sabor Tropeiro',
      categoria_id: '1',
      avaliacao: '4.8',
      votos: 980,
      endereco: 'Barretos, SP',
      preco: 'R$$',
      emoji: '🍽️',
      aberto: true,
      descricao: 'Culinária tropeira',
      comodidades: ['Wi-Fi'],
      distancia: '1,2 km',
      imagem_url: 'https://example.com/foto.jpg',
      lat: -20.557,
      lng: -48.567,
      categories: { nome: 'Restaurantes' },
    });
    expect(place.nome).toBe('Sabor Tropeiro');
    expect(place.categoria).toBe('Restaurantes');
    expect(place.avaliacao).toBe(4.8);
    expect(place.imagemUrl).toBe('https://example.com/foto.jpg');
    expect(place.descricao).toBe('Culinária tropeira');
  });
});

describe('withDistance', () => {
  it('preenche a distância quando há coordenadas', () => {
    const [place] = withDistance(
      [
        {
          id: '1',
          nome: 'Teste',
          categoria: 'Bares',
          avaliacao: 4,
          votos: 1,
          endereco: 'Barretos, SP',
          preco: 'R$',
          emoji: '🍺',
          aberto: true,
          lat: -20.557,
          lng: -48.567,
        },
      ],
      { lat: -20.557, lng: -48.567 }
    );
    expect(place.distancia).toBe('100 m');
  });
});

describe('lugar sem coordenadas', () => {
  it('não calcula distância e converte coordenadas nulas do banco', () => {
    const unknown = PLACES.find((place) => place.id === '11')!;
    const stale = { ...unknown, distancia: '1,3 km' };
    expect(withDistance([unknown], { lat: -20.557, lng: -48.567 })[0].distancia).toBeUndefined();
    expect(withDistance([stale], { lat: -20.557, lng: -48.567 })[0].distancia).toBeUndefined();

    const row = mapPlaceRow({
      id: '11',
      nome: 'La Maison Café',
      categoria_id: '5',
      avaliacao: 4.6,
      votos: 420,
      endereco: 'Barretos, SP',
      preco: 'R$',
      emoji: '☕',
      aberto: true,
      descricao: null,
      comodidades: null,
      distancia: null,
      imagem_url: null,
      lat: null,
      lng: null,
    });
    expect(row.lat).toBeUndefined();
    expect(row.lng).toBeUndefined();
    expect(row.distancia).toBeUndefined();
  });
});

describe('favoritos', () => {
  it('mescla remotos e locais sem repetir', () => {
    expect(mergeFavoriteIds(['1', '2'], ['2', '3'])).toEqual(['1', '2', '3']);
  });

  it('descobre o que ainda falta enviar ao servidor', () => {
    expect(idsToAddRemotely(['1'], ['1', '4', '5'])).toEqual(['4', '5']);
  });
});
