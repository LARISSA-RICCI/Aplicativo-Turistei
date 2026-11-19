import React from 'react';
import {
  Text,
  TouchableOpacity,
  View,
  Dimensions,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { colors } from '@/constants/theme';
import { PlaceImage } from './PlaceImage';
import type { Place } from '@/data/places';
import { placeImageSource } from '@/lib/mappers';

const CARD_GAP = 12;
const SCREEN_PADDING = 32;
const CARD_WIDTH =
  (Dimensions.get('window').width - SCREEN_PADDING - CARD_GAP) / 2;

interface PlaceCardGridProps {
  place: Place;
  categoryColor?: string;
  isFavorite: boolean;
  onPress: () => void;
  onFavoritePress: () => void;
}

export function PlaceCardGrid({
  place,
  categoryColor = colors.primary,
  isFavorite,
  onPress,
  onFavoritePress,
}: PlaceCardGridProps) {
  const bgColor = `${categoryColor}33`;

  return (
    <TouchableOpacity
      className="rounded-[18px] overflow-hidden shadow-lg bg-surface mb-3"
      style={{ width: CARD_WIDTH }}
      onPress={onPress}
      activeOpacity={0.88}
      accessibilityLabel={`${place.nome}, avaliação ${place.avaliacao}, ${place.aberto ? 'aberto' : 'fechado'}`}
      accessibilityRole="button"
    >
      <View
        className="h-[100px] items-center justify-center rounded-t-[18px] overflow-hidden"
        style={{ backgroundColor: placeImageSource(place) ? '#1A1A1A' : bgColor }}
      >
        <PlaceImage
          source={placeImageSource(place)}
          emoji={place.emoji}
          accessibilityLabel={`Foto de ${place.nome}`}
        />
        {!place.aberto && (
          <View className="absolute top-2 left-2 bg-black/70 rounded-md px-2 py-0.5">
            <Text className="text-white text-[10px] font-semibold">Fechado</Text>
          </View>
        )}
        <TouchableOpacity
          className="absolute top-0 right-0 min-w-[44px] min-h-[44px] items-center justify-center"
          onPress={(e) => {
            e.stopPropagation();
            onFavoritePress();
          }}
          accessibilityLabel={
            isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'
          }
          accessibilityRole="button"
        >
          <View className="bg-black/45 rounded-full p-1">
            <MaterialIcons
              name={isFavorite ? 'favorite' : 'favorite-border'}
              size={18}
              color={isFavorite ? '#E53935' : '#FFFFFF'}
            />
          </View>
        </TouchableOpacity>
      </View>
      <View className="p-2.5">
        <Text className="text-sm font-bold text-text mb-0.5" numberOfLines={1}>
          {place.nome}
        </Text>
        <Text className="text-xs text-textSecondary mb-1">
          {place.categoria}
        </Text>
        <View className="flex-row items-center justify-between gap-1">
          <View className="flex-row items-center gap-0.5">
            <MaterialIcons name="star" size={14} color="#F59E0B" />
            <Text className="text-[11px] font-semibold text-text">
              {place.avaliacao}
            </Text>
          </View>
          {place.distancia ? (
            <View className="flex-row items-center gap-0.5">
              <MaterialIcons name="place" size={12} color={colors.textSecondary} />
              <Text className="text-[11px] text-textSecondary">{place.distancia}</Text>
            </View>
          ) : null}
        </View>
      </View>
    </TouchableOpacity>
  );
}
