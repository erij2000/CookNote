import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { AppButton } from '@/components/atoms/AppButton';
import { AppInput } from '@/components/atoms/AppInput';
import { AppText } from '@/components/atoms/AppText';
import { AppLayout } from '@/components/templates/AppLayout';
import type { AuthStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useTheme } from '@/theme/ThemeContext';
import {
  validateConfirmPassword,
  validateEmail,
  validateName,
  validatePassword,
} from '@/utils/validators';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const { register, status, error, clearError } = useAuthStore(
    useShallow((s) => ({
      register: s.register,
      status: s.status,
      error: s.error,
      clearError: s.clearError,
    })),
  );

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [nameError, setNameError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [confirmError, setConfirmError] = useState<string | null>(null);

  const handleRegister = async () => {
    const nErr = validateName(name);
    const eErr = validateEmail(email);
    const pErr = validatePassword(password);
    const cErr = validateConfirmPassword(password, confirmPassword);

    setNameError(nErr);
    setEmailError(eErr);
    setPasswordError(pErr);
    setConfirmError(cErr);

    if (nErr || eErr || pErr || cErr) {
      return;
    }

    await register(name, email, password);
  };

  return (
    <AppLayout
      title="Inscription"
      onBack={() => {
        clearError();
        navigation.goBack();
      }}
      scrollable
    >
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.lg,
          },
        ]}
      >
        <AppInput
          label="Nom complet"
          value={name}
          onChangeText={(text) => {
            setName(text);
            setNameError(validateName(text));
          }}
          placeholder="Camille Martin"
          error={nameError}
        />

        <AppInput
          label="Adresse email"
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            setEmailError(validateEmail(text));
            if (error) clearError();
          }}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholder="camille@universite.fr"
          error={emailError}
        />

        <AppInput
          label="Mot de passe"
          value={password}
          onChangeText={(text) => {
            setPassword(text);
            setPasswordError(validatePassword(text));
            if (confirmPassword.length > 0) {
              setConfirmError(validateConfirmPassword(text, confirmPassword));
            }
          }}
          secureTextEntry={!showPassword}
          placeholder="Minimum 8 caractères"
          error={passwordError}
          rightAccessory={
            <Pressable
              onPress={() => setShowPassword((prev) => !prev)}
              hitSlop={8}
            >
              <AppText variant="caption" bold color={theme.colors.primary}>
                {showPassword ? 'Masquer' : 'Afficher'}
              </AppText>
            </Pressable>
          }
        />

        <AppInput
          label="Confirmer le mot de passe"
          value={confirmPassword}
          onChangeText={(text) => {
            setConfirmPassword(text);
            setConfirmError(validateConfirmPassword(password, text));
          }}
          secureTextEntry={!showPassword}
          placeholder="Retapez le mot de passe"
          error={confirmError}
        />

        {error ? (
          <AppText color={theme.colors.danger} style={styles.authError}>
            {error}
          </AppText>
        ) : null}

        <AppButton
          title="Créer mon compte"
          onPress={handleRegister}
          loading={status === 'loading'}
          style={styles.submitBtn}
        />
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 20,
    borderWidth: 1,
  },
  authError: {
    marginBottom: 12,
    textAlign: 'center',
  },
  submitBtn: {
    marginTop: 6,
  },
});
