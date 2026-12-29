import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Link, router } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { Button, Input } from '@/components/ui';
import { useAuth } from '@/hooks/useAuth';
import { authErrorMessage } from '@/lib/authErrors';

export default function LoginScreen() {
  const { signInWithGoogle, signInWithEmail, isConfigured } = useAuth();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleEmailSignIn = async () => {
    if (!isConfigured) {
      router.replace('/(tabs)');
      return;
    }
    if (!email.trim() || !senha) {
      setError('Informe e-mail e senha.');
      return;
    }
    setLoading(true);
    setError(null);
    const { error: err } = await signInWithEmail(email, senha);
    setLoading(false);
    if (err) {
      setError(authErrorMessage(err));
      return;
    }
    router.replace('/(tabs)');
  };

  const handleGoogleSignIn = async () => {
    if (!isConfigured) {
      router.replace('/(tabs)');
      return;
    }
    setGoogleLoading(true);
    setError(null);
    const { error: err } = await signInWithGoogle();
    setGoogleLoading(false);
    if (err) {
      setError(authErrorMessage(err));
      return;
    }
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View className="bg-primary p-6 pt-12 items-center min-h-[200px] overflow-hidden">
            <View className="absolute w-[120px] h-[120px] rounded-[60px] bg-white/10 top-5 -left-5" />
            <View className="absolute w-20 h-20 rounded-[40px] bg-white/[0.08] top-[60px] right-5" />
            <View className="mb-3">
              <MaterialIcons name="place" size={40} color="#FFFFFF" />
            </View>
            <Text className="text-[28px] font-bold text-white">Turistei</Text>
            <Text className="text-sm text-white/90 mt-2">
              Descubra o que há perto de você
            </Text>
          </View>

          <View className="flex-1 p-6 pt-8">
            <Text className="text-[22px] font-bold text-text mb-6">
              Bem-vindo(a)
            </Text>

            {!isConfigured ? (
              <View className="bg-primaryLight rounded-xl p-4 mb-6">
                <Text className="text-sm text-text leading-[20px] mb-3">
                  Modo demonstração: o login real liga quando o Supabase estiver
                  configurado. Você já pode explorar o app.
                </Text>
                <Button
                  title="Explorar o app"
                  onPress={() => router.replace('/(tabs)')}
                />
              </View>
            ) : (
              <>
                <Input
                  icon="email"
                  placeholder="Seu e-mail"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                />
                <Input
                  icon="lock"
                  placeholder="Sua senha"
                  value={senha}
                  onChangeText={setSenha}
                  secureTextEntry
                />
                <Button
                  title="Entrar"
                  loading={loading}
                  onPress={handleEmailSignIn}
                  style={{ marginBottom: 16 }}
                />

                <View className="flex-row items-center mb-4">
                  <View className="flex-1 h-px bg-border" />
                  <Text className="mx-3 text-xs text-textSecondary">ou</Text>
                  <View className="flex-1 h-px bg-border" />
                </View>

                <Button
                  title="Continuar com Google"
                  variant="outline"
                  loading={googleLoading}
                  onPress={handleGoogleSignIn}
                  style={{ marginBottom: 16 }}
                />
              </>
            )}

            {error ? (
              <Text className="text-[13px] text-error mb-4 text-center">
                {error}
              </Text>
            ) : null}

            <View className="flex-row items-center justify-center mt-6">
              <Text className="text-sm text-text">Não tem conta? </Text>
              <Link href="/(auth)/cadastro" asChild>
                <TouchableOpacity>
                  <Text className="text-sm text-primary font-bold">
                    Criar conta grátis
                  </Text>
                </TouchableOpacity>
              </Link>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
