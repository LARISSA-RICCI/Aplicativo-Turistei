import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { SearchBar } from './SearchBar';

interface HeaderProps {
  greeting?: string;
  location?: string;
  searchPlaceholder?: string;
  onSearchPress?: () => void;
  searchValue?: string;
  onSearchChange?: (text: string) => void;
  onProfilePress?: () => void;
}

export function Header({
  greeting = 'Olá, Viajante 👋',
  location = '📍 Barretos, SP',
  searchPlaceholder = 'Para onde você quer ir?',
  onSearchPress,
  searchValue,
  onSearchChange,
  onProfilePress,
}: HeaderProps) {
  return (
    <View className="bg-primary pt-4 pb-6 px-4">
      <View className="flex-row justify-between items-start mb-4">
        <View className="flex-1 pr-3">
          <Text
            className="text-[13px] text-white"
            accessibilityLabel={`Localização: ${location}`}
          >
            {location}
          </Text>
          <Text className="text-xl font-bold text-white mt-1" accessibilityLabel={greeting}>
            {greeting}
          </Text>
        </View>
        <TouchableOpacity
          className="bg-white/20 rounded-full min-w-[44px] min-h-[44px] items-center justify-center"
          onPress={onProfilePress}
          accessibilityLabel="Abrir perfil"
          accessibilityRole="button"
        >
          <MaterialIcons name="person" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
      <SearchBar
        placeholder={searchPlaceholder}
        value={searchValue}
        onChangeText={onSearchChange}
        onPress={!searchValue && !onSearchChange ? onSearchPress : undefined}
      />
    </View>
  );
}
