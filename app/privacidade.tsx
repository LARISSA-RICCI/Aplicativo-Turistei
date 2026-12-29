import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import { MaterialIcons } from '@expo/vector-icons';
import { colors } from '@/constants/theme';

const deletionUrl = process.env.EXPO_PUBLIC_ACCOUNT_DELETION_URL ?? '';

export default function PrivacidadeScreen() {
  const router = useRouter();
  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)');
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="flex-row items-center p-4">
        <TouchableOpacity
          onPress={handleBack}
          className="min-w-[44px] min-h-[44px] items-center justify-center"
          accessibilityLabel="Voltar"
          accessibilityRole="button"
        >
          <MaterialIcons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-text flex-1 ml-1">
          Política de privacidade
        </Text>
      </View>
      <ScrollView className="flex-1 px-5" contentContainerStyle={{ paddingBottom: 40 }}>
        <Text className="text-sm text-textSecondary mb-4">
          Rascunho para o Turistei (versão de 29 de dezembro de 2026). O texto
          completo para publicar na web está em docs/politica-de-privacidade.md.
        </Text>
        <Text className="text-[17px] font-bold text-text mb-2">Quem somos</Text>
        <Text className="text-[15px] text-textSecondary leading-[22px] mb-4">
          O Turistei é um aplicativo de descoberta de lugares desenvolvido por
          Larissa S. Ricci. Esta política explica quais dados o app pode
          coletar e como eles são usados, de acordo com a LGPD.
        </Text>
        <Text className="text-[17px] font-bold text-text mb-2">
          Dados que podemos coletar
        </Text>
        <Text className="text-[15px] text-textSecondary leading-[22px] mb-4">
          Conta (nome, e-mail, data de nascimento e, se você entrar com Google,
          os dados que o Google compartilhar). Favoritos salvos. Localização do
          aparelho, somente se você autorizar, para mostrar lugares perto de
          você e sua posição no mapa. Dados técnicos do aparelho necessários
          para o app funcionar.
        </Text>
        <Text className="text-[17px] font-bold text-text mb-2">Como usamos</Text>
        <Text className="text-[15px] text-textSecondary leading-[22px] mb-4">
          Para criar e manter sua conta, sincronizar favoritos, exibir o mapa e
          melhorar o app. Não vendemos seus dados. O armazenamento é feito no
          Supabase e, no mapa, podemos usar o Google Maps. A localização não é
          usada em segundo plano.
        </Text>
        <Text className="text-[17px] font-bold text-text mb-2">
          Exclusão da conta e dos dados
        </Text>
        <Text className="text-[15px] text-textSecondary leading-[22px] mb-4">
          Para excluir sua conta permanentemente, entre nela, abra Perfil, toque
          em “Excluir conta” e confirme. Serão apagados sua conta, seus dados de
          cadastro e seus favoritos. Também encerramos a sessão e apagamos os
          favoritos salvos neste aparelho. Se você já desinstalou o app, pode
          solicitar a exclusão à responsável pelo Turistei, usando o e-mail
          cadastrado na sua conta. Excluir a conta do Turistei não exclui sua
          conta Google. Só podemos conservar dados quando a lei exigir ou por
          segurança; cópias de segurança do provedor podem permanecer pelo
          período de retenção dele.
        </Text>
        {deletionUrl.startsWith('https://') ? (
          <TouchableOpacity
            className="min-h-[44px] justify-center mb-4"
            accessibilityRole="link"
            onPress={() => {
              void Linking.openURL(deletionUrl).catch(() => {});
            }}
          >
            <Text className="text-[15px] text-primary font-semibold">
              Solicitar exclusão da conta pela internet
            </Text>
          </TouchableOpacity>
        ) : null}
        <Text className="text-[17px] font-bold text-text mb-2">Seus direitos</Text>
        <Text className="text-[15px] text-textSecondary leading-[22px] mb-4">
          Você pode pedir acesso, correção ou exclusão dos seus dados, e
          revogar a permissão de localização nas configurações do celular.
          Para esses pedidos, fale com a responsável pelo app.
        </Text>
        <Text className="text-[15px] text-textSecondary leading-[22px]">
          Este é um rascunho. Antes de publicar na Google Play, o texto precisa
          estar em uma página pública na internet e o contato precisa estar
          preenchido.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
