import type { ImageSourcePropType } from 'react-native';
import { PLACE_IMAGES } from './placeImages';

export interface Place {
  id: string;
  nome: string;
  categoria: string;
  avaliacao: number;
  votos: number;
  endereco: string;
  preco: string;
  emoji: string;
  aberto: boolean;
  descricao?: string;
  comodidades?: string[];
  distancia?: string;
  imagem?: ImageSourcePropType;
  imagemUrl?: string;
  lat?: number;
  lng?: number;
}

// Endereços e coordenadas consultados em fontes públicas: docs/localizacoes.md.
// A distância só é calculada quando a pessoa compartilha a localização.
export const PLACES: Place[] = [
  { id: '1', nome: 'Sabor Tropeiro', categoria: 'Restaurantes', avaliacao: 4.8, votos: 980, endereco: 'Av. Centenário da Abolição, 555 - América, Barretos - SP', preco: 'R$$', emoji: '🍽️', aberto: true, descricao: 'Culinária tropeira autêntica em ambiente acolhedor.', comodidades: ['Estacion.', 'Wi-Fi'], lat: -20.5663247, lng: -48.5854307, imagem: PLACE_IMAGES['1'] },
  { id: '2', nome: 'Santina Restaurante', categoria: 'Restaurantes', avaliacao: 4.8, votos: 292, endereco: 'Rua 14, 447 - Centro, Barretos - SP', preco: 'R$$', emoji: '🍝', aberto: true, descricao: 'Massas artesanais e pratos italianos.', comodidades: ['Estacion.', 'Wi-Fi', 'Ar condicionado'], lat: -20.556343, lng: -48.5671167, imagem: PLACE_IMAGES['2'] },
  { id: '3', nome: 'Leopoldina Gastronomia', categoria: 'Restaurantes', avaliacao: 4.6, votos: 150, endereco: 'Av. Sacadura Cabral, 866 - Aeroporto, Barretos - SP', preco: 'R$$', emoji: '🍕', aberto: true, descricao: 'Pizzaria e gastronomia variada.', comodidades: ['Estacion.', 'Delivery'], lat: -20.567629, lng: -48.565255, imagem: PLACE_IMAGES['3'] },
  { id: '4', nome: 'Saikoo Sushi Lounge', categoria: 'Restaurantes', avaliacao: 4.8, votos: 809, endereco: 'Rua 26, 269 - Centro, Barretos - SP', preco: 'R$$$', emoji: '🍱', aberto: false, descricao: 'Sushi e culinária japonesa premium.', comodidades: ['Estacion.', 'Wi-Fi', 'Reservas'], lat: -20.5525, lng: -48.57662, imagem: PLACE_IMAGES['4'] },
  { id: '5', nome: 'Boa Sorte Bar do Alcebíades', categoria: 'Bares', avaliacao: 4.4, votos: 1129, endereco: 'Rua 32, 187 - Centro, Barretos - SP', preco: 'R$$', emoji: '🍺', aberto: true, descricao: 'Bar tradicional com petiscos e chopp gelado.', comodidades: ['Estacion.'], lat: -20.5532182, lng: -48.5796916, imagem: PLACE_IMAGES['5'] },
  { id: '6', nome: 'Boiadeiro Choperia', categoria: 'Bares', avaliacao: 4.4, votos: 1386, endereco: 'Rua VN 16 Edmundo Martins, 302 - Vida Nova, Barretos - SP', preco: 'R$$', emoji: '🍻', aberto: true, descricao: 'Choperia com ambiente descontraído.', comodidades: ['Estacion.', 'Wi-Fi'], lat: -20.5852188, lng: -48.5336256, imagem: PLACE_IMAGES['6'] },
  { id: '7', nome: 'Água Doce Cachaçaria', categoria: 'Pubs', avaliacao: 4.5, votos: 1098, endereco: 'Rua 14, 245 - Primavera, Barretos - SP', preco: 'R$$', emoji: '🎸', aberto: false, descricao: 'Cachaçaria com música ao vivo.', comodidades: ['Estacion.', 'Wi-Fi'], lat: -20.5508591, lng: -48.570594, imagem: PLACE_IMAGES['7'] },
  { id: '8', nome: 'Samauma American Bar', categoria: 'Pubs', avaliacao: 4.4, votos: 67, endereco: 'Rua 22, 267, Barretos - SP', preco: 'R$$', emoji: '🎵', aberto: true, descricao: 'Bar temático com drinks especiais.', comodidades: ['Wi-Fi'], lat: -20.5506, lng: -48.575741, imagem: PLACE_IMAGES['8'] },
  { id: '9', nome: 'La Maison 22 Street', categoria: 'Padarias', avaliacao: 4.5, votos: 310, endereco: 'Rua 22, 1014 - Centro, Barretos - SP', preco: 'R$', emoji: '🥐', aberto: true, descricao: 'Padaria e confeitaria artesanal.', comodidades: ['Wi-Fi'], lat: -20.56123, lng: -48.56855, imagem: PLACE_IMAGES['9'] },
  { id: '10', nome: 'Panificadora União', categoria: 'Padarias', avaliacao: 4.2, votos: 60, endereco: 'Av. João Baroni, 1450, Barretos - SP', preco: 'R$', emoji: '🍞', aberto: false, descricao: 'Padaria tradicional com pães frescos.', comodidades: [], lat: -20.5795597, lng: -48.5676729, imagem: PLACE_IMAGES['10'] },
  { id: '11', nome: 'La Maison Café', categoria: 'Cafeterias', avaliacao: 4.6, votos: 420, endereco: 'Barretos, SP', preco: 'R$', emoji: '☕', aberto: true, descricao: 'Café especial e doces.', comodidades: ['Wi-Fi', 'Ar condicionado'], imagem: PLACE_IMAGES['11'] },
  { id: '12', nome: 'Empório da Amizade', categoria: 'Cafeterias', avaliacao: 4.5, votos: 199, endereco: 'Rua 24, 1252 - Centro, Barretos - SP', preco: 'R$', emoji: '🫖', aberto: true, descricao: 'Café e lanches em ambiente aconchegante.', comodidades: ['Wi-Fi'], lat: -20.55947, lng: -48.5708, imagem: PLACE_IMAGES['12'] },
];
