import React, { useRef, useState } from 'react';
import { Alert, Modal, Text, TouchableOpacity, View, ActivityIndicator } from 'react-native';
import { Button } from '@/components/ui';
import { useFavorites } from '@/hooks/useFavorites';
import { deleteAccount } from '@/lib/account';

export function DeleteAccountButton({
  userId,
  onDeleted,
}: {
  userId: string;
  onDeleted: () => void;
}) {
  const { clearDeletedAccountFavorites, setAccountDeletionPending } = useFavorites();
  const [visible, setVisible] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inFlight = useRef(false);

  const close = () => {
    if (inFlight.current) return;
    setVisible(false);
    setError(null);
  };

  const confirm = async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setDeleting(true);
    setError(null);
    setAccountDeletionPending(true);
    try {
      const result = await deleteAccount(userId, clearDeletedAccountFavorites);
      setAccountDeletionPending(false);
      if (!result.deleted) {
        setError(result.error);
        return;
      }
      setVisible(false);
      onDeleted();
      Alert.alert(
        'Conta excluída',
        [
          'Sua conta do Turistei e os dados associados foram excluídos.',
          ...result.warnings,
        ].join('\n\n')
      );
    } catch {
      setError('Não foi possível confirmar a exclusão da conta. Tente novamente.');
    } finally {
      setAccountDeletionPending(false);
      inFlight.current = false;
      setDeleting(false);
    }
  };

  return (
    <>
      <TouchableOpacity
        className="min-h-[52px] rounded-xl items-center justify-center py-3.5 px-6 border-2 border-[#C62828]"
        accessibilityRole="button"
        accessibilityLabel="Excluir conta"
        onPress={() => {
          setError(null);
          setVisible(true);
        }}
      >
        <Text className="text-base font-bold text-[#C62828]">Excluir conta</Text>
      </TouchableOpacity>

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={close}
      >
        <View
          className="flex-1 items-center justify-center p-6"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
        >
          <View
            className="w-full bg-surface rounded-2xl p-5 gap-4"
            accessibilityViewIsModal
          >
            <Text className="text-xl font-bold text-text" accessibilityRole="header">
              Excluir sua conta?
            </Text>
            <Text className="text-[15px] text-textSecondary leading-[22px]">
              Sua conta do Turistei, seus dados de cadastro e todos os seus favoritos
              serão excluídos permanentemente, inclusive os favoritos salvos neste
              aparelho. Não é possível desfazer esta ação.
            </Text>
            {error ? (
              <Text className="text-sm text-[#C62828]" accessibilityRole="alert">
                {error}
              </Text>
            ) : null}
            <TouchableOpacity
              className="min-h-[52px] rounded-xl items-center justify-center py-3.5 px-6 bg-[#C62828]"
              style={deleting ? { opacity: 0.6 } : undefined}
              accessibilityRole="button"
              accessibilityLabel="Excluir definitivamente"
              accessibilityState={{ disabled: deleting, busy: deleting }}
              disabled={deleting}
              onPress={confirm}
            >
              {deleting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text className="text-base font-bold text-white">
                  Excluir definitivamente
                </Text>
              )}
            </TouchableOpacity>
            <Button title="Cancelar" variant="outline" disabled={deleting} onPress={close} />
          </View>
        </View>
      </Modal>
    </>
  );
}
