import React, { useState } from 'react';
import {
  Alert,
  Linking,
  Modal,
  StyleSheet,
  View,
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  usePhotoOutput,
} from 'react-native-vision-camera';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/theme/ThemeContext';
import { persistPhotoToDocuments } from '@/utils/fileStorage';

export interface PhotoPickerModalProps {
  visible: boolean;
  onClose: () => void;
  onPhotoSelected: (persistedUri: string) => void;
}

export function PhotoPickerModal({
  visible,
  onClose,
  onPhotoSelected,
}: PhotoPickerModalProps) {
  const { theme } = useTheme();
  const { hasPermission, canRequestPermission, requestPermission } =
    useCameraPermission();
  const device = useCameraDevice('back');
  const photoOutput = usePhotoOutput({ qualityPrioritization: 'balanced' });

  const [cameraActive, setCameraActive] = useState(false);
  const [capturing, setCapturing] = useState(false);

  const handleOpenCamera = async () => {
    if (!hasPermission) {
      if (canRequestPermission) {
        const granted = await requestPermission();
        if (!granted) {
          return;
        }
      } else {
        Alert.alert(
          'Permission caméra refusée',
          'Veuillez autoriser la caméra dans les réglages de votre téléphone.',
          [
            { text: 'Annuler', style: 'cancel' },
            { text: 'Ouvrir les réglages', onPress: () => Linking.openSettings() },
          ],
        );
        return;
      }
    }
    setCameraActive(true);
  };

  const handleCapturePhoto = async () => {
    if (capturing) {
      return;
    }
    setCapturing(true);
    try {
      const photo = await photoOutput.capturePhoto({}, {});
      const tempPath = await photo.saveToTemporaryFileAsync();
      photo.dispose();
      const persistedUri = await persistPhotoToDocuments(tempPath);
      setCameraActive(false);
      onPhotoSelected(persistedUri);
      onClose();
    } catch {
      Alert.alert('Erreur', 'Impossible de capturer la photo.');
    } finally {
      setCapturing(false);
    }
  };

  const handlePickFromGallery = async () => {
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        selectionLimit: 1,
        quality: 0.8,
      });
      if (result.didCancel) {
        return;
      }
      const asset = result.assets?.[0];
      if (!asset?.uri) {
        Alert.alert('Erreur', 'Aucune image sélectionnée.');
        return;
      }
      const persistedUri = await persistPhotoToDocuments(asset.uri);
      onPhotoSelected(persistedUri);
      onClose();
    } catch {
      Alert.alert('Erreur', "Impossible d'accéder à la galerie.");
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={!cameraActive}
      onRequestClose={() => {
        setCameraActive(false);
        onClose();
      }}
    >
      {cameraActive ? (
        <View style={styles.cameraContainer}>
          {device ? (
            <Camera
              style={StyleSheet.absoluteFill}
              device={device}
              isActive={visible && cameraActive}
              outputs={[photoOutput]}
            />
          ) : (
            <View style={styles.noCamera}>
              <AppText color="#FFFFFF">
                Caméra indisponible sur cet appareil.
              </AppText>
            </View>
          )}
          <View style={styles.cameraFooter}>
            <AppButton
              title="Annuler"
              variant="outline"
              onPress={() => setCameraActive(false)}
              style={styles.cameraBtn}
            />
            <AppButton
              title="📸 Prendre la photo"
              onPress={handleCapturePhoto}
              loading={capturing}
              disabled={!device}
              style={styles.cameraBtn}
            />
          </View>
        </View>
      ) : (
        <View style={styles.sheetBackdrop}>
          <View
            style={[
              styles.sheetCard,
              {
                backgroundColor: theme.colors.surface,
                borderRadius: theme.radius.lg,
              },
            ]}
          >
            <AppText variant="h2" style={styles.sheetTitle}>
              Ajouter une photo
            </AppText>
            {!hasPermission && !canRequestPermission ? (
              <View style={styles.permissionBox}>
                <AppText color={theme.colors.danger} style={styles.permText}>
                  L'accès à la caméra a été refusé.
                </AppText>
                <AppButton
                  title="Ouvrir les réglages"
                  variant="outline"
                  compact
                  onPress={() => Linking.openSettings()}
                />
              </View>
            ) : null}
            <AppButton
              title="📷 Prendre une photo (VisionCamera)"
              onPress={handleOpenCamera}
              style={styles.sheetBtn}
            />
            <AppButton
              title="🖼️ Choisir dans la galerie"
              variant="secondary"
              onPress={handlePickFromGallery}
              style={styles.sheetBtn}
            />
            <AppButton
              title="Fermer"
              variant="ghost"
              onPress={onClose}
            />
          </View>
        </View>
      )}
    </Modal>
  );
}

const styles = StyleSheet.create({
  cameraContainer: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'flex-end',
  },
  noCamera: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraFooter: {
    flexDirection: 'row',
    gap: 12,
    padding: 20,
    backgroundColor: 'rgba(0,0,0,0.65)',
  },
  cameraBtn: {
    flex: 1,
  },
  sheetBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheetCard: {
    padding: 20,
    paddingBottom: 32,
  },
  sheetTitle: {
    marginBottom: 16,
    textAlign: 'center',
  },
  permissionBox: {
    marginBottom: 12,
    alignItems: 'center',
    gap: 8,
  },
  permText: {
    textAlign: 'center',
  },
  sheetBtn: {
    marginBottom: 10,
  },
});
