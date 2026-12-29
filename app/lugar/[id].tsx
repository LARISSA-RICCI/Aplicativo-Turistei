import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { PlaceImage } from '@/components/PlaceImage';
import { useCatalog } from '@/providers/CatalogProvider';
import { placeImageSource } from '@/lib/mappers';
import { useFavorites } from '@/hooks/useFavorites';
import { colors } from '@/constants/theme';

export default function LugarDetalheScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { toggleFav, isFavorite } = useFavorites();
  const { places, loading } = useCatalog();

  const place = places.find((p) => p.id === id);
  if (!place) {
    return (
      <SafeAreaView className="flex-1 bg-background items-center justify-center">
        <Text>{loading ? 'Carregando...' : 'Local não encontrado'}</Text>
      </SafeAreaView>
    );
  }

  const fav = isFavorite(place.id);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="flex-row justify-between items-center p-4">
        <TouchableOpacity
          onPress={handleBack}
          className="min-w-[44px] min-h-[44px] items-center justify-center"
          accessibilityLabel="Voltar"
          accessibilityRole="button"
        >
          <MaterialIcons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => toggleFav(place.id)}
          className="min-w-[44px] min-h-[44px] items-center justify-center"
          accessibilityLabel={
            fav ? 'Remover dos favoritos' : 'Adicionar aos favoritos'
          }
          accessibilityRole="button"
        >
          <MaterialIcons
            name={fav ? 'favorite' : 'favorite-border'}
            size={24}
            color={fav ? '#E53935' : colors.text}
          />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View
          className="h-[220px] items-center justify-center overflow-hidden"
          style={{ backgroundColor: place.imagem ? '#1A1A1A' : colors.primaryLight }}
        >
          <PlaceImage
            source={placeImageSource(place)}
            emoji={place.emoji}
            accessibilityLabel={`Foto de ${place.nome}`}
          />
        </View>

        <View className="p-5">
          <View className="flex-row items-center gap-3 mb-2">
            <Text className="text-2xl font-bold text-text flex-1">
              {place.nome}
            </Text>
            {fav && (
              <View className="bg-[#FFEB3B] px-2.5 py-1 rounded-lg">
                <Text className="text-xs font-bold text-text">Favorito</Text>
              </View>
            )}
          </View>

          <Text className="text-base text-textSecondary mb-1">
            {place.avaliacao} (
            {place.votos.toLocaleString('pt-BR')} avaliações)
          </Text>
          <Text className="text-sm text-textSecondary mb-5">
            {place.distancia ?? place.endereco} • {place.categoria}
          </Text>

          {place.descricao ? (
            <>
              <Text className="text-lg font-bold text-text mb-2">Sobre</Text>
              <Text className="text-[15px] text-textSecondary leading-[22px] mb-5">
                {place.descricao}
              </Text>
            </>
          ) : null}

          {place.comodidades && place.comodidades.length > 0 ? (
            <>
              <Text className="text-lg font-bold text-text mb-2">
                Comodidades
              </Text>
              <View className="flex-row flex-wrap gap-2 mb-6">
                {place.comodidades.map((c) => (
                  <View
                    key={c}
                    className="bg-primaryLight px-3 py-2 rounded-lg"
                  >
                    <Text className="text-sm text-primary font-semibold">
                      {c}
                    </Text>
                  </View>
                ))}
              </View>
            </>
          ) : null}

          <Text className="text-lg font-bold text-text mb-2">Endereço</Text>
          <Text className="text-[15px] text-textSecondary leading-[22px] mb-5">
            {place.endereco}
          </Text>

          <TouchableOpacity
            className="bg-primary rounded-xl py-4 items-center mb-3 min-h-[52px] justify-center"
            accessibilityRole="button"
            accessibilityLabel="Como chegar"
            onPress={() => {
              if (place.lat != null && place.lng != null) {
                const url = `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`;
                Linking.openURL(url);
              }
            }}
            disabled={place.lat == null || place.lng == null}
            style={place.lat == null || place.lng == null ? { opacity: 0.6 } : undefined}
          >
            <Text className="text-base font-bold text-white">Como chegar</Text>
          </TouchableOpacity>
          {place.lat == null || place.lng == null ? (
            <Text className="text-sm text-textSecondary mb-3">
              Localização ainda não confirmada. A rota ficará disponível quando o endereço for verificado.
            </Text>
          ) : null}
          <TouchableOpacity
            className="flex-row items-center justify-center gap-2 border-2 border-primary rounded-xl py-3.5 min-h-[52px]"
            onPress={() => toggleFav(place.id)}
            accessibilityRole="button"
            accessibilityLabel={fav ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
          >
            <MaterialIcons
              name={fav ? 'favorite' : 'favorite-border'}
              size={20}
              color={colors.primary}
            />
            <Text className="text-base font-bold text-primary">
              {fav ? 'Remover dos favoritos' : 'Salvar'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
