import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Linking, Platform, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Camera,
  type CameraObjectOutput,
  isScannedCode,
  type ScannedObjectType,
  useCameraDevice,
  useCameraPermission,
  VisionCamera,
} from 'react-native-vision-camera';
import { AppButton } from '@/components/atoms/AppButton';
import { AppInput } from '@/components/atoms/AppInput';
import { AppText } from '@/components/atoms/AppText';
import { AppLayout } from '@/components/templates/AppLayout';
import type { RootStackParamList } from '@/navigation/types';
import { RecipeNotFoundError } from '@/repositories/recipeRepository';
import { useAuthStore } from '@/store/useAuthStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useTheme } from '@/theme/ThemeContext';
import { parseCookNoteQrCode } from '@/utils/validators';

type Props = NativeStackScreenProps<RootStackParamList, 'QRScannerModal'>;

const QR_OBJECT_TYPES: ScannedObjectType[] = ['qr'];

export function QRScannerModalScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const userId = useAuthStore((s) => s.currentUser?.id ?? '');
  const getRecipeById = useRecipesStore((s) => s.getRecipeById);

  const { hasPermission, canRequestPermission, requestPermission } =
    useCameraPermission();
  const device = useCameraDevice('back');

  const [scanError, setScanError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [manualCode, setManualCode] = useState('cooknote://recipe/r-001');
  const lockedRef = useRef(false);

  const handleScannedCode = useCallback(
    async (rawValue: string) => {
      if (lockedRef.current) {
        return;
      }
      lockedRef.current = true;
      setProcessing(true);
      setScanError(null);

      const recipeId = parseCookNoteQrCode(rawValue);
      if (!recipeId) {
        setScanError(
          `QR code invalide : "${rawValue}". Format attendu : cooknote://recipe/{id}`,
        );
        setProcessing(false);
        return;
      }

      try {
        const recipe = await getRecipeById(userId, recipeId);
        navigation.replace('Main', {
          screen: 'JournalTab',
          params: {
            screen: 'JournalForm',
            params: { scannedRecipeId: recipe.id },
          },
        });
      } catch (err) {
        if (err instanceof RecipeNotFoundError) {
          setScanError(err.message);
        } else {
          setScanError(
            err instanceof Error
              ? err.message
              : 'Impossible de vérifier cette recette.',
          );
        }
        setProcessing(false);
      }
    },
    [getRecipeById, navigation, userId],
  );

  // VisionCamera v5 createObjectOutput est uniquement disponible sur iOS ;
  // on protège l'appel pour éviter tout crash sur Android.
  const objectOutput = useMemo<CameraObjectOutput | null>(() => {
    if (Platform.OS !== 'ios') {
      return null;
    }
    try {
      return VisionCamera.createObjectOutput({
        enabledObjectTypes: QR_OBJECT_TYPES,
      });
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    if (!objectOutput) {
      return;
    }
    objectOutput.setOnObjectsScannedCallback((objects) => {
      for (const obj of objects) {
        if (isScannedCode(obj) && obj.value) {
          handleScannedCode(obj.value);
          break;
        }
      }
    });
  }, [objectOutput, handleScannedCode]);

  const handleResetScan = () => {
    setScanError(null);
    lockedRef.current = false;
  };

  if (!hasPermission) {
    return (
      <AppLayout title="Scanner QR" onBack={() => navigation.goBack()}>
        <View style={styles.permissionCenter}>
          <AppText style={styles.emoji}>📷</AppText>
          <AppText variant="h2" style={styles.centerTitle}>
            Permission caméra requise
          </AppText>
          <AppText muted style={styles.centerText}>
            CookNote a besoin de la caméra pour scanner les QR codes
            cooknote://recipe/{'{id}'}.
          </AppText>
          {canRequestPermission ? (
            <AppButton
              title="Autoriser la caméra"
              onPress={requestPermission}
              style={styles.btn}
            />
          ) : (
            <AppButton
              title="Ouvrir les réglages"
              onPress={() => Linking.openSettings()}
              style={styles.btn}
            />
          )}
        </View>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Scanner un QR Code" onBack={() => navigation.goBack()}>
      <View style={styles.cameraBox}>
        {device ? (
          <Camera
            style={StyleSheet.absoluteFill}
            device={device}
            isActive={!scanError && !processing}
            outputs={objectOutput ? [objectOutput] : []}
          />
        ) : (
          <View style={styles.permissionCenter}>
            <AppText color="#FFFFFF">
              Caméra arrière indisponible sur cet appareil.
            </AppText>
          </View>
        )}

        <View
          style={[
            styles.overlayBanner,
            { backgroundColor: theme.colors.surface },
          ]}
        >
          {scanError ? (
            <View style={styles.errorBox}>
              <AppText color={theme.colors.danger} style={styles.centerText}>
                {scanError}
              </AppText>
              <AppButton
                title="Scanner à nouveau"
                onPress={handleResetScan}
                compact
              />
            </View>
          ) : (
            <View>
              <AppText style={styles.centerText}>
                {processing
                  ? 'Vérification de la recette...'
                  : 'Visez un QR code cooknote://recipe/{id}'}
              </AppText>
              <AppInput
                value={manualCode}
                onChangeText={setManualCode}
                placeholder="cooknote://recipe/r-001"
                autoCapitalize="none"
              />
              <AppButton
                title="Valider le code QR"
                onPress={() => handleScannedCode(manualCode)}
                loading={processing}
                compact
              />
            </View>
          )}
        </View>
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  permissionCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emoji: {
    fontSize: 44,
    marginBottom: 12,
  },
  centerTitle: {
    marginBottom: 8,
    textAlign: 'center',
  },
  centerText: {
    textAlign: 'center',
    marginBottom: 12,
  },
  btn: {
    marginTop: 8,
  },
  cameraBox: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'flex-end',
  },
  overlayBanner: {
    margin: 16,
    padding: 16,
    borderRadius: 14,
  },
  errorBox: {
    alignItems: 'center',
  },
});
