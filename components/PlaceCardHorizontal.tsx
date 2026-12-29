import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { colors } from '@/constants/theme';
import { PlaceImage } from './PlaceImage';
import type { Place } from '@/data/places';
import { placeImageSource } from '@/lib/mappers';

interface PlaceCardHorizontalProps {
  place: Place;
  categoryColor?: string;
  isFavorite: boolean;
  onPress: () => void;
  onFavoritePress: () => void;
}

export function PlaceCardHorizontal({
  place,
  categoryColor = colors.primary,
  isFavorite,
  onPress,
  onFavoritePress,
}: PlaceCardHorizontalProps) {
  const bgColor = `${categoryColor}33`;

  return (
    <TouchableOpacity
      className="w-[160px] bg-surface rounded-xl overflow-hidden mr-3 shadow"
      onPress={onPress}
      activeOpacity={0.88}
      accessibilityLabel={`${place.nome}, avaliação ${place.avaliacao}`}
      accessibilityRole="button"
    >
      <View
        className="h-[100px] items-center justify-center overflow-hidden"
        style={{ backgroundColor: placeImageSource(place) ? '#1A1A1A' : bgColor }}
      >
        <PlaceImage
          source={placeImageSource(place)}
          emoji={place.emoji}
          accessibilityLabel={`Foto de ${place.nome}`}
        />
        {!place.aberto && (
          <View className="absolute top-2 left-2 bg-black/70 rounded px-1.5 py-0.5">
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
        <Text className="text-sm font-bold text-text mb-1" numberOfLines={1}>
          {place.nome}
        </Text>
        <Text className="text-xs text-textSecondary mb-0.5">
          ⭐ {place.avaliacao}
        </Text>
        <Text className="text-[11px] text-textSecondary">
          📍 {place.distancia ?? place.endereco}
        </Text>
      </View>
    </TouchableOpacity>
  );
}
