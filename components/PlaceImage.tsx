import React from 'react';
import { View, Text, StyleSheet, type ImageSourcePropType } from 'react-native';
import { Image, type ImageSource } from 'expo-image';

interface PlaceImageProps {
  source?: ImageSourcePropType | null;
  emoji?: string;
  accessibilityLabel?: string;
}

export function PlaceImage({
  source,
  emoji = '📍',
  accessibilityLabel,
}: PlaceImageProps) {
  if (source) {
    return (
      <Image
        source={source as ImageSource}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        transition={200}
        accessibilityLabel={accessibilityLabel}
      />
    );
  }

  return (
    <View
      className="flex-1 items-center justify-center"
      accessibilityLabel={accessibilityLabel}
    >
      <Text className="text-[52px]">{emoji}</Text>
    </View>
  );
}
