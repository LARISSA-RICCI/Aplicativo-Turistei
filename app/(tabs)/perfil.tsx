import React from 'react';
import { Text, View, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { Button } from '@/components/ui';
import { DeleteAccountButton } from '@/components/DeleteAccountButton';
import { useAuth } from '@/hooks/useAuth';
import { tabBarContentInset } from '@/constants/theme';

export default function PerfilScreen() {
  const { user, isAuthenticated, isConfigured, signOut, loading } = useAuth();
  const displayName =
    (user?.user_metadata?.full_name as string | undefined)?.split(' ')[0] ||
    'Viajante';
  const email = user?.email;

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: tabBarContentInset }}
        showsVerticalScrollIndicator={false}
      >
        <View className="items-center p-6 bg-primary">
          <View className="w-20 h-20 rounded-full bg-white/20 items-center justify-center mb-3">
            <MaterialIcons name="person" size={44} color="#FFFFFF" />
          </View>
          <Text className="text-[22px] font-bold text-white">
            Olá, {displayName}!
          </Text>
          {isAuthenticated && email ? (
            <Text className="text-sm text-white mt-1">{email}</Text>
          ) : (
            <Text className="text-sm text-white mt-1 text-center">
              {isConfigured
                ? 'Entre para sincronizar seus favoritos'
                : 'Modo demonstração — o login será ativado com o Supabase'}
            </Text>
          )}
        </View>

        <View className="p-4 gap-4">
          {isAuthenticated ? (
            <>
              <Button
                title="Sair da conta"
                variant="outline"
                loading={loading}
                onPress={async () => {
                  await signOut();
                  if (isConfigured) {
                    router.replace('/(auth)/login');
                  }
                }}
              />
              {user ? (
                <DeleteAccountButton
                  userId={user.id}
                  onDeleted={() => router.replace('/(auth)/login')}
                />
              ) : null}
            </>
          ) : isConfigured ? (
            <Button
              title="Entrar"
              onPress={() => router.push('/(auth)/login')}
            />
          ) : null}

          <TouchableOpacity
            className="min-h-[44px] justify-center"
            accessibilityRole="button"
            onPress={() => router.push('/privacidade')}
          >
            <Text className="text-sm text-primary font-semibold text-center">
              Política de privacidade
            </Text>
          </TouchableOpacity>

          <View className="bg-surface rounded-2xl p-4">
            <Text className="text-[17px] font-bold text-text mb-2">
              Em breve
            </Text>
            <Text className="text-sm text-textSecondary leading-[22px]">
              Histórico de visitas, preferências e sincronização dos favoritos
              na nuvem vão aparecer aqui.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
