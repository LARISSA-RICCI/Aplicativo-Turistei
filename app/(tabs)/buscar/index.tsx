import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, tabBarContentInset } from '@/constants/theme';

const EXPLORE_CARDS = [
  {
    title: 'Cachoeiras',
    image: require('../../../assets/images/explore/cachoeira.jpg'),
    query: 'Cachoeiras',
  },
  {
    title: 'Praias',
    image: require('../../../assets/images/explore/praia.jpg'),
    query: 'Praias',
  },
] as const;

export default function BuscaHeroScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');

  const handleSearch = (text?: string) => {
    const q = (text ?? query).trim() || 'Barretos';
    router.push({
      pathname: '/buscar/resultados',
      params: { q },
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="flex-row justify-between items-center px-5 py-4">
        <Text className="text-[22px] font-bold text-primary">Turistei</Text>
        <TouchableOpacity
          className="min-w-[44px] min-h-[44px] rounded-full bg-primary items-center justify-center"
          onPress={() => router.push('/(tabs)/perfil')}
          accessibilityLabel="Perfil"
          accessibilityRole="button"
        >
          <MaterialIcons name="person" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <View className="flex-1 p-4 gap-4">
        {EXPLORE_CARDS.map((card) => (
          <TouchableOpacity
            key={card.title}
            className="flex-1 rounded-2xl overflow-hidden min-h-[120px]"
            activeOpacity={0.88}
            onPress={() => handleSearch(card.query)}
            accessibilityLabel={`Explorar ${card.title}`}
            accessibilityRole="button"
          >
            <Image
              source={card.image}
              style={{ width: '100%', height: '100%', position: 'absolute' }}
              contentFit="cover"
              accessibilityLabel={`Foto de ${card.title}`}
            />
            <View className="flex-1 items-center justify-end bg-black/40 p-4">
              <Text className="text-xl font-bold text-white">{card.title}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      <View className="px-5" style={{ paddingBottom: Math.max(24, tabBarContentInset - 40) }}>
        <TouchableOpacity
          className="flex-row items-center bg-surface rounded-full px-5 h-[52px] gap-3 shadow-lg"
          onPress={() => handleSearch()}
          activeOpacity={0.8}
        >
          <MaterialIcons name="search" size={22} color={colors.textMuted} />
          <TextInput
            className="flex-1 text-base text-text py-0"
            placeholder="Para onde você quer ir?"
            placeholderTextColor={colors.textMuted}
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => handleSearch()}
            returnKeyType="search"
            accessibilityLabel="Buscar destinos"
          />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
