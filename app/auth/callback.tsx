import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import { supabase } from '@/lib/supabase';

export default function AuthCallbackScreen() {
  const router = useRouter();
  const [message, setMessage] = useState('Concluindo seu login...');

  useEffect(() => {
    let cancelled = false;

    async function finish() {
      if (!supabase) {
        router.replace('/(tabs)');
        return;
      }
      const url = await Linking.getInitialURL();
      if (url) {
        const parsed = Linking.parse(url);
        const code = parsed.queryParams?.code;
        if (typeof code === 'string') {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error && !cancelled) {
            setMessage('Não foi possível concluir o login. Tente de novo.');
            setTimeout(() => router.replace('/(auth)/login'), 1600);
            return;
          }
        }
      }
      if (!cancelled) {
        router.replace('/(tabs)');
      }
    }

    finish();
    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <View className="flex-1 items-center justify-center bg-background px-8">
      <ActivityIndicator size="large" color="#2E7D32" />
      <Text className="mt-4 text-sm text-textSecondary text-center">{message}</Text>
    </View>
  );
}
